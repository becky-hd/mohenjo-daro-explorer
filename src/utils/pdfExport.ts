import { CITY_ZONES, HOTSPOTS } from '../data/worldData';
import { NPCS } from '../data/npcs';
import { ChatLogEntry, GameProgress } from '../types';

type PdfFontKey = 'F1' | 'F2' | 'F3';

const PAGE_WIDTH = 612; // US Letter (8.5 in * 72 pt)
const PAGE_HEIGHT = 792; // US Letter (11 in * 72 pt)
const MARGIN_X = 50;
const MARGIN_TOP = 54;
const MARGIN_BOTTOM = 54;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

function toAsciiPdfText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, ' - ')
    .replace(/\u2026/g, '...')
    .replace(/\u2022|\u00B7/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u00B3/g, '^3')
    .replace(/\u00D7/g, 'x')
    .replace(/[^\x20-\x7E\n]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function escapePdfString(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function estimateCharWidth(font: PdfFontKey, fontSize: number): number {
  const factor = font === 'F2' ? 0.54 : 0.51;
  return fontSize * factor;
}

function wrapText(raw: string, font: PdfFontKey, fontSize: number, maxWidth: number): string[] {
  const cleaned = toAsciiPdfText(raw);
  if (!cleaned) return [];
  const maxChars = Math.max(18, Math.floor(maxWidth / estimateCharWidth(font, fontSize)));
  const result: string[] = [];

  for (const para of cleaned.split('\n')) {
    const trimmed = para.trim();
    if (!trimmed) {
      result.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let line = '';
    for (const word of words) {
      if (!line) {
        line = word;
      } else if (line.length + 1 + word.length <= maxChars) {
        line += ' ' + word;
      } else {
        result.push(line);
        line = word;
      }
    }
    if (line) result.push(line);
  }
  return result;
}

class SimplePdfDoc {
  private pages: string[][] = [];
  private currentOps: string[] = [];
  private cursorY: number = PAGE_HEIGHT - MARGIN_TOP;

  constructor() {
    this.startNewPage(false);
  }

  private startNewPage(withContinuationHeader: boolean): void {
    if (this.currentOps.length > 0) {
      this.pages.push(this.currentOps);
    }
    this.currentOps = [];
    this.cursorY = PAGE_HEIGHT - MARGIN_TOP;

    if (withContinuationHeader) {
      this.currentOps.push('0.48 0.31 0.20 rg');
      this.currentOps.push(`BT /F3 8.5 Tf ${MARGIN_X} ${PAGE_HEIGHT - 32} Td (${escapePdfString("Historian's Footsteps: Mohenjo-daro - Student Field Journal")}) Tj ET`);
      this.currentOps.push('0.83 0.72 0.57 RG 0.8 w');
      this.currentOps.push(`${MARGIN_X} ${PAGE_HEIGHT - 38} m ${PAGE_WIDTH - MARGIN_X} ${PAGE_HEIGHT - 38} l S`);
      this.cursorY = PAGE_HEIGHT - 58;
    }
  }

  private ensureSpace(neededHeight: number): void {
    if (this.cursorY - neededHeight < MARGIN_BOTTOM) {
      this.startNewPage(true);
    }
  }

  addTitleBanner(title: string, subtitle: string, metaLine: string): void {
    const bannerH = 74;
    const bannerBottom = this.cursorY - bannerH;

    // Terracotta banner fill
    this.currentOps.push('0.53 0.20 0.12 rg');
    this.currentOps.push(`${MARGIN_X} ${bannerBottom} ${CONTENT_WIDTH} ${bannerH} re f`);

    // Gold accent stripe
    this.currentOps.push('0.85 0.58 0.21 rg');
    this.currentOps.push(`${MARGIN_X} ${bannerBottom} ${CONTENT_WIDTH} 4 re f`);

    // Banner text
    this.currentOps.push('1 0.98 0.94 rg');
    this.currentOps.push(`BT /F2 17 Tf ${MARGIN_X + 16} ${this.cursorY - 27} Td (${escapePdfString(toAsciiPdfText(title))}) Tj ET`);
    this.currentOps.push('0.96 0.87 0.73 rg');
    this.currentOps.push(`BT /F1 10 Tf ${MARGIN_X + 16} ${this.cursorY - 45} Td (${escapePdfString(toAsciiPdfText(subtitle))}) Tj ET`);
    this.currentOps.push(`BT /F3 9 Tf ${MARGIN_X + 16} ${this.cursorY - 60} Td (${escapePdfString(toAsciiPdfText(metaLine))}) Tj ET`);

    this.cursorY = bannerBottom - 16;
  }

  addSectionHeading(heading: string): void {
    this.ensureSpace(34);
    this.cursorY -= 6;
    this.currentOps.push('0.13 0.46 0.53 rg');
    this.currentOps.push(`BT /F2 13 Tf ${MARGIN_X} ${this.cursorY} Td (${escapePdfString(toAsciiPdfText(heading))}) Tj ET`);
    this.cursorY -= 6;
    this.currentOps.push('0.72 0.31 0.20 RG 1.2 w');
    this.currentOps.push(`${MARGIN_X} ${this.cursorY} m ${PAGE_WIDTH - MARGIN_X} ${this.cursorY} l S`);
    this.cursorY -= 14;
  }

  addSubheading(text: string, indent = 0): void {
    const lines = wrapText(text, 'F2', 10.5, CONTENT_WIDTH - indent);
    this.ensureSpace(lines.length * 14 + 6);
    this.currentOps.push('0.18 0.12 0.08 rg');
    for (const line of lines) {
      this.currentOps.push(`BT /F2 10.5 Tf ${MARGIN_X + indent} ${this.cursorY} Td (${escapePdfString(line)}) Tj ET`);
      this.cursorY -= 14;
    }
    this.cursorY -= 2;
  }

  addParagraph(
    text: string,
    opts?: { font?: PdfFontKey; size?: number; indent?: number; color?: string; spaceAfter?: number }
  ): void {
    const font = opts?.font ?? 'F1';
    const size = opts?.size ?? 9.5;
    const indent = opts?.indent ?? 0;
    const lineHeight = Math.round(size * 1.42);
    const color = opts?.color ?? '0.16 0.18 0.22';
    const spaceAfter = opts?.spaceAfter ?? 6;

    const lines = wrapText(text, font, size, CONTENT_WIDTH - indent);
    if (lines.length === 0) return;

    this.currentOps.push(`${color} rg`);
    for (const line of lines) {
      this.ensureSpace(lineHeight + 4);
      if (line.length > 0) {
        this.currentOps.push(`${color} rg`);
        this.currentOps.push(`BT /${font} ${size} Tf ${MARGIN_X + indent} ${this.cursorY} Td (${escapePdfString(line)}) Tj ET`);
      }
      this.cursorY -= lineHeight;
    }
    this.cursorY -= spaceAfter;
  }

  addDivider(indent = 0): void {
    this.ensureSpace(12);
    this.currentOps.push('0.85 0.78 0.67 RG 0.6 w');
    this.currentOps.push(`${MARGIN_X + indent} ${this.cursorY} m ${PAGE_WIDTH - MARGIN_X} ${this.cursorY} l S`);
    this.cursorY -= 10;
  }

  addSpacer(pts: number): void {
    this.cursorY -= pts;
  }

  buildBytes(): Uint8Array {
    if (this.currentOps.length > 0) {
      this.pages.push(this.currentOps);
      this.currentOps = [];
    }

    const totalPages = this.pages.length;

    // Add page footers
    const finalStreams = this.pages.map((ops, idx) => {
      const footer = [
        '0.45 0.38 0.32 rg',
        `BT /F1 8.5 Tf ${MARGIN_X} 28 Td (${escapePdfString(`Page ${idx + 1} of ${totalPages}`)}) Tj ET`,
        `BT /F3 8.5 Tf ${PAGE_WIDTH - MARGIN_X - 185} 28 Td (${escapePdfString('Mohenjo-daro Explorer - Student Field Journal')}) Tj ET`,
      ];
      return [...ops, ...footer].join('\n');
    });

    // Assemble PDF objects:
    // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Helvetica-Oblique
    // Then for each page i: (6 + 2*i) = Page obj, (7 + 2*i) = Content stream obj
    const objects: string[] = [];
    const pageObjIds: number[] = [];

    for (let i = 0; i < totalPages; i++) {
      pageObjIds.push(6 + i * 2);
    }

    objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    objects.push(
      `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`
    );
    objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n');
    objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n');
    objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>\nendobj\n');

    finalStreams.forEach((stream, idx) => {
      const pageId = 6 + idx * 2;
      const contentId = 7 + idx * 2;
      objects.push(
        `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
      );
      objects.push(
        `${contentId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
      );
    });

    const header = '%PDF-1.4\n';
    const offsets: number[] = [0];
    let body = header;

    for (const obj of objects) {
      offsets.push(body.length);
      body += obj;
    }

    const xrefStart = body.length;
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }

    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
    const fullPdf = body + xref + trailer;

    const bytes = new Uint8Array(fullPdf.length);
    for (let i = 0; i < fullPdf.length; i++) {
      bytes[i] = fullPdf.charCodeAt(i) & 0xff;
    }
    return bytes;
  }
}

export function buildFieldJournalPdfBytes(progress: GameProgress): Uint8Array {
  const doc = new SimplePdfDoc();
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  doc.addTitleBanner(
    "Historian's Footsteps: Mohenjo-daro - Field Journal",
    `Explorer: ${progress.travelerName}  |  Date: ${dateStr}`,
    `Districts: ${progress.visitedZones.length}/${Object.keys(CITY_ZONES).length}  |  Citizens: ${progress.talkedNpcIds.length}/${NPCS.length}  |  Discoveries: ${progress.discoveredHotspotIds.length}/${HOTSPOTS.length}  |  Notes: ${progress.studentNotes.length}`
  );

  // 1. Student Field Notes
  doc.addSectionHeading(`1. My Field Notes (${progress.studentNotes.length})`);
  if (progress.studentNotes.length === 0) {
    doc.addParagraph(
      'No personal notes recorded yet. Add your observations and reflections in the My Notes tab of the Field Journal!',
      { font: 'F3', color: '0.42 0.35 0.30' }
    );
  } else {
    progress.studentNotes.forEach((note, index) => {
      const headerLine = `Note ${index + 1} [${note.topic}]${note.createdAt ? ` - ${note.createdAt}` : ''}`;
      doc.addSubheading(headerLine);
      doc.addParagraph(note.text, { indent: 10, spaceAfter: 8 });
      if (index < progress.studentNotes.length - 1) {
        doc.addDivider(10);
      }
    });
  }

  // 2. Citizen Interviews & Recorded Chats
  const metNpcs = NPCS.filter((n) => progress.talkedNpcIds.includes(n.id));
  doc.addSectionHeading(`2. Citizen Interviews & Chats (${metNpcs.length}/${NPCS.length})`);
  if (metNpcs.length === 0) {
    doc.addParagraph('No citizens interviewed yet. Explore Mohenjo-daro to talk with citizens of different social classes!', {
      font: 'F3',
      color: '0.42 0.35 0.30',
    });
  } else {
    metNpcs.forEach((npc) => {
      doc.addSubheading(`${npc.name} - ${npc.title} (${npc.socialClass})`);
      doc.addParagraph(npc.classPerspective, { font: 'F3', size: 9, indent: 8, color: '0.35 0.27 0.22', spaceAfter: 5 });

      const savedLogs = progress.npcChatLogs[npc.id] ?? [];
      const logs: ChatLogEntry[] =
        savedLogs.length > 0
          ? savedLogs
          : npc.choices
              .filter((c) => progress.askedChoiceIds.includes(c.id))
              .map((c) => ({
                id: c.id,
                question: c.playerPrompt,
                reply: c.npcReply,
                archaeologistNote: c.archaeologistNote,
                sourceCitation: c.sourceCitation,
                unlocksConcept: c.unlocksConcept,
              }));

      if (logs.length === 0) {
        doc.addParagraph('Met this citizen (no questions logged yet).', {
          font: 'F3',
          size: 9,
          indent: 12,
          color: '0.45 0.38 0.32',
        });
      } else {
        logs.forEach((entry) => {
          doc.addParagraph(`You: ${entry.question}`, {
            font: 'F2',
            size: 9.2,
            indent: 12,
            color: '0.10 0.35 0.42',
            spaceAfter: 2,
          });
          doc.addParagraph(`${npc.name}: ${entry.reply}`, {
            font: 'F1',
            size: 9.2,
            indent: 12,
            spaceAfter: 3,
          });
          if (entry.archaeologistNote) {
            const cite = entry.sourceCitation ? ` [${entry.sourceCitation}]` : '';
            doc.addParagraph(`Source Note: ${entry.archaeologistNote}${cite}`, {
              font: 'F3',
              size: 8.5,
              indent: 18,
              color: '0.42 0.30 0.22',
              spaceAfter: 6,
            });
          }
        });
      }
      doc.addDivider();
    });
  }

  // 3. Archaeological Discoveries
  const foundHotspots = HOTSPOTS.filter((h) => progress.discoveredHotspotIds.includes(h.id));
  doc.addSectionHeading(`3. Archaeological Discoveries (${foundHotspots.length}/${HOTSPOTS.length})`);
  if (foundHotspots.length === 0) {
    doc.addParagraph('No discoveries logged yet. Look for glowing stars across the city!', {
      font: 'F3',
      color: '0.42 0.35 0.30',
    });
  } else {
    foundHotspots.forEach((hs) => {
      doc.addSubheading(`${hs.title} [${hs.category}]`);
      doc.addParagraph(hs.summary, { indent: 8, spaceAfter: 3 });
      doc.addParagraph(`Source: ${hs.sourceCitation}`, {
        font: 'F3',
        size: 8.5,
        indent: 8,
        color: '0.42 0.30 0.22',
        spaceAfter: 7,
      });
    });
  }

  // 4. Archaeology Word Vault
  const unlockedVocab = HOTSPOTS.filter((h) => h.vocabTerm && progress.discoveredHotspotIds.includes(h.id));
  doc.addSectionHeading(`4. Archaeology Word Vault (${unlockedVocab.length})`);
  if (unlockedVocab.length === 0) {
    doc.addParagraph('Inspect landmarks across Mohenjo-daro to unlock archaeology vocabulary terms!', {
      font: 'F3',
      color: '0.42 0.35 0.30',
    });
  } else {
    unlockedVocab.forEach((hs) => {
      if (!hs.vocabTerm) return;
      doc.addParagraph(`${hs.vocabTerm.word}: ${hs.vocabTerm.definition}`, {
        indent: 8,
        spaceAfter: 5,
      });
    });
  }

  // 5. Badges & Sources
  doc.addSectionHeading('5. Challenges Earned & Primary Sources');
  const badgeLabels = [
    progress.completedMiniGames.includes('weights') ? '[Earned] Master Weighmaster (Chert Stone Weights)' : '[In Progress] Master Weighmaster',
    progress.completedMiniGames.includes('drainage') ? '[Earned] Civic Water Engineer (Drainage Blueprint)' : '[In Progress] Civic Water Engineer',
    progress.completedMiniGames.includes('farming') ? '[Earned] Master Indus Agronomist (Farming Strategy)' : '[In Progress] Master Indus Agronomist',
  ];
  badgeLabels.forEach((b) => doc.addParagraph(`- ${b}`, { indent: 8, spaceAfter: 3 }));
  doc.addSpacer(6);

  doc.addSubheading('Primary Archaeological Sources');
  doc.addParagraph(
    '- Green, Adam S. (2017). "Mohenjo-Daro\'s Small Public Structures: Heterarchy, Collective Action and a Re-visitation of Old Interpretations with GIS and 3D Modelling." Cambridge Archaeological Journal 28(2), 205-223.',
    { size: 8.8, indent: 8, spaceAfter: 4 }
  );
  doc.addParagraph(
    '- Jansen, Michael R. N. (1993). "Mohenjo-daro: Type Site of the Earliest Urbanization Process in South Asia." Studies in the History of Art, Vol. 31, National Gallery of Art, pp. 35-51.',
    { size: 8.8, indent: 8, spaceAfter: 4 }
  );
  doc.addParagraph(
    '- Bates, Jennifer & Jungwoo Choi (2023). "Different strategies in Indus agriculture: the goals and outcomes of farming choices." Antiquity 97(396), 1488-1500.',
    { size: 8.8, indent: 8, spaceAfter: 4 }
  );

  return doc.buildBytes();
}

export function downloadFieldJournalPdf(progress: GameProgress): void {
  const bytes = buildFieldJournalPdfBytes(progress);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const safeName = progress.travelerName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = `mohenjo-daro-journal-${safeName || 'explorer'}.pdf`;

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
