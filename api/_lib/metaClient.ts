const META_API_VERSION = process.env.WHATSAPP_API_VERSION || "v21.0";

export function sanitizePhone(phone: string): string {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.length === 10) {
    digits = "91" + digits;
  }
  return digits;
}

function getMetaCredentials() {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    return null;
  }
  return { token, phoneNumberId };
}

export function isMetaConfigured(): boolean {
  return getMetaCredentials() !== null;
}

export async function sendWhatsAppTemplate(params: {
  to: string;
  templateName: string;
  languageCode?: string;
  bodyParams: string[];
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const creds = getMetaCredentials();
  if (!creds) {
    return { ok: false, error: "Meta Cloud API credentials not configured" };
  }

  const toPhone = sanitizePhone(params.to);
  const url = `https://graph.facebook.com/${META_API_VERSION}/${creds.phoneNumberId}/messages`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: toPhone,
      type: "template",
      template: {
        name: params.templateName,
        language: { code: params.languageCode || "en" },
        components:
          params.bodyParams.length > 0
            ? [
                {
                  type: "body",
                  parameters: params.bodyParams.map((text) => ({
                    type: "text",
                    text,
                  })),
                },
              ]
            : undefined,
      },
    }),
  });

  const data = (await res.json()) as {
    messages?: Array<{ id: string }>;
    error?: { message: string };
  };

  if (!res.ok) {
    return { ok: false, error: data.error?.message || `HTTP ${res.status}` };
  }

  return { ok: true, messageId: data.messages?.[0]?.id };
}

export async function sendWhatsAppText(
  to: string,
  body: string
): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const creds = getMetaCredentials();
  if (!creds) {
    return { ok: false, error: "Meta Cloud API credentials not configured" };
  }

  const toPhone = sanitizePhone(to);
  const url = `https://graph.facebook.com/${META_API_VERSION}/${creds.phoneNumberId}/messages`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: toPhone,
      type: "text",
      text: { preview_url: false, body },
    }),
  });

  const data = (await res.json()) as {
    messages?: Array<{ id: string }>;
    error?: { message: string };
  };

  if (!res.ok) {
    return { ok: false, error: data.error?.message || `HTTP ${res.status}` };
  }

  return { ok: true, messageId: data.messages?.[0]?.id };
}

export async function uploadMediaAndSendPDF(params: {
  to: string;
  pdfBytes: Uint8Array;
  filename: string;
  caption?: string;
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const creds = getMetaCredentials();
  if (!creds) {
    return { ok: false, error: "Meta Cloud API credentials not configured" };
  }

  const toPhone = sanitizePhone(params.to);
  const mediaUrl = `https://graph.facebook.com/${META_API_VERSION}/${creds.phoneNumberId}/media`;

  const form = new FormData();
  form.append("messaging_product", "whatsapp");
  form.append("type", "application/pdf");
  const blob = new Blob([Buffer.from(params.pdfBytes)], { type: "application/pdf" });
  form.append("file", blob, params.filename);

  const uploadRes = await fetch(mediaUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
    },
    body: form,
  });

  const uploadData = (await uploadRes.json()) as {
    id?: string;
    error?: { message: string };
  };

  if (!uploadRes.ok || !uploadData.id) {
    return {
      ok: false,
      error: uploadData.error?.message || `Media upload failed (HTTP ${uploadRes.status})`,
    };
  }

  const msgUrl = `https://graph.facebook.com/${META_API_VERSION}/${creds.phoneNumberId}/messages`;
  const sendRes = await fetch(msgUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${creds.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: toPhone,
      type: "document",
      document: {
        id: uploadData.id,
        filename: params.filename,
        caption: params.caption || "Here is your Sri Captures Wedding Quotation PDF.",
      },
    }),
  });

  const sendData = (await sendRes.json()) as {
    messages?: Array<{ id: string }>;
    error?: { message: string };
  };

  if (!sendRes.ok) {
    return { ok: false, error: sendData.error?.message || `Send document failed (HTTP ${sendRes.status})` };
  }

  return { ok: true, messageId: sendData.messages?.[0]?.id };
}
