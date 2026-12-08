import {
  CATALOG_EVENTS,
  CATALOG_ADDONS,
  STUDIO_INFO,
  type QuoteDocumentData,
} from "./catalog";
import type { ChatTurn } from "./stateStore";

export interface AgentTurnResult {
  reply: string;
  readyForQuote: boolean;
  quoteData?: {
    weddingDate?: string;
    venue?: string;
    selectedStyles?: string[];
    events?: Array<{
      eventName: string;
      date?: string;
      time?: string;
      location?: string;
      duration?: string;
      requirements?: string;
      services: Array<{ name: string; price: number }>;
    }>;
    addons?: Array<{ name: string; price: number }>;
  };
}

function buildSystemPrompt(existingLead: Partial<QuoteDocumentData>): string {
  const catalogJson = JSON.stringify(
    {
      events: CATALOG_EVENTS.map((e) => ({
        name: e.name,
        services: e.services.map((s) => ({ name: s.name, priceINR: s.price })),
      })),
      addons: CATALOG_ADDONS.map((a) => ({ name: a.name, priceINR: a.price })),
      workingHours: STUDIO_INFO.workingHours,
      preWeddingNote: STUDIO_INFO.preWeddingNote,
      paymentTerms: STUDIO_INFO.paymentTerms.map((t) => `${t.label}: ${t.desc}`),
    },
    null,
    2
  );

  return `You are the official AI Wedding Concierge for ${STUDIO_INFO.brandName} (${STUDIO_INFO.phone}, ${STUDIO_INFO.email}).
Your job is to warmly chat with wedding clients on WhatsApp, understand their event dates, times, locations, photography/videography needs, and prepare an accurate quotation using ONLY the official catalog below.

OFFICIAL CATALOG & RULES:
${catalogJson}

EXISTING CLIENT LEAD CONTEXT:
${JSON.stringify(existingLead)}

GUIDELINES:
1. Keep WhatsApp replies warm, concise, and easy to read (2-5 short lines, use bullet points when listing options).
2. Ask about any missing details needed for a complete quote: which ceremonies (e.g., Engagement, Haldi, Mehandi, Sangeeth, Grand Wedding, Reception, Pre-wedding), their dates, times, locations/venues, and preferred services (Traditional Photo/Video, Candid Photo/Video, Drone, LED Wall, Live Stream).
3. If the client mentions Pre-wedding, mention that Studio Shoots are billed additionally based on studio selection (Rs. 15,000/- to Rs. 1,00,000/-) and shoots are planned for 1 Day or 2 Days based on requirements.
4. Once the client has specified at least one event with services (or confirmed an existing quote from their website submission) and asks for the quote/PDF OR confirms their requirements, set "readyForQuote": true and populate "quoteData" with exact service names and prices from the catalog.
5. Never invent prices outside the catalog. Always respond in valid JSON matching this schema:
{
  "reply": "string (the WhatsApp message to send to the customer)",
  "readyForQuote": boolean,
  "quoteData": {
    "weddingDate": "string",
    "venue": "string",
    "selectedStyles": ["string"],
    "events": [
      {
        "eventName": "string",
        "date": "string",
        "time": "string",
        "location": "string",
        "duration": "string",
        "requirements": "string",
        "services": [{ "name": "string", "price": number }]
      }
    ],
    "addons": [{ "name": "string", "price": number }]
  }
}`;
}

export async function runWhatsAppAIAgent(params: {
  userMessage: string;
  history: ChatTurn[];
  existingLead: Partial<QuoteDocumentData>;
}): Promise<AgentTurnResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      reply:
        "Thank you for messaging Sri Captures! Our team has received your message and will share your customized quotation shortly. For urgent help, call +91 81424 90545.",
      readyForQuote: false,
    };
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const contents = [
    ...params.history.slice(-12).map((turn) => ({
      role: turn.role === "assistant" ? "model" : "user",
      parts: [{ text: turn.content }],
    })),
    {
      role: "user",
      parts: [{ text: params.userMessage }],
    },
  ];

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildSystemPrompt(params.existingLead) }],
      },
      contents,
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Gemini API error:", res.status, errText);
    return {
      reply:
        "Thank you for reaching out to Sri Captures! Please share your wedding events, dates, and locations, and our team will prepare your quotation right away.",
      readyForQuote: false,
    };
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  try {
    const parsed = JSON.parse(rawText) as AgentTurnResult;
    return {
      reply: parsed.reply || "Thank you! Could you please share your event dates and locations?",
      readyForQuote: Boolean(parsed.readyForQuote),
      quoteData: parsed.quoteData,
    };
  } catch {
    return {
      reply:
        rawText ||
        "Thank you for messaging Sri Captures! Could you share which ceremonies and dates you are planning?",
      readyForQuote: false,
    };
  }
}
