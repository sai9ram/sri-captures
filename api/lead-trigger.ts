import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { QuoteDocumentData } from "./_lib/catalog";
import { isMetaConfigured, sanitizePhone, sendWhatsAppTemplate } from "./_lib/metaClient";
import { getConversationState, saveConversationState } from "./_lib/stateStore";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const lead = (req.body?.lead || req.body) as Partial<QuoteDocumentData>;
    const rawPhone = lead?.whatsapp || "";
    const phone = sanitizePhone(rawPhone);

    if (!phone) {
      return res.status(400).json({ ok: false, error: "Missing customer WhatsApp number" });
    }

    const existing = await getConversationState(phone);
    const firstGreeting =
      `Hi ${lead.fullName || "there"}! Thank you for reaching out to Sri Captures (Ref: ${lead.ref || "SRI-QUOTE"}). ` +
      `Reply here with your wedding dates, events, or any changes and I'll prepare your downloadable PDF quotation right away!`;

    await saveConversationState({
      phone,
      lead: {
        ...(existing?.lead || {}),
        ...lead,
        whatsapp: phone,
      },
      history: [
        ...(existing?.history || []),
        {
          role: "assistant",
          content: firstGreeting,
          timestamp: new Date().toISOString(),
        },
      ],
      lastQuotedRef: existing?.lastQuotedRef,
      updatedAt: new Date().toISOString(),
    });

    if (!isMetaConfigured()) {
      return res.status(200).json({
        ok: true,
        skipped: true,
        message: "Lead saved to AI state; Meta Cloud API env vars not configured yet.",
      });
    }

    const templateName = process.env.WHATSAPP_TEMPLATE_NAME || "sri_captures_welcome";
    const templateLang = process.env.WHATSAPP_TEMPLATE_LANG || "en";

    const sendRes = await sendWhatsAppTemplate({
      to: phone,
      templateName,
      languageCode: templateLang,
      bodyParams: [
        lead.fullName || "there",
        lead.ref || "SRI-QUOTE",
      ],
    });

    if (!sendRes.ok) {
      console.error("Meta template send failed:", sendRes.error);
      return res.status(200).json({
        ok: false,
        error: sendRes.error,
        message: "WhatsApp template dispatch failed; check template name & Meta credentials.",
      });
    }

    return res.status(200).json({
      ok: true,
      messageId: sendRes.messageId,
      message: "Instant AI WhatsApp welcome sent via Meta Cloud API.",
    });
  } catch (err) {
    console.error("lead-trigger error:", err);
    return res.status(500).json({ ok: false, error: "Internal server error" });
  }
}
