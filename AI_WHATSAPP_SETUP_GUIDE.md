# Sri Captures — AI WhatsApp Agent Setup Guide (Meta Cloud API + Downloadable PDF)

Your website now includes a serverless AI WhatsApp Agent built on:
- **Meta WhatsApp Cloud API** (`/api/lead-trigger` & `/api/whatsapp-webhook`)
- **Google Gemini AI** (`api/_lib/aiAgent.ts`)
- **PDF Quotation Generator** (`api/_lib/pdfGenerator.ts` using `pdf-lib`)
- **Upstash Redis** (`api/_lib/stateStore.ts`, with in-memory fallback)

---

## 1. Add Environment Variables in Vercel

Go to **Vercel Dashboard → Your Project → Settings → Environment Variables** and add:

| Variable | Value / Where to Get It |
|---|---|
| `WHATSAPP_ACCESS_TOKEN` | Permanent System User Token from Meta Business Settings |
| `WHATSAPP_PHONE_NUMBER_ID` | Phone Number ID from Meta App → WhatsApp → API Setup |
| `WHATSAPP_VERIFY_TOKEN` | Any secret string you choose (e.g., `sricaptures_wa_verify_2026`) |
| `WHATSAPP_TEMPLATE_NAME` | `sri_captures_welcome` (see Step 2 below) |
| `WHATSAPP_TEMPLATE_LANG` | `en` (or `en_US` depending on your approved template) |
| `GEMINI_API_KEY` | API key from Google AI Studio (`https://aistudio.google.com/apikey`) |
| `UPSTASH_REDIS_REST_URL` | From Upstash Redis (via Vercel Marketplace → Upstash) |
| `UPSTASH_REDIS_REST_TOKEN` | From Upstash Redis |
| `GOOGLE_CRM_WEBHOOK_URL` | Your Google Apps Script `/exec` URL (optional; defaults to your existing CRM URL) |

---

## 2. Create the Approved WhatsApp Welcome Template

Meta requires a pre-approved template to message a customer first when they submit a form on your website:

1. Open **Meta WhatsApp Manager → Account Tools → Message Templates → Create Template**.
2. Category: **Utility** (or **Marketing**), Name: `sri_captures_welcome`, Language: **English (`en`)**.
3. Body text with 2 variables:
   ```text
   Hi {{1}}, thank you for contacting Sri Captures! Your inquiry reference is {{2}}. Reply here with your wedding dates, events, or any custom requirements and our AI concierge will send your downloadable PDF quotation right away.
   ```
4. Submit for approval (usually approved within a few minutes).

---

## 3. Connect the Meta Webhook

1. Open **Meta App Dashboard → WhatsApp → Configuration → Webhook → Edit**.
2. **Callback URL**: `https://<your-vercel-domain>/api/whatsapp-webhook`
3. **Verify Token**: the exact `WHATSAPP_VERIFY_TOKEN` you set in Vercel.
4. Click **Verify and Save**, then click **Manage** and subscribe to **`messages`**.

---

## 4. How the Flow Works Live

1. **Lead Captured on Website**: Customer submits the Quote Builder or Contact form → `src/services/leadService.ts` calls `/api/lead-trigger` → Meta Cloud API instantly sends the `sri_captures_welcome` WhatsApp message.
2. **2-Way AI Chat**: Customer replies on WhatsApp → `/api/whatsapp-webhook` passes their message + your exact Sri Captures pricing, Pre-Wedding studio/duration info, and 20% / 60% / 20% Payment Terms to Gemini AI.
3. **Downloadable PDF Sent Automatically**: Once the customer confirms their events/requirements, the backend generates `Sri-Captures-Quotation-<REF>.pdf`, uploads it to Meta Media API, sends it as a downloadable PDF attachment on WhatsApp, and syncs the finalized quote to your Google Sheets CRM.
