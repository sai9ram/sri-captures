import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { QuoteDocumentData } from "./_lib/catalog";
import { runWhatsAppAIAgent } from "./_lib/aiAgent";
import { sanitizePhone, sendWhatsAppText, uploadMediaAndSendPDF } from "./_lib/metaClient";
import { generateQuotationPDF } from "./_lib/pdfGenerator";
import { getConversationState, saveConversationState } from "./_lib/stateStore";

const DEFAULT_CRM_URL =
  "https://script.google.com/macros/s/AKfycbzE6IrTHw1zmcJLyyUCqwMdi39xTUC0qQ85K5zaXmxnQly7UqePPQNSw-JjSjgFl-HaJg/exec";

interface MetaWebhookPayload {
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: Array<{
          from?: string;
          id?: string;
          type?: string;
          text?: { body?: string };
          button?: { text?: string };
          interactive?: {
            button_reply?: { title?: string };
            list_reply?: { title?: string };
          };
        }>;
        contacts?: Array<{
          profile?: { name?: string };
          wa_id?: string;
        }>;
      };
    }>;
  }>;
}

async function syncQuoteToCRM(quote: QuoteDocumentData): Promise<void> {
  const crmUrl = process.env.GOOGLE_CRM_WEBHOOK_URL || DEFAULT_CRM_URL;
  if (!crmUrl) return;

  try {
    await fetch(crmUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...quote,
        createdAt: new Date().toLocaleString("en-IN"),
        source: "whatsapp_ai_agent",
      }),
    });
  } catch (err) {
    console.warn("CRM sync from WhatsApp AI failed:", err);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. Meta Webhook Verification
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
    if (mode === "subscribe" && verifyToken && token === verifyToken) {
      return res.status(200).send(challenge);
    }
    return res.status(403).json({ ok: false, error: "Verification failed" });
  }

  // 2. Incoming WhatsApp Messages
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const payload = req.body as MetaWebhookPayload;
    const changeValue = payload?.entry?.[0]?.changes?.[0]?.value;
    const incomingMsg = changeValue?.messages?.[0];

    if (!incomingMsg || !incomingMsg.from) {
      return res.status(200).json({ ok: true, ignored: true });
    }

    const phone = sanitizePhone(incomingMsg.from);
    const profileName = changeValue?.contacts?.[0]?.profile?.name || "";
    const userText =
      incomingMsg.text?.body ||
      incomingMsg.button?.text ||
      incomingMsg.interactive?.button_reply?.title ||
      incomingMsg.interactive?.list_reply?.title ||
      "";

    if (!userText.trim()) {
      await sendWhatsAppText(
        phone,
        "Thank you for messaging Sri Captures! Please send a text message with your wedding events, dates, or requirements so I can prepare your quotation."
      );
      return res.status(200).json({ ok: true });
    }

    const existing = await getConversationState(phone);
    const existingLead: Partial<QuoteDocumentData> = {
      ...(existing?.lead || {}),
      fullName: existing?.lead?.fullName || profileName || "Valued Client",
      whatsapp: phone,
    };

    const history = existing?.history || [];
    const agentRes = await runWhatsAppAIAgent({
      userMessage: userText,
      history,
      existingLead,
    });

    // Send AI text reply
    await sendWhatsAppText(phone, agentRes.reply);

    const updatedLead: Partial<QuoteDocumentData> = {
      ...existingLead,
      ...(agentRes.quoteData || {}),
    };

    // If AI indicates quotation is ready, generate and send downloadable PDF
    let lastQuotedRef = existing?.lastQuotedRef;
    if (agentRes.readyForQuote && updatedLead.events && updatedLead.events.length > 0) {
      const ref =
        updatedLead.ref ||
        `SRI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const eventsTotal = updatedLead.events.reduce(
        (sum, ev) => sum + (ev.services || []).reduce((s2, srv) => s2 + (srv.price || 0), 0),
        0
      );
      const addonsTotal = (updatedLead.addons || []).reduce(
        (sum, a) => sum + (a.price || 0),
        0
      );

      const finalQuote: QuoteDocumentData = {
        ref,
        fullName: updatedLead.fullName || "Valued Client",
        email: updatedLead.email || "",
        whatsapp: phone,
        weddingDate: updatedLead.weddingDate || "TBD",
        venue: updatedLead.venue || "TBD",
        selectedStyles: updatedLead.selectedStyles || ["Candid & Traditional"],
        events: updatedLead.events,
        addons: updatedLead.addons || [],
        estimatedTotal: eventsTotal + addonsTotal,
      };

      const pdfBytes = await generateQuotationPDF(finalQuote);
      await uploadMediaAndSendPDF({
        to: phone,
        pdfBytes,
        filename: `Sri-Captures-Quotation-${ref}.pdf`,
        caption: `Sri Captures Quotation (${ref}) — Total Estimate: Rs. ${finalQuote.estimatedTotal.toLocaleString("en-IN")}/-`,
      });

      await syncQuoteToCRM(finalQuote);
      updatedLead.ref = ref;
      updatedLead.estimatedTotal = finalQuote.estimatedTotal;
      lastQuotedRef = ref;
    }

    await saveConversationState({
      phone,
      lead: updatedLead,
      history: [
        ...history,
        { role: "user", content: userText, timestamp: new Date().toISOString() },
        { role: "assistant", content: agentRes.reply, timestamp: new Date().toISOString() },
      ].slice(-24),
      lastQuotedRef,
      updatedAt: new Date().toISOString(),
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("whatsapp-webhook error:", err);
    return res.status(200).json({ ok: false, error: "Handled with error" });
  }
}
