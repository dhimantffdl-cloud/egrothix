import 'dotenv/config';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import db, { initializeDatabase } from './db/database.ts';
import { renderBrandedEmail, sendTransactionalEmail } from './utils/email.ts';
import { syncBatchToGoogleSheets, syncEnquiryToGoogleSheets } from './utils/googleSheets.ts';
import {
  type AuthPayload,
  buildSafeCsv,
  extractAuth,
  isValidEmail,
  isValidIndianMobile,
  rateLimit,
  requireAdmin,
  requireAuth,
  sanitizeText,
  signToken,
  verifyRazorpaySignature,
} from './utils/security.ts';

initializeDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function logActivity(userId: number | null, action: string, details = '') {
  try {
    db.prepare('INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)').run(
      userId,
      action,
      details.slice(0, 500)
    );
  } catch (e) {
    console.error('Activity log error:', e);
  }
}

function setAuthCookie(res: express.Response, token: string) {
  res.cookie('egrothix_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'EGrothix', timestamp: new Date().toISOString() });
});

// ==================== AUTHENTICATION ====================
app.post('/api/auth/register', rateLimit(15, 15 * 60 * 1000), (req, res) => {
  const name = sanitizeText(req.body.name, 100);
  const email = sanitizeText(req.body.email, 150).toLowerCase();
  const mobile = sanitizeText(req.body.mobile || '', 15);
  const company = sanitizeText(req.body.company || '', 120);
  const password = String(req.body.password || '');

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Full name is required (minimum 2 characters).' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (mobile && !isValidIndianMobile(mobile)) {
    return res.status(400).json({ error: 'Mobile number must be exactly 10 digits.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const passwordHash = bcrypt.hashSync(password, 12);
  const verificationToken = crypto.randomBytes(24).toString('hex');

  const result = db
    .prepare(
      `INSERT INTO users (name, email, mobile, company, password_hash, role, email_verified, verification_token)
       VALUES (?, ?, ?, ?, ?, 'customer', 0, ?)`
    )
    .run(name, email, mobile, company, passwordHash, verificationToken);

  const userId = Number(result.lastInsertRowid);
  const token = signToken({ userId, email, role: 'customer', name });
  setAuthCookie(res, token);
  logActivity(userId, 'Account Registered', `Registered customer account (${email})`);

  sendTransactionalEmail({
    to: email,
    subject: 'Welcome to EGrothix — Verify Your Email',
    html: renderBrandedEmail(
      `Welcome to EGrothix, ${name}`,
      `<p>Thank you for creating an account with EGrothix — Your Growth Engine.</p>
       <p>Your verification code is: <strong>${verificationToken.slice(0, 12).toUpperCase()}</strong></p>
       <p>You can verify your email anytime inside your EGrothix Dashboard.</p>`
    ),
  }).catch(() => {});

  res.status(201).json({
    user: {
      id: userId,
      name,
      email,
      mobile,
      company,
      role: 'customer',
      email_verified: 0,
      theme_pref: 'system',
      lang_pref: 'en',
      push_enabled: 0,
    },
    verificationCode: verificationToken.slice(0, 12).toUpperCase(),
  });
});

app.post('/api/auth/login', rateLimit(20, 15 * 60 * 1000), (req, res) => {
  const email = sanitizeText(req.body.email, 150).toLowerCase();
  const password = String(req.body.password || '');

  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db
    .prepare(
      'SELECT id, name, email, mobile, company, password_hash, role, email_verified, theme_pref, lang_pref, push_enabled FROM users WHERE email = ?'
    )
    .get(email) as
    | {
        id: number;
        name: string;
        email: string;
        mobile: string;
        company: string;
        password_hash: string;
        role: 'customer' | 'admin';
        email_verified: number;
        theme_pref: string;
        lang_pref: string;
        push_enabled: number;
      }
    | undefined;

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
  setAuthCookie(res, token);
  logActivity(user.id, 'User Login', `Signed in (${user.role})`);

  const { password_hash: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = extractAuth(req);
  if (auth) {
    logActivity(auth.userId, 'User Logout', 'Signed out');
  }
  res.clearCookie('egrothix_token', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const auth = extractAuth(req);
  if (!auth) {
    return res.json({ user: null });
  }
  const user = db
    .prepare(
      'SELECT id, name, email, mobile, company, role, email_verified, theme_pref, lang_pref, push_enabled, created_at FROM users WHERE id = ?'
    )
    .get(auth.userId);
  res.json({ user: user || null });
});

app.post('/api/auth/verify-email', requireAuth, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const code = sanitizeText(req.body.code, 64).toUpperCase();
  const user = db.prepare('SELECT verification_token, email_verified FROM users WHERE id = ?').get(auth.userId) as
    | { verification_token: string | null; email_verified: number }
    | undefined;

  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.email_verified) return res.json({ ok: true, email_verified: 1 });

  const expected = (user.verification_token || '').slice(0, 12).toUpperCase();
  if (!code || code !== expected) {
    return res.status(400).json({ error: 'Invalid verification code.' });
  }

  db.prepare('UPDATE users SET email_verified = 1, verification_token = NULL WHERE id = ?').run(auth.userId);
  logActivity(auth.userId, 'Email Verified', 'Verified account email address');
  res.json({ ok: true, email_verified: 1 });
});

app.post('/api/auth/forgot-password', rateLimit(10, 15 * 60 * 1000), async (req, res) => {
  const email = sanitizeText(req.body.email, 150).toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const user = db.prepare('SELECT id, name, email FROM users WHERE email = ?').get(email) as
    | { id: number; name: string; email: string }
    | undefined;

  if (user) {
    const resetToken = crypto.randomBytes(16).toString('hex').toUpperCase();
    const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    db.prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?').run(resetToken, expires, user.id);
    logActivity(user.id, 'Password Reset Requested', 'Generated password reset token');

    const emailResult = await sendTransactionalEmail({
      to: user.email,
      subject: 'EGrothix Password Reset Code',
      html: renderBrandedEmail(
        'Password Reset Request',
        `<p>Hello ${user.name},</p>
         <p>Use the following reset code within 30 minutes to set a new password:</p>
         <p style="font-size: 18px; font-weight: bold; letter-spacing: 2px; color: #2A0202;">${resetToken}</p>
         <p>If you did not request this, you can safely ignore this email.</p>`
      ),
    });

    return res.json({
      ok: true,
      message: 'If an account exists for that email, a reset code has been issued.',
      devResetCode: !emailResult.sent ? resetToken : undefined,
    });
  }

  res.json({
    ok: true,
    message: 'If an account exists for that email, a reset code has been issued.',
  });
});

app.post('/api/auth/reset-password', rateLimit(10, 15 * 60 * 1000), (req, res) => {
  const email = sanitizeText(req.body.email, 150).toLowerCase();
  const code = sanitizeText(req.body.code, 64).toUpperCase();
  const newPassword = String(req.body.newPassword || '');

  if (!isValidEmail(email) || !code || newPassword.length < 8) {
    return res.status(400).json({ error: 'Valid email, reset code, and new password (min 8 chars) are required.' });
  }

  const user = db
    .prepare('SELECT id, reset_token, reset_expires FROM users WHERE email = ?')
    .get(email) as { id: number; reset_token: string | null; reset_expires: string | null } | undefined;

  if (!user || !user.reset_token || user.reset_token !== code) {
    return res.status(400).json({ error: 'Invalid or expired reset code.' });
  }

  if (user.reset_expires && new Date(user.reset_expires).getTime() < Date.now()) {
    return res.status(400).json({ error: 'Reset code has expired. Please request a new one.' });
  }

  const hash = bcrypt.hashSync(newPassword, 12);
  db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?').run(
    hash,
    user.id
  );
  logActivity(user.id, 'Password Reset Completed', 'Updated password via reset token');

  res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
});

app.patch('/api/auth/profile', requireAuth, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const name = sanitizeText(req.body.name, 100);
  const mobile = sanitizeText(req.body.mobile || '', 15);
  const company = sanitizeText(req.body.company || '', 120);
  const themePref = ['light', 'dark', 'system'].includes(req.body.theme_pref) ? req.body.theme_pref : 'system';
  const langPref = ['en', 'hi'].includes(req.body.lang_pref) ? req.body.lang_pref : 'en';
  const pushEnabled = req.body.push_enabled ? 1 : 0;

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  if (mobile && !isValidIndianMobile(mobile)) {
    return res.status(400).json({ error: 'Mobile number must be exactly 10 digits.' });
  }

  db.prepare(
    `UPDATE users SET name = ?, mobile = ?, company = ?, theme_pref = ?, lang_pref = ?, push_enabled = ? WHERE id = ?`
  ).run(name, mobile, company, themePref, langPref, pushEnabled, auth.userId);

  logActivity(auth.userId, 'Profile Updated', 'Updated profile or preferences');
  const updated = db
    .prepare(
      'SELECT id, name, email, mobile, company, role, email_verified, theme_pref, lang_pref, push_enabled, created_at FROM users WHERE id = ?'
    )
    .get(auth.userId);
  res.json({ user: updated });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }

  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(auth.userId) as
    | { password_hash: string }
    | undefined;
  if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  const hash = bcrypt.hashSync(newPassword, 12);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, auth.userId);
  logActivity(auth.userId, 'Password Changed', 'Changed account password');
  res.json({ ok: true });
});

