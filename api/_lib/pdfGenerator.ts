import { PDFDocument, StandardFonts, rgb, type PDFPage, type PDFFont } from "pdf-lib";
import { STUDIO_INFO, type QuoteDocumentData } from "./catalog";

function formatRs(val: number): string {
  return `Rs. ${Math.round(val).toLocaleString("en-IN")}/-`;
}

function safeAscii(text: string): string {
  return (text || "")
    .replace(/₹/g, "Rs. ")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const clean = safeAscii(text);
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateQuotationPDF(quote: QuoteDocumentData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSerif = await doc.embedFont(StandardFonts.TimesRomanBold);

  const maroon = rgb(90 / 255, 26 / 255, 28 / 255);
  const gold = rgb(196 / 255, 160 / 255, 90 / 255);
  const charcoal = rgb(34 / 255, 25 / 255, 21 / 255);
  const muted = rgb(110 / 255, 95 / 255, 86 / 255);
  const ivory = rgb(250 / 255, 246 / 255, 238 / 255);
  const borderCol = rgb(225 / 255, 212 / 255, 190 / 255);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;

  let page: PDFPage = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin + 30) {
      page = doc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
  };

  // Header
  page.drawText(STUDIO_INFO.brandName, {
    x: margin,
    y: y - 4,
    size: 22,
    font: fontSerif,
    color: maroon,
  });
  page.drawText("WEDDING PHOTOGRAPHY & CINEMA QUOTATION", {
    x: margin,
    y: y - 22,
    size: 9,
    font: fontBold,
    color: gold,
  });

  const refText = `REF: ${safeAscii(quote.ref || "SRI-QUOTE")}`;
  const refW = fontBold.widthOfTextAtSize(refText, 10);
  page.drawText(refText, {
    x: pageWidth - margin - refW,
    y: y - 6,
    size: 10,
    font: fontBold,
    color: maroon,
  });

  const dateText = `Date: ${new Date().toLocaleDateString("en-IN")}`;
  const dateW = fontRegular.widthOfTextAtSize(dateText, 9);
  page.drawText(dateText, {
    x: pageWidth - margin - dateW,
    y: y - 20,
    size: 9,
    font: fontRegular,
    color: muted,
  });

  y -= 34;
  page.drawLine({
    start: { x: margin, y },
    end: { x: pageWidth - margin, y },
    thickness: 1.5,
    color: maroon,
  });
  y -= 18;

  // Client & Celebration Dossier Box
  const dossierHeight = 68;
  page.drawRectangle({
    x: margin,
    y: y - dossierHeight,
    width: contentWidth,
    height: dossierHeight,
    color: ivory,
    borderColor: borderCol,
    borderWidth: 1,
  });

  page.drawText("CLIENT DETAILS", {
    x: margin + 12,
    y: y - 16,
    size: 8,
    font: fontBold,
    color: gold,
  });
  page.drawText(safeAscii(quote.fullName || "Valued Client"), {
    x: margin + 12,
    y: y - 31,
    size: 11,
    font: fontBold,
    color: charcoal,
  });
  page.drawText(`WhatsApp: ${safeAscii(quote.whatsapp || "N/A")}`, {
    x: margin + 12,
    y: y - 45,
    size: 9,
    font: fontRegular,
    color: muted,
  });
  if (quote.email) {
    page.drawText(`Email: ${safeAscii(quote.email)}`, {
      x: margin + 12,
      y: y - 57,
      size: 9,
      font: fontRegular,
      color: muted,
    });
  }

  const col2X = margin + contentWidth * 0.52;
  page.drawText("CELEBRATION OVERVIEW", {
    x: col2X,
    y: y - 16,
    size: 8,
    font: fontBold,
    color: gold,
  });
  page.drawText(safeAscii(quote.venue || "Venue To Be Confirmed"), {
    x: col2X,
    y: y - 31,
    size: 11,
    font: fontBold,
    color: charcoal,
  });
  page.drawText(`Wedding Date: ${safeAscii(quote.weddingDate || "TBD")}`, {
    x: col2X,
    y: y - 45,
    size: 9,
    font: fontRegular,
    color: muted,
  });
  page.drawText(
    `Style: ${safeAscii((quote.selectedStyles || []).join(", ") || "Candid & Traditional")}`,
    {
      x: col2X,
      y: y - 57,
      size: 9,
      font: fontRegular,
      color: muted,
    }
  );

  y -= dossierHeight + 18;

  // Table Header
  page.drawRectangle({
    x: margin,
    y: y - 24,
    width: contentWidth,
    height: 24,
    color: maroon,
  });
  page.drawText("CEREMONY / SERVICE SCHEDULE", {
    x: margin + 12,
    y: y - 15,
    size: 9,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  const invLabel = "INVESTMENT (INR)";
  const invW = fontBold.widthOfTextAtSize(invLabel, 9);
  page.drawText(invLabel, {
    x: pageWidth - margin - 12 - invW,
    y: y - 15,
    size: 9,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  y -= 28;

  // Events
  for (const evt of quote.events || []) {
    ensureSpace(64);
    const metaParts: string[] = [];
    if (evt.date) metaParts.push(`Date: ${evt.date}`);
    if (evt.time) metaParts.push(`Time: ${evt.time}`);
    if (evt.location) metaParts.push(`Location: ${evt.location}`);
    if (evt.duration) metaParts.push(`Duration: ${evt.duration}`);

    const reqLines = evt.requirements
      ? wrapText(`Requirements: ${evt.requirements}`, fontRegular, 8.5, contentWidth - 24)
      : [];
    const isPreWed = evt.eventName.toLowerCase().includes("pre");
    const preWedLines = isPreWed
      ? wrapText(STUDIO_INFO.preWeddingNote, fontRegular, 8, contentWidth - 24)
      : [];

    const headerH =
      24 +
      (metaParts.length > 0 ? 13 : 0) +
      reqLines.length * 11 +
      preWedLines.length * 10;

    page.drawRectangle({
      x: margin,
      y: y - headerH,
      width: contentWidth,
      height: headerH,
      color: ivory,
      borderColor: borderCol,
      borderWidth: 0.75,
    });

    let curY = y - 15;
    page.drawText(safeAscii(evt.eventName).toUpperCase(), {
      x: margin + 12,
      y: curY,
      size: 10.5,
      font: fontBold,
      color: maroon,
    });

    const hrsLabel = "8-Hour Session";
    const hrsW = fontRegular.widthOfTextAtSize(hrsLabel, 8);
    page.drawText(hrsLabel, {
      x: pageWidth - margin - 12 - hrsW,
      y: curY,
      size: 8,
      font: fontRegular,
      color: muted,
    });

    if (metaParts.length > 0) {
      curY -= 13;
      page.drawText(safeAscii(metaParts.join("  |  ")), {
        x: margin + 12,
        y: curY,
        size: 8.5,
        font: fontRegular,
        color: charcoal,
      });
    }

    for (const line of reqLines) {
      curY -= 11;
      page.drawText(line, {
        x: margin + 12,
        y: curY,
        size: 8.5,
        font: fontRegular,
        color: maroon,
      });
    }

    for (const line of preWedLines) {
      curY -= 10;
      page.drawText(line, {
        x: margin + 12,
        y: curY,
        size: 8,
        font: fontRegular,
        color: muted,
      });
    }

    y -= headerH;

    for (const srv of evt.services || []) {
      ensureSpace(22);
      page.drawText(`- ${safeAscii(srv.name)}`, {
        x: margin + 16,
        y: y - 14,
        size: 9.5,
        font: fontRegular,
        color: charcoal,
      });
      const priceStr = formatRs(srv.price);
      const priceW = fontBold.widthOfTextAtSize(priceStr, 9.5);
      page.drawText(priceStr, {
        x: pageWidth - margin - 12 - priceW,
        y: y - 14,
        size: 9.5,
        font: fontBold,
        color: charcoal,
      });
      y -= 20;
      page.drawLine({
        start: { x: margin, y },
        end: { x: pageWidth - margin, y },
        thickness: 0.5,
        color: borderCol,
      });
    }
  }

  // Add-ons
  if (quote.addons && quote.addons.length > 0) {
    ensureSpace(44);
    page.drawRectangle({
      x: margin,
      y: y - 22,
      width: contentWidth,
      height: 22,
      color: ivory,
      borderColor: borderCol,
      borderWidth: 0.75,
    });
    page.drawText("OPTIONAL ADD-ONS & EXPERIENCES", {
      x: margin + 12,
      y: y - 14,
      size: 10,
      font: fontBold,
      color: maroon,
    });
    y -= 22;

    for (const addon of quote.addons) {
      ensureSpace(22);
      page.drawText(`- ${safeAscii(addon.name)}`, {
        x: margin + 16,
        y: y - 14,
        size: 9.5,
        font: fontRegular,
        color: charcoal,
      });
      const priceStr = formatRs(addon.price);
      const priceW = fontBold.widthOfTextAtSize(priceStr, 9.5);
      page.drawText(priceStr, {
        x: pageWidth - margin - 12 - priceW,
        y: y - 14,
        size: 9.5,
        font: fontBold,
        color: charcoal,
      });
      y -= 20;
    }
  }

  y -= 14;
  ensureSpace(120);

  // Total Panel
  page.drawRectangle({
    x: margin,
    y: y - 44,
    width: contentWidth,
    height: 44,
    color: maroon,
  });
  page.drawText("TOTAL ESTIMATED INVESTMENT", {
    x: margin + 14,
    y: y - 19,
    size: 10,
    font: fontBold,
    color: gold,
  });
  page.drawText("Includes ceremony coverage, preservation & color grading.", {
    x: margin + 14,
    y: y - 33,
    size: 8.5,
    font: fontRegular,
    color: rgb(241 / 255, 234 / 255, 220 / 255),
  });

  const totalStr = formatRs(quote.estimatedTotal);
  const totalW = fontBold.widthOfTextAtSize(totalStr, 15);
  page.drawText(totalStr, {
    x: pageWidth - margin - 14 - totalW,
    y: y - 27,
    size: 15,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  y -= 58;

  // Payment Terms
  ensureSpace(86);
  const termsH = 74;
  page.drawRectangle({
    x: margin,
    y: y - termsH,
    width: contentWidth,
    height: termsH,
    color: ivory,
    borderColor: gold,
    borderWidth: 1,
  });
  page.drawText("PAYMENT TERMS", {
    x: margin + 14,
    y: y - 16,
    size: 9,
    font: fontBold,
    color: maroon,
  });

  const adv20 = Math.round(quote.estimatedTotal * 0.2);
  const pre60 = Math.round(quote.estimatedTotal * 0.6);
  const fin20 = quote.estimatedTotal - adv20 - pre60;
  const terms = [
    { label: "20% Advance", amt: adv20, desc: "Once upon booking confirmation" },
    { label: "60% Payment", amt: pre60, desc: "Day before the wedding" },
    { label: "20% Balance", amt: fin20, desc: "Before final deliveries" },
  ];

  const colW = (contentWidth - 28) / 3;
  terms.forEach((t, idx) => {
    const tx = margin + 14 + idx * colW;
    page.drawText(t.label, {
      x: tx,
      y: y - 33,
      size: 8.5,
      font: fontBold,
      color: gold,
    });
    page.drawText(formatRs(t.amt), {
      x: tx,
      y: y - 47,
      size: 11,
      font: fontBold,
      color: maroon,
    });
    page.drawText(t.desc, {
      x: tx,
      y: y - 60,
      size: 8,
      font: fontRegular,
      color: muted,
    });
  });

  y -= termsH + 18;

  // Footer
  page.drawText(
    `${STUDIO_INFO.brandName}  |  Phone: ${STUDIO_INFO.phone}  |  Email: ${STUDIO_INFO.email}`,
    {
      x: margin,
      y: Math.max(margin, y),
      size: 8.5,
      font: fontRegular,
      color: muted,
    }
  );

  return doc.save();
}
