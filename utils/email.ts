interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
}

export async function sendTransactionalEmail(options: EmailOptions): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'EGrothix <onboarding@resend.dev>';

  if (!apiKey) {
    console.log(`[Email Service - Unconfigured] Would send to ${Array.isArray(options.to) ? options.to.join(', ') : options.to}: ${options.subject}`);
    return { sent: false, reason: 'RESEND_API_KEY not configured' };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Resend API error:', errText);
      return { sent: false, reason: 'Email provider rejected request' };
    }

    return { sent: true };
  } catch (err) {
    console.error('Email dispatch error:', err);
    return { sent: false, reason: 'Network error' };
  }
}

export function renderBrandedEmail(title: string, bodyHtml: string): string {
  return `
    <div style="font-family: 'DM Sans', Arial, sans-serif; background-color: #FAF8F5; padding: 32px; color: #1A1614;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E6DFD3; padding: 32px;">
        <div style="border-bottom: 2px solid #D4AB6E; padding-bottom: 16px; margin-bottom: 24px;">
          <span style="font-size: 22px; font-weight: 700; letter-spacing: -0.02em; color: #2A0202;">EGrothix</span>
          <span style="display: block; font-size: 12px; color: #7A6F64; margin-top: 4px;">Your Growth Engine</span>
        </div>
        <h2 style="font-size: 20px; color: #2A0202; margin: 0 0 16px 0;">${title}</h2>
        <div style="font-size: 15px; line-height: 1.6; color: #2D2723;">
          ${bodyHtml}
        </div>
        <div style="margin-top: 32px; padding-top: 16px; border-top: 1px solid #E6DFD3; font-size: 12px; color: #7A6F64;">
          <p style="margin: 0;">EGrothix Digital Marketing Agency · egrothix@gmail.com · +91 9413254777</p>
        </div>
      </div>
    </div>
  `;
}