// ==================== ENQUIRIES & CALLBACKS ====================
app.post('/api/enquiries', rateLimit(10, 10 * 60 * 1000), async (req, res) => {
  const auth = extractAuth(req);
  const fullName = sanitizeText(req.body.full_name, 100);
  const email = sanitizeText(req.body.email, 150).toLowerCase();
  const mobile = sanitizeText(req.body.mobile, 15);
  const company = sanitizeText(req.body.company, 120);
  const serviceRequired = sanitizeText(req.body.service_required, 120);
  const estimatedBudget = sanitizeText(req.body.estimated_budget, 80);
  const projectDetails = sanitizeText(req.body.project_details, 3000);
  const consentGiven = Boolean(req.body.consent_given);

  if (!fullName || fullName.length < 2) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (!isValidIndianMobile(mobile)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
  }
  if (!company) {
    return res.status(400).json({ error: 'Company or brand name is required.' });
  }
  if (!serviceRequired) {
    return res.status(400).json({ error: 'Please select a required service.' });
  }
  if (!estimatedBudget) {
    return res.status(400).json({ error: 'Please select an estimated budget.' });
  }
  if (!projectDetails || projectDetails.length < 10) {
    return res.status(400).json({ error: 'Please share at least 10 characters about your project.' });
  }
  if (!consentGiven) {
    return res.status(400).json({ error: 'Consent to contact you is required.' });
  }

  // Prevent duplicate submission within 60 seconds
  const recentDuplicate = db
    .prepare(
      `SELECT id FROM enquiries WHERE email = ? AND service_required = ? AND datetime(created_at) > datetime('now', '-60 seconds')`
    )
    .get(email, serviceRequired);
  if (recentDuplicate) {
    return res.status(409).json({ error: 'Your enquiry was already received. Please wait a moment before resubmitting.' });
  }

  const result = db
    .prepare(
      `INSERT INTO enquiries (user_id, full_name, email, mobile, company, service_required, estimated_budget, project_details, consent_given, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'new')`
    )
    .run(auth ? auth.userId : null, fullName, email, mobile, company, serviceRequired, estimatedBudget, projectDetails);

  const enquiryId = Number(result.lastInsertRowid);
  const createdAtIso = new Date().toISOString();
  logActivity(auth ? auth.userId : null, 'Project Enquiry Submitted', `${company} — ${serviceRequired}`);

  // Forward to Google Sheets if configured (non-blocking)
  syncEnquiryToGoogleSheets({
    id: enquiryId,
    full_name: fullName,
    email,
    mobile: `+91 ${mobile}`,
    company,
    service_required: serviceRequired,
    estimated_budget: estimatedBudget,
    project_details: projectDetails,
    created_at: createdAtIso,
    status: 'new',
  }).catch((err) => console.error('Google Sheets sync error:', err));

  // Send notification to egrothix@gmail.com and confirmation to customer
  await Promise.all([
    sendTransactionalEmail({
      to: 'egrothix@gmail.com',
      subject: `New Project Enquiry: ${company} (${serviceRequired})`,
      html: renderBrandedEmail(
        'New Project Enquiry Received',
        `<p><strong>Name:</strong> ${fullName}</p>
         <p><strong>Email:</strong> ${email}</p>
         <p><strong>Mobile:</strong> +91 ${mobile}</p>
         <p><strong>Company:</strong> ${company}</p>
         <p><strong>Service:</strong> ${serviceRequired}</p>
         <p><strong>Estimated Budget:</strong> ${estimatedBudget}</p>
         <p><strong>Project Details:</strong><br/>${projectDetails}</p>`
      ),
    }),
    sendTransactionalEmail({
      to: email,
      subject: 'We Received Your Project Enquiry — EGrothix',
      html: renderBrandedEmail(
        `Thank You, ${fullName}`,
        `<p>We have received your enquiry for <strong>${serviceRequired}</strong> (${company}).</p>
         <p>Our strategy team is reviewing your brief and will connect with you shortly.</p>`
      ),
    }),
  ]);

  res.status(201).json({
    id: enquiryId,
    full_name: fullName,
    company,
    service_required: serviceRequired,
    estimated_budget: estimatedBudget,
    created_at: new Date().toISOString(),
  });
});

