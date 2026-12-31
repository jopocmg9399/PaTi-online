import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import { PLATFORM_DOCS_META, PlatformDocMeta } from '../src/data/platformDocsMeta';

/**
 * Convierte texto Markdown a caracteres seguros para Helvetica en jsPDF (conserva tildes, ñ, signos en español).
 */
function sanitizePdfText(raw: string): string {
  return raw
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/→/g, '->')
    .replace(/—/g, '-')
    .replace(/–/g, '-')
    .replace(/×/g, 'x')
    .replace(/“|”/g, '"')
    .replace(/‘|’/g, "'")
    .replace(/…/g, '...')
    // Elimina emojis u otros caracteres fuera de Latin-1 que Helvetica no dibuja bien
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineHtml(raw: string): string {
  let out = escapeHtml(raw);
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  return out;
}

function renderMarkdownToHtml(meta: PlatformDocMeta, md: string, accentHex: string): string {
  const lines = md.split(/\r?\n/);
  const htmlParts: string[] = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      htmlParts.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      htmlParts.push('</ol>');
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeLists();
      continue;
    }
    if (/^---+$/.test(line)) {
      closeLists();
      htmlParts.push('<hr />');
      continue;
    }
    if (line.startsWith('# ')) {
      closeLists();
      htmlParts.push(`<h1>${formatInlineHtml(line.slice(2).trim())}</h1>`);
      continue;
    }
    if (line.startsWith('## ')) {
      closeLists();
      htmlParts.push(`<h2>${formatInlineHtml(line.slice(3).trim())}</h2>`);
      continue;
    }
    if (line.startsWith('### ')) {
      closeLists();
      htmlParts.push(`<h3>${formatInlineHtml(line.slice(4).trim())}</h3>`);
      continue;
    }
    if (line.startsWith('> ')) {
      closeLists();
      htmlParts.push(`<blockquote>${formatInlineHtml(line.slice(2).trim())}</blockquote>`);
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      if (inOl) {
        htmlParts.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        htmlParts.push('<ul>');
        inUl = true;
      }
      htmlParts.push(`<li>${formatInlineHtml(line.replace(/^[-*]\s+/, ''))}</li>`);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      if (inUl) {
        htmlParts.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        htmlParts.push('<ol>');
        inOl = true;
      }
      htmlParts.push(`<li>${formatInlineHtml(line.replace(/^\d+\.\s+/, ''))}</li>`);
      continue;
    }
    closeLists();
    htmlParts.push(`<p>${formatInlineHtml(line)}</p>`);
  }
  closeLists();

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(meta.title)} (v${escapeHtml(meta.version)})</title>
  <style>
    :root { --accent: ${accentHex}; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #f1f5f9;
      line-height: 1.58;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: #0f172a;
      color: #f8fafc;
      padding: 12px 20px;
    }
    .toolbar button, .toolbar a {
      background: var(--accent);
      color: #fff;
      border: 0;
      border-radius: 10px;
      padding: 8px 14px;
      font-weight: 700;
      font-size: 13px;
      text-decoration: none;
      cursor: pointer;
    }
    .toolbar a.secondary {
      background: rgba(255,255,255,0.14);
    }
    main {
      max-width: 860px;
      margin: 24px auto;
      background: #fff;
      padding: 36px 42px;
      border-radius: 18px;
      box-shadow: 0 10px 30px rgba(15,23,42,0.08);
    }
    .meta-bar {
      display: inline-flex;
      gap: 8px;
      font-size: 12px;
      font-weight: 700;
      color: var(--accent);
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 999px;
      padding: 4px 12px;
      margin-bottom: 14px;
    }
    h1 { font-size: 26px; margin: 4px 0 10px; color: #0f172a; }
    h2 {
      font-size: 18px;
      margin: 28px 0 10px;
      padding-bottom: 6px;
      border-bottom: 2px solid var(--accent);
      color: #0f172a;
    }
    h3 { font-size: 15px; margin: 18px 0 6px; color: var(--accent); }
    p { margin: 8px 0; font-size: 14px; }
    ul, ol { margin: 6px 0 12px 22px; font-size: 14px; }
    li { margin: 4px 0; }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12.5px;
      background: #f1f5f9;
      padding: 2px 6px;
      border-radius: 6px;
    }
    blockquote {
      margin: 12px 0;
      padding: 12px 16px;
      border-left: 4px solid var(--accent);
      background: #f8fafc;
      border-radius: 0 10px 10px 0;
      font-size: 13.5px;
    }
    hr { border: 0; border-top: 1px solid #e2e8f0; margin: 22px 0; }
    @media print {
      .toolbar { display: none !important; }
      body { background: #fff; }
      main { box-shadow: none; margin: 0; padding: 12px 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div><strong>${escapeHtml(meta.shortTitle)}</strong> · v${escapeHtml(meta.version)} · ${escapeHtml(meta.updatedAt)}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="secondary" href="${escapeHtml(meta.pdfPublicPath)}" download="${escapeHtml(meta.pdfDownloadName)}">Descargar PDF</a>
      <button onclick="window.print()">Imprimir / Guardar PDF</button>
    </div>
  </div>
  <main>
    <div class="meta-bar">PaTí Plaza Digital · Versión ${escapeHtml(meta.version)} · ${escapeHtml(meta.updatedAt)}</div>
    ${htmlParts.join('\n    ')}
  </main>
</body>
</html>`;
}

function renderMarkdownToPdf(
  meta: PlatformDocMeta,
  md: string,
  accentRgb: [number, number, number],
  outputPdfPath: string
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  let y = 24;

  // Cover / Header banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(...accentRgb);
  doc.rect(0, 34, pageWidth, 2.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(226, 232, 240);
  doc.text(
    sanitizePdfText(`PaTí Plaza Digital  |  Versión ${meta.version}  |  ${meta.updatedAt}`),
    marginX,
    12
  );

  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(sanitizePdfText(meta.title), contentWidth) as string[];
  doc.text(titleLines.slice(0, 2), marginX, 22);

  y = 46;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const lines = md.split(/\r?\n/);
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      y += 2.2;
      continue;
    }
    if (/^---+$/.test(trimmed)) {
      ensureSpace(5);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.35);
      doc.line(marginX, y, pageWidth - marginX, y);
      y += 4;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      // Ya está en la portada
      continue;
    }
    if (trimmed.startsWith('## ')) {
      const text = sanitizePdfText(trimmed.slice(3));
      ensureSpace(14);
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12.5);
      doc.setTextColor(15, 23, 42);
      doc.text(text, marginX, y);
      y += 2;
      doc.setDrawColor(...accentRgb);
      doc.setLineWidth(0.6);
      doc.line(marginX, y, pageWidth - marginX, y);
      y += 5;
      continue;
    }
    if (trimmed.startsWith('### ')) {
      const text = sanitizePdfText(trimmed.slice(4));
      ensureSpace(9);
      y += 1.5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.2);
      doc.setTextColor(...accentRgb);
      doc.text(text, marginX, y);
      y += 4.5;
      continue;
    }
    if (trimmed.startsWith('> ')) {
      const text = sanitizePdfText(trimmed.slice(2));
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      const wrapped = doc.splitTextToSize(text, contentWidth - 10) as string[];
      const boxH = wrapped.length * 4 + 5;
      ensureSpace(boxH + 2);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(marginX, y - 3, contentWidth, boxH, 1.5, 1.5, 'F');
      doc.setFillColor(...accentRgb);
      doc.rect(marginX, y - 3, 2, boxH, 'F');
      doc.setTextColor(51, 65, 85);
      doc.text(wrapped, marginX + 5, y + 1);
      y += boxH + 1;
      continue;
    }
    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const isOrdered = /^\d+\.\s+/.test(trimmed);
      const marker = isOrdered ? trimmed.match(/^\d+\./)?.[0] || '-' : '-';
      const body = sanitizePdfText(trimmed.replace(/^([-*]|\d+\.)\s+/, ''));
      const full = `${marker} ${body}`;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.2);
      const wrapped = doc.splitTextToSize(full, contentWidth - 5) as string[];
      ensureSpace(wrapped.length * 4.1 + 1.5);
      doc.setTextColor(30, 41, 59);
      doc.text(wrapped, marginX + 3, y);
      y += wrapped.length * 4.1 + 1.2;
      continue;
    }

    const body = sanitizePdfText(trimmed);
    if (!body) continue;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.3);
    const wrapped = doc.splitTextToSize(body, contentWidth) as string[];
    ensureSpace(wrapped.length * 4.2 + 1.8);
    doc.setTextColor(30, 41, 59);
    doc.text(wrapped, marginX, y);
    y += wrapped.length * 4.2 + 1.6;
  }

  // Page numbers footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 11, pageWidth - marginX, pageHeight - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      sanitizePdfText(`${meta.shortTitle} · v${meta.version} · PaTí Plaza Digital`),
      marginX,
      pageHeight - 7
    );
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - marginX, pageHeight - 7, { align: 'right' });
  }

  const buffer = Buffer.from(doc.output('arraybuffer'));
  fs.mkdirSync(path.dirname(outputPdfPath), { recursive: true });
  fs.writeFileSync(outputPdfPath, buffer);
}

function buildManualFromMarkdown(
  meta: PlatformDocMeta,
  accentHex: string,
  accentRgb: [number, number, number]
): void {
  const mdPath = path.join(process.cwd(), meta.markdownSource);
  const md = fs.readFileSync(mdPath, 'utf8');

  const htmlOut = path.join(process.cwd(), 'public', path.basename(meta.htmlPublicPath));
  const pdfOut = path.join(process.cwd(), 'public', path.basename(meta.pdfPublicPath));

  fs.mkdirSync(path.dirname(htmlOut), { recursive: true });
  fs.writeFileSync(htmlOut, renderMarkdownToHtml(meta, md, accentHex), 'utf8');
  renderMarkdownToPdf(meta, md, accentRgb, pdfOut);

  console.log(`Generado: ${meta.shortTitle} (v${meta.version}) -> ${meta.pdfPublicPath} & ${meta.htmlPublicPath}`);
}

buildManualFromMarkdown(PLATFORM_DOCS_META.clients, '#059669', [5, 150, 105]);
buildManualFromMarkdown(PLATFORM_DOCS_META.sellers, '#0284c7', [2, 132, 199]);
buildManualFromMarkdown(PLATFORM_DOCS_META.shareholders, '#7c3aed', [124, 58, 237]);
buildManualFromMarkdown(PLATFORM_DOCS_META.operations, '#475569', [71, 85, 105]);
buildManualFromMarkdown(PLATFORM_DOCS_META.admin, '#b45309', [180, 83, 9]);
buildManualFromMarkdown(PLATFORM_DOCS_META.multicountry, '#0f766e', [15, 118, 110]);
console.log('Todos los manuales oficiales fueron actualizados correctamente.');
