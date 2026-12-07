import dotenv from 'dotenv';

export interface GoogleSheetEnquiryPayload {
  id?: number | string;
  full_name: string;
  email: string;
  mobile: string;
  company: string;
  service_required: string;
  estimated_budget: string;
  project_details?: string;
  created_at?: string;
  status?: string;
}

/**
 * Sends an enquiry to the connected Google Sheets Web App webhook URL.
 */
export async function syncEnquiryToGoogleSheets(
  payload: GoogleSheetEnquiryPayload
): Promise<{ success: boolean; message?: string; error?: string }> {
  // Always reload dotenv in case .env was recently saved
  dotenv.config();
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    return {
      success: false,
      error: 'GOOGLE_SHEETS_WEBHOOK_URL is not configured in .env',
    };
  }

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return {
        success: false,
        error: `Google Sheets responded with HTTP ${res.status}: ${text.slice(0, 200)}`,
      };
    }

    return {
      success: true,
      message: 'Successfully synced enquiry to Google Sheet',
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Failed to sync enquiry to Google Sheet:', msg);
    return {
      success: false,
      error: msg,
    };
  }
}

/**
 * Sync multiple enquiries in batch to Google Sheets.
 */
export async function syncBatchToGoogleSheets(
  enquiries: GoogleSheetEnquiryPayload[]
): Promise<{ success: boolean; count: number; error?: string }> {
  dotenv.config();
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    return {
      success: false,
      count: 0,
      error: 'GOOGLE_SHEETS_WEBHOOK_URL is not configured in .env',
    };
  }

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action: 'batch',
        records: enquiries,
      }),
      redirect: 'follow',
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return {
        success: false,
        count: 0,
        error: `Google Sheets responded with HTTP ${res.status}: ${text.slice(0, 200)}`,
      };
    }

    return {
      success: true,
      count: enquiries.length,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Failed batch sync to Google Sheet:', msg);
    return {
      success: false,
      count: 0,
      error: msg,
    };
  }
}