app.get('/api/enquiries/mine', requireAuth, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const rows = db
    .prepare('SELECT * FROM enquiries WHERE user_id = ? OR email = ? ORDER BY datetime(created_at) DESC')
    .all(auth.userId, auth.email);
  res.json({ enquiries: rows });
});

app.post('/api/callbacks', rateLimit(10, 10 * 60 * 1000), async (req, res) => {
  const name = sanitizeText(req.body.name, 100);
  const mobile = sanitizeText(req.body.mobile, 15);

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  if (!isValidIndianMobile(mobile)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
  }

  const result = db.prepare(`INSERT INTO callbacks (name, mobile, status) VALUES (?, ?, 'pending')`).run(name, mobile);
  logActivity(null, 'Callback Requested', `${name} (+91 ${mobile})`);

  await sendTransactionalEmail({
    to: 'egrothix@gmail.com',
    subject: `Callback Request: ${name} (+91 ${mobile})`,
    html: renderBrandedEmail(
      'New Callback Request',
      `<p><strong>Name:</strong> ${name}</p>
       <p><strong>Mobile:</strong> +91 ${mobile}</p>
       <p>Please reach out to this prospect at your earliest convenience.</p>`
    ),
  });

  res.status(201).json({ id: Number(result.lastInsertRowid), ok: true });
});

// ==================== PAYMENTS & ORDERS ====================
const PACKAGES: Record<string, { name: string; inr: number; usd: number }> = {
  foundation: { name: 'Growth Foundation', inr: 24999, usd: 349 },
  accelerator: { name: 'Brand Accelerator', inr: 54999, usd: 749 },
  enterprise: { name: 'Scale Engine', inr: 119999, usd: 1599 },
};

app.get('/api/payments/config', (_req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  const isRazorpayConfigured = Boolean(keyId && keySecret);
  res.json({
    mode: isRazorpayConfigured ? 'razorpay' : 'sandbox',
    keyId: isRazorpayConfigured ? keyId : null,
  });
});

app.post('/api/payments/create-order', rateLimit(15, 10 * 60 * 1000), async (req, res) => {
  const auth = extractAuth(req);
  const packageId = sanitizeText(req.body.package_id, 50);
  const currency = req.body.currency === 'USD' ? 'USD' : 'INR';
  const customerName = sanitizeText(req.body.customer_name, 100);
  const customerEmail = sanitizeText(req.body.customer_email, 150).toLowerCase();
  const customerMobile = sanitizeText(req.body.customer_mobile, 15);
  const company = sanitizeText(req.body.company || '', 120);

  const pkg = PACKAGES[packageId];
  if (!pkg) {
    return res.status(400).json({ error: 'Invalid package selected.' });
  }
  if (!customerName || !isValidEmail(customerEmail) || !isValidIndianMobile(customerMobile)) {
    return res.status(400).json({ error: 'Valid name, email, and 10-digit mobile number are required.' });
  }

  const amount = currency === 'USD' ? pkg.usd : pkg.inr;
  const orderNumber = `EGX-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  const isRazorpayConfigured = Boolean(keyId && keySecret);

  let gatewayOrderId = `sandbox_order_${crypto.randomBytes(8).toString('hex')}`;
  let gateway: 'razorpay' | 'sandbox' = 'sandbox';

  if (isRazorpayConfigured) {
    try {
      const authBasic = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authBasic}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount * 100, // Razorpay expects subunits (paise/cents)
          currency,
          receipt: orderNumber,
        }),
      });
      if (!rzpRes.ok) {
        return res.status(502).json({ error: 'Unable to initialize Razorpay order. Please check gateway credentials.' });
      }
      const rzpData = (await rzpRes.json()) as { id: string };
      gatewayOrderId = rzpData.id;
      gateway = 'razorpay';
    } catch {
      return res.status(502).json({ error: 'Payment gateway connection failed.' });
    }
  }

  db.prepare(
    `INSERT INTO orders (order_number, user_id, customer_name, customer_email, customer_mobile, company, package_id, package_name, currency, amount, payment_gateway, gateway_order_id, payment_status, order_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'pending')`
  ).run(
    orderNumber,
    auth ? auth.userId : null,
    customerName,
    customerEmail,
    customerMobile,
    company,
    packageId,
    pkg.name,
    currency,
    amount,
    gateway,
    gatewayOrderId
  );

  logActivity(auth ? auth.userId : null, 'Checkout Started', `${orderNumber} — ${pkg.name} (${currency} ${amount})`);

  res.status(201).json({
    orderNumber,
    gateway,
    gatewayOrderId,
    amount,
    currency,
    packageName: pkg.name,
    keyId: isRazorpayConfigured ? keyId : null,
  });
});

app.post('/api/payments/verify', async (req, res) => {
  const orderNumber = sanitizeText(req.body.orderNumber, 64);
  const gatewayOrderId = sanitizeText(req.body.gatewayOrderId, 100);
  const gatewayPaymentId = sanitizeText(req.body.gatewayPaymentId, 100);
  const signature = sanitizeText(req.body.signature || '', 200);

  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as
    | {
        id: number;
        order_number: string;
        user_id: number | null;
        customer_name: string;
        customer_email: string;
        package_name: string;
        currency: string;
        amount: number;
        payment_gateway: 'razorpay' | 'sandbox';
        gateway_order_id: string;
        payment_status: string;
      }
    | undefined;

  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  if (order.payment_gateway === 'razorpay') {
    const secret = process.env.RAZORPAY_KEY_SECRET || '';
    if (!secret || !signature || !verifyRazorpaySignature(order.gateway_order_id, gatewayPaymentId, signature, secret)) {
      db.prepare(`UPDATE orders SET payment_status = 'failed' WHERE id = ?`).run(order.id);
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }
  } else {
    // Sandbox verification: ensure gatewayOrderId matches server-issued order ID
    if (!gatewayOrderId || gatewayOrderId !== order.gateway_order_id) {
      return res.status(400).json({ error: 'Invalid sandbox order reference.' });
    }
  }

  const finalPaymentId = gatewayPaymentId || `sandbox_pay_${crypto.randomBytes(6).toString('hex')}`;
  db.prepare(
    `UPDATE orders SET payment_status = 'paid', order_status = 'active', gateway_payment_id = ? WHERE id = ?`
  ).run(finalPaymentId, order.id);

  logActivity(order.user_id, 'Payment Verified', `${order.order_number} (${order.currency} ${order.amount})`);

  await Promise.all([
    sendTransactionalEmail({
      to: order.customer_email,
      subject: `Order Confirmed: ${order.order_number} — EGrothix`,
      html: renderBrandedEmail(
        'Payment & Order Confirmation',
        `<p>Dear ${order.customer_name},</p>
         <p>Your order <strong>${order.order_number}</strong> for <strong>${order.package_name}</strong> has been confirmed.</p>
         <p><strong>Amount Paid:</strong> ${order.currency} ${order.amount.toLocaleString()}</p>
         <p><strong>Transaction Reference:</strong> ${finalPaymentId}</p>`
      ),
    }),
    sendTransactionalEmail({
      to: 'egrothix@gmail.com',
      subject: `New Paid Order: ${order.order_number} (${order.currency} ${order.amount})`,
      html: renderBrandedEmail(
        'New Order Received',
        `<p><strong>Order:</strong> ${order.order_number}</p>
         <p><strong>Customer:</strong> ${order.customer_name} (${order.customer_email})</p>
         <p><strong>Package:</strong> ${order.package_name}</p>
         <p><strong>Amount:</strong> ${order.currency} ${order.amount.toLocaleString()}</p>`
      ),
    }),
  ]);

  res.json({ ok: true, orderNumber: order.order_number, paymentId: finalPaymentId, status: 'paid' });
});

app.post('/api/payments/webhook', (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers['x-razorpay-signature'] as string | undefined;
  if (!webhookSecret || !signature) {
    return res.status(400).json({ error: 'Webhook signature missing' });
  }
  const expected = crypto.createHmac('sha256', webhookSecret).update(JSON.stringify(req.body)).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) {
    return res.status(400).json({ error: 'Invalid webhook signature' });
  }
  res.json({ received: true });
});

app.get('/api/orders/mine', requireAuth, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? OR customer_email = ? ORDER BY datetime(created_at) DESC')
    .all(auth.userId, auth.email);
  res.json({ orders });
});

// ==================== REVIEWS ====================
app.get('/api/reviews', (_req, res) => {
  const reviews = db
    .prepare(`SELECT id, author_name, company_role, rating, comment, created_at FROM reviews WHERE status = 'approved' ORDER BY datetime(created_at) DESC`)
    .all();
  res.json({ reviews });
});

app.get('/api/reviews/mine', requireAuth, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const reviews = db.prepare('SELECT * FROM reviews WHERE user_id = ? ORDER BY datetime(created_at) DESC').all(auth.userId);
  res.json({ reviews });
});

app.post('/api/reviews', requireAuth, rateLimit(5, 15 * 60 * 1000), (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const authorName = sanitizeText(req.body.author_name || auth.name, 100);
  const companyRole = sanitizeText(req.body.company_role, 120);
  const rating = Number(req.body.rating);
  const comment = sanitizeText(req.body.comment, 1000);

  if (!companyRole || !comment || comment.length < 10 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Please provide your role/company, a 1–5 star rating, and feedback (min 10 chars).' });
  }

  const result = db
    .prepare(
      `INSERT INTO reviews (user_id, author_name, company_role, rating, comment, status) VALUES (?, ?, ?, ?, ?, 'pending')`
    )
    .run(auth.userId, authorName, companyRole, rating, comment);

  logActivity(auth.userId, 'Review Submitted', `Submitted ${rating}-star review (pending moderation)`);
  res.status(201).json({ id: Number(result.lastInsertRowid), status: 'pending' });
});

// ==================== LIVE SUPPORT CHAT ====================
app.get('/api/support/messages', (req, res) => {
  const auth = extractAuth(req);
  const sessionId = sanitizeText(String(req.query.sessionId || ''), 80);
  if (!sessionId && !auth) {
    return res.json({ messages: [] });
  }

  const messages = auth
    ? db
        .prepare('SELECT * FROM support_messages WHERE user_id = ? OR session_id = ? ORDER BY datetime(created_at) ASC')
        .all(auth.userId, sessionId)
    : db.prepare('SELECT * FROM support_messages WHERE session_id = ? ORDER BY datetime(created_at) ASC').all(sessionId);

  res.json({ messages });
});

app.post('/api/support/messages', rateLimit(20, 5 * 60 * 1000), (req, res) => {
  const auth = extractAuth(req);
  const sessionId = sanitizeText(req.body.sessionId, 80);
  const senderName = sanitizeText(req.body.senderName || (auth ? auth.name : 'Visitor'), 80);
  const senderEmail = sanitizeText(req.body.senderEmail || (auth ? auth.email : ''), 120);
  const message = sanitizeText(req.body.message, 1500);

  if (!sessionId || !message) {
    return res.status(400).json({ error: 'Session ID and message are required.' });
  }

  const result = db
    .prepare(
      `INSERT INTO support_messages (session_id, user_id, sender_name, sender_email, sender_role, message)
       VALUES (?, ?, ?, ?, 'visitor', ?)`
    )
    .run(sessionId, auth ? auth.userId : null, senderName, senderEmail, message);

  sendTransactionalEmail({
    to: 'egrothix@gmail.com',
    subject: `New Support Chat Message from ${senderName}`,
    html: renderBrandedEmail(
      'New Live Support Message',
      `<p><strong>From:</strong> ${senderName} ${senderEmail ? `(${senderEmail})` : ''}</p>
       <p><strong>Message:</strong> ${message}</p>
       <p>Reply directly from the EGrothix Admin Dashboard.</p>`
    ),
  }).catch(() => {});

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    session_id: sessionId,
    sender_name: senderName,
    sender_role: 'visitor',
    message,
    created_at: new Date().toISOString(),
  });
});

// ==================== ANALYTICS ====================
app.post('/api/analytics/event', (req, res) => {
  const eventType = sanitizeText(req.body.event_type, 60);
  const eventPath = sanitizeText(req.body.path, 200);
  const referrer = sanitizeText(req.body.referrer || '', 200);
  const metadata = typeof req.body.metadata === 'object' && req.body.metadata !== null ? JSON.stringify(req.body.metadata).slice(0, 500) : '{}';

  if (!eventType || !eventPath) {
    return res.status(400).json({ error: 'Invalid event' });
  }

  db.prepare('INSERT INTO analytics_events (event_type, path, referrer, metadata_json) VALUES (?, ?, ?, ?)').run(
    eventType,
    eventPath,
    referrer,
    metadata
  );
  res.json({ ok: true });
});

// ==================== USER CSV EXPORT ====================
app.get('/api/export/my-data', requireAuth, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const type = req.query.type === 'orders' ? 'orders' : 'enquiries';

  if (type === 'orders') {
    const rows = db
      .prepare('SELECT order_number, package_name, currency, amount, payment_status, order_status, created_at FROM orders WHERE user_id = ? OR customer_email = ? ORDER BY datetime(created_at) DESC')
      .all(auth.userId, auth.email) as Array<Record<string, unknown>>;

    const csv = buildSafeCsv(
      ['Order Number', 'Package', 'Currency', 'Amount', 'Payment Status', 'Order Status', 'Date'],
      rows.map((r) => [r.order_number, r.package_name, r.currency, r.amount, r.payment_status, r.order_status, r.created_at])
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="egrothix-my-orders.csv"');
    return res.send(csv);
  }

  const rows = db
    .prepare('SELECT id, company, service_required, estimated_budget, status, created_at FROM enquiries WHERE user_id = ? OR email = ? ORDER BY datetime(created_at) DESC')
    .all(auth.userId, auth.email) as Array<Record<string, unknown>>;

  const csv = buildSafeCsv(
    ['Enquiry ID', 'Company', 'Service Required', 'Estimated Budget', 'Status', 'Submitted At'],
    rows.map((r) => [r.id, r.company, r.service_required, r.estimated_budget, r.status, r.created_at])
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="egrothix-my-enquiries.csv"');
  res.send(csv);
});

// ==================== ADMIN DASHBOARD API ====================
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const totalUsers = (db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }).count;
  const totalEnquiries = (db.prepare('SELECT COUNT(*) as count FROM enquiries').get() as { count: number }).count;
  const newEnquiries = (db.prepare(`SELECT COUNT(*) as count FROM enquiries WHERE status = 'new'`).get() as { count: number }).count;
  const pendingEnquiries = (db.prepare(`SELECT COUNT(*) as count FROM enquiries WHERE status IN ('new', 'in_review', 'in_progress')`).get() as { count: number }).count;
  const completedProjects = (db.prepare(`SELECT COUNT(*) as count FROM enquiries WHERE status = 'completed'`).get() as { count: number }).count;
  const totalOrders = (db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number }).count;
  const paidRevenueInr = (db.prepare(`SELECT COALESCE(SUM(amount), 0) as total FROM orders WHERE payment_status = 'paid' AND currency = 'INR'`).get() as { total: number }).total;
  const paidRevenueUsd = (db.prepare(`SELECT COALESCE(SUM(amount), 0) as total FROM orders WHERE payment_status = 'paid' AND currency = 'USD'`).get() as { total: number }).total;
  const pendingCallbacks = (db.prepare(`SELECT COUNT(*) as count FROM callbacks WHERE status = 'pending'`).get() as { count: number }).count;
  const pendingReviews = (db.prepare(`SELECT COUNT(*) as count FROM reviews WHERE status = 'pending'`).get() as { count: number }).count;

  const analyticsSummary = db
    .prepare(`SELECT event_type, COUNT(*) as count FROM analytics_events GROUP BY event_type ORDER BY count DESC`)
    .all();

  const topPages = db
    .prepare(`SELECT path, COUNT(*) as views FROM analytics_events WHERE event_type = 'page_view' GROUP BY path ORDER BY views DESC LIMIT 8`)
    .all();

  const enquiriesByService = db
    .prepare(`SELECT service_required as label, COUNT(*) as count FROM enquiries GROUP BY service_required ORDER BY count DESC`)
    .all();

  res.json({
    kpis: {
      totalUsers,
      totalEnquiries,
      newEnquiries,
      pendingEnquiries,
      completedProjects,
      totalOrders,
      paidRevenueInr,
      paidRevenueUsd,
      pendingCallbacks,
      pendingReviews,
    },
    analyticsSummary,
    topPages,
    enquiriesByService,
  });
});

app.get('/api/admin/users', requireAdmin, (_req, res) => {
  const users = db
    .prepare('SELECT id, name, email, mobile, company, role, email_verified, created_at FROM users ORDER BY datetime(created_at) DESC')
    .all();
  res.json({ users });
});

app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
  const enquiries = db.prepare('SELECT * FROM enquiries ORDER BY datetime(created_at) DESC').all();
  res.json({ enquiries });
});

app.get('/api/admin/google-sheets/status', requireAdmin, (_req, res) => {
  const configured = Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim());
  res.json({ configured });
});

app.post('/api/admin/google-sheets/test', requireAdmin, async (_req, res) => {
  const result = await syncEnquiryToGoogleSheets({
    id: 'TEST',
    full_name: 'Test Lead',
    email: 'test@example.com',
    mobile: '+91 9876543210',
    company: 'Test Growth Brand',
    service_required: 'Full-Service Growth Partnership',
    estimated_budget: '₹50,000 – ₹1,20,000',
    project_details: 'Testing Google Sheets integration from EGrothix Admin Panel.',
    created_at: new Date().toISOString(),
    status: 'test',
  });
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.json(result);
});

app.post('/api/admin/google-sheets/sync-all', requireAdmin, async (_req, res) => {
  const rows = db.prepare('SELECT * FROM enquiries ORDER BY datetime(created_at) ASC').all() as Array<{
    id: number;
    full_name: string;
    email: string;
    mobile: string;
    company: string;
    service_required: string;
    estimated_budget: string;
    project_details: string;
    created_at: string;
    status: string;
  }>;

  if (rows.length === 0) {
    return res.json({ success: true, count: 0, message: 'No enquiries to sync.' });
  }

  const result = await syncBatchToGoogleSheets(
    rows.map((r) => ({
      id: r.id,
      full_name: r.full_name,
      email: r.email,
      mobile: `+91 ${r.mobile}`,
      company: r.company,
      service_required: r.service_required,
      estimated_budget: r.estimated_budget,
      project_details: r.project_details,
      created_at: r.created_at,
      status: r.status,
    }))
  );

  if (!result.success) {
    return res.status(400).json(result);
  }
  res.json(result);
});

app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const id = Number(req.params.id);
  const status = req.body.status;
  if (!['new', 'in_review', 'in_progress', 'completed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, id);
  logActivity(auth.userId, 'Enquiry Status Updated', `Enquiry #${id} -> ${status}`);
  res.json({ ok: true });
});

app.get('/api/admin/callbacks', requireAdmin, (_req, res) => {
  const callbacks = db.prepare('SELECT * FROM callbacks ORDER BY datetime(created_at) DESC').all();
  res.json({ callbacks });
});

app.patch('/api/admin/callbacks/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = req.body.status === 'completed' ? 'completed' : 'pending';
  db.prepare('UPDATE callbacks SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});

app.get('/api/admin/orders', requireAdmin, (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY datetime(created_at) DESC').all();
  res.json({ orders });
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const id = Number(req.params.id);
  const orderStatus = req.body.order_status;
  const paymentStatus = req.body.payment_status;
  if (orderStatus && ['pending', 'active', 'completed', 'cancelled'].includes(orderStatus)) {
    db.prepare('UPDATE orders SET order_status = ? WHERE id = ?').run(orderStatus, id);
  }
  if (paymentStatus && ['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
    db.prepare('UPDATE orders SET payment_status = ? WHERE id = ?').run(paymentStatus, id);
  }
  logActivity(auth.userId, 'Order Updated', `Order #${id} updated`);
  res.json({ ok: true });
});

app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
  const reviews = db.prepare('SELECT * FROM reviews ORDER BY datetime(created_at) DESC').all();
  res.json({ reviews });
});

app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = req.body.status;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid review status' });
  }
  db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true });
});

app.get('/api/admin/support', requireAdmin, (_req, res) => {
  const messages = db.prepare('SELECT * FROM support_messages ORDER BY datetime(created_at) DESC LIMIT 200').all();
  res.json({ messages });
});

app.post('/api/admin/support/reply', requireAdmin, (req, res) => {
  const auth = (req as express.Request & { user: AuthPayload }).user;
  const sessionId = sanitizeText(req.body.sessionId, 80);
  const message = sanitizeText(req.body.message, 1500);
  if (!sessionId || !message) {
    return res.status(400).json({ error: 'Session ID and reply message are required.' });
  }
  const result = db
    .prepare(
      `INSERT INTO support_messages (session_id, user_id, sender_name, sender_email, sender_role, message, is_read)
       VALUES (?, ?, 'EGrothix Strategy Desk', 'egrothix@gmail.com', 'admin', ?, 1)`
    )
    .run(sessionId, auth.userId, message);
  res.status(201).json({ id: Number(result.lastInsertRowid), ok: true });
});

app.get('/api/admin/activity', requireAdmin, (_req, res) => {
  const logs = db
    .prepare(
      `SELECT a.*, u.email as user_email FROM activity_logs a LEFT JOIN users u ON a.user_id = u.id ORDER BY datetime(a.created_at) DESC LIMIT 100`
    )
    .all();
  res.json({ logs });
});

app.get('/api/admin/export/:dataset', requireAdmin, (req, res) => {
  const dataset = req.params.dataset;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');

  if (dataset === 'users') {
    const rows = db.prepare('SELECT id, name, email, mobile, company, role, email_verified, created_at FROM users').all() as Array<Record<string, unknown>>;
    res.setHeader('Content-Disposition', 'attachment; filename="egrothix-users.csv"');
    return res.send(
      buildSafeCsv(
        ['ID', 'Name', 'Email', 'Mobile', 'Company', 'Role', 'Verified', 'Created At'],
        rows.map((r) => [r.id, r.name, r.email, r.mobile, r.company, r.role, r.email_verified ? 'Yes' : 'No', r.created_at])
      )
    );
  }

  if (dataset === 'enquiries') {
    const rows = db.prepare('SELECT * FROM enquiries ORDER BY datetime(created_at) DESC').all() as Array<Record<string, unknown>>;
    res.setHeader('Content-Disposition', 'attachment; filename="egrothix-enquiries.csv"');
    return res.send(
      buildSafeCsv(
        ['ID', 'Full Name', 'Email', 'Mobile', 'Company', 'Service', 'Budget', 'Status', 'Created At'],
        rows.map((r) => [r.id, r.full_name, r.email, r.mobile, r.company, r.service_required, r.estimated_budget, r.status, r.created_at])
      )
    );
  }

  if (dataset === 'orders') {
    const rows = db.prepare('SELECT * FROM orders ORDER BY datetime(created_at) DESC').all() as Array<Record<string, unknown>>;
    res.setHeader('Content-Disposition', 'attachment; filename="egrothix-orders.csv"');
    return res.send(
      buildSafeCsv(
        ['Order Number', 'Customer', 'Email', 'Mobile', 'Package', 'Currency', 'Amount', 'Gateway', 'Payment Status', 'Order Status', 'Created At'],
        rows.map((r) => [
          r.order_number,
          r.customer_name,
          r.customer_email,
          r.customer_mobile,
          r.package_name,
          r.currency,
          r.amount,
          r.payment_gateway,
          r.payment_status,
          r.order_status,
          r.created_at,
        ])
      )
    );
  }

  if (dataset === 'callbacks') {
    const rows = db.prepare('SELECT * FROM callbacks ORDER BY datetime(created_at) DESC').all() as Array<Record<string, unknown>>;
    res.setHeader('Content-Disposition', 'attachment; filename="egrothix-callbacks.csv"');
    return res.send(
      buildSafeCsv(
        ['ID', 'Name', 'Mobile', 'Status', 'Requested At'],
        rows.map((r) => [r.id, r.name, r.mobile, r.status, r.created_at])
      )
    );
  }

  return res.status(400).json({ error: 'Unknown export dataset' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EGrothix server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
