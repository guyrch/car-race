import { ITrackerData, ITrackerUser } from '../models/ITracker';
import { PROGRESS_ROWS, TRACKER_TEXT } from '../data/tracker';
import { PdfColor, PdfDocument, PdfFont, hexColor, textWidth, wrapText } from './pdfWriter';

const NAVY: PdfColor = hexColor('#0d2a4a');
const INK: PdfColor = hexColor('#0b1f2a');
const BODY: PdfColor = hexColor('#33393f');
const MUTED: PdfColor = hexColor('#5d636b');
const TEAL: PdfColor = hexColor('#5aa6bb');
const TEAL_LIGHT: PdfColor = hexColor('#86c3d2');
const TEAL_DARK: PdfColor = hexColor('#2e6f84');
const BORDER: PdfColor = hexColor('#2e5b6e');
const CYAN: PdfColor = hexColor('#29b7c9');
const GREEN: PdfColor = hexColor('#86bc25');
const WHITE: PdfColor = [1, 1, 1];

const LEFT: number = 60;
const CONTENT_WIDTH: number = 492;
const BOTTOM: number = 740;

/** Lays out the tracker top to bottom, starting new pages when one is full. */
class Layout {
  public y: number = 0;
  public readonly doc: PdfDocument = new PdfDocument();

  /** A new page; pages after the cover get the copyright footer and page number. */
  public newPage(): void {
    this.doc.addPage();
    const page: number = this.doc.pageCount;
    if (page > 1) {
      this.doc.text(LEFT, 772, TRACKER_TEXT.copyright, 'regular', 7.5, MUTED);
      const label: string = String(page - 1);
      this.doc.text(552 - textWidth(label, 'regular', 8), 772, label, 'regular', 8, MUTED);
    }
    this.y = 60;
  }

  /** Room for h more points on this page, else a new page. */
  public ensure(h: number): void {
    if (this.y + h > BOTTOM) {
      this.newPage();
    }
  }

  /** Teal title band across the top of a section page. */
  public band(title: string): void {
    const d: PdfDocument = this.doc;
    d.rect(0, 30, d.width, 78, TEAL);
    d.rect(d.width * 0.55, 30, d.width * 0.45, 78, TEAL_LIGHT);
    d.polygon([d.width * 0.55, 30, d.width * 0.62, 30, d.width * 0.5, 108, d.width * 0.43, 108], TEAL);
    d.line(d.width - 170, 98, d.width - 70, 50, WHITE, 0.6);
    d.polygon([d.width - 74, 50, d.width - 60, 44, d.width - 70, 54], WHITE);
    d.line(0, 108, d.width, 108, TEAL_DARK, 2);
    d.text(LEFT, 84, title, 'bold', 28, INK);
    this.y = 136;
  }

  public heading(text: string, size: number = 13): void {
    this.ensure(size + 14);
    this.y += size;
    this.doc.text(LEFT, this.y, text, 'bold', size, INK);
    this.y += 8;
  }

  /** Wrapped paragraph at x (default the left margin). */
  public paragraph(text: string, font: PdfFont = 'regular', size: number = 11.5, x: number = LEFT, width: number = CONTENT_WIDTH): void {
    const lineHeight: number = size * 1.35;
    wrapText(text, font, size, width).forEach((line) => {
      this.ensure(lineHeight);
      this.y += lineHeight;
      this.doc.text(x, this.y - lineHeight * 0.25, line, font, size, BODY);
    });
    this.y += 6;
  }

  /** List items with a bullet or a number. */
  public list(items: string[], numbered: boolean, font: PdfFont = 'regular', size: number = 11.5): void {
    items.forEach((item, i) => {
      const marker: string = numbered ? `${i + 1}.` : '•';
      const lines: string[] = wrapText(item, font, size, CONTENT_WIDTH - 22);
      const lineHeight: number = size * 1.35;
      lines.forEach((line, j) => {
        this.ensure(lineHeight);
        this.y += lineHeight;
        if (j === 0) {
          this.doc.text(LEFT + 2, this.y - lineHeight * 0.25, marker, 'regular', size, BODY);
        }
        this.doc.text(LEFT + 22, this.y - lineHeight * 0.25, line, font, size, BODY);
      });
      this.y += numbered ? 6 : 1;
    });
    this.y += 6;
  }

  /** A table with a bold header row; rows grow with their text. */
  public table(widths: number[], header: string[], rows: string[][]): void {
    const size: number = 10.5;
    const lineHeight: number = 13;
    const pad: number = 5;
    const drawRow = (cells: string[], bold: boolean): void => {
      const wrapped: string[][] = cells.map((c, i) => wrapText(c, bold ? 'bold' : 'regular', bold ? 11 : size, widths[i] - pad * 2));
      const lines: number = wrapped.reduce((max, w) => Math.max(max, w.length), 1);
      const h: number = lines * lineHeight + pad * 2;
      this.ensure(h);
      let x: number = LEFT;
      wrapped.forEach((cellLines, i) => {
        this.doc.rect(x, this.y, widths[i], h, undefined, BORDER, 0.8);
        cellLines.forEach((line, j) => {
          this.doc.text(x + pad, this.y + pad + lineHeight * (j + 1) - 3, line, bold ? 'bold' : 'regular', bold ? 11 : size, bold ? INK : BODY);
        });
        x += widths[i];
      });
      this.y += h;
    };
    drawRow(header, true);
    rows.forEach((r) => drawRow(r, false));
    this.y += 16;
  }

  /** A labelled box with the person's text (at least minHeight tall). */
  public box(label: string, text: string, minHeight: number = 54): void {
    this.heading(label, 12);
    const size: number = 11;
    const lineHeight: number = 14;
    const lines: string[] = text.trim() ? wrapText(text.trim(), 'regular', size, CONTENT_WIDTH - 16) : [];
    let index: number = 0;
    // A long text continues in a second box on the next page.
    do {
      const fit: number = Math.max(1, Math.floor((BOTTOM - this.y - 16) / lineHeight));
      if (fit < 2 && index < lines.length) {
        this.newPage();
        continue;
      }
      const part: string[] = lines.slice(index, index + fit);
      const h: number = Math.max(minHeight, part.length * lineHeight + 16);
      this.ensure(h);
      this.doc.rect(LEFT, this.y, CONTENT_WIDTH, h, undefined, BORDER, 1);
      part.forEach((line, j) => this.doc.text(LEFT + 8, this.y + 8 + lineHeight * (j + 1) - 3, line, 'regular', size, BODY));
      this.y += h + 10;
      index += part.length;
    } while (index < lines.length);
  }
}

/** Cover: logo, the runway globe and the title. */
function drawCover(layout: Layout, user: ITrackerUser | undefined, savedAt: Date): void {
  const d: PdfDocument = layout.doc;
  layout.newPage();
  d.text(56, 110, 'Deloitte', 'bold', 44, hexColor('#111111'));
  d.circle(56 + textWidth('Deloitte', 'bold', 44) + 6, 106, 4.5, GREEN);

  const cx: number = 306;
  const cy: number = 360;
  // picture
  d.circle(cx, cy, 100, hexColor('#7fc4ea'));
  d.circle(cx, cy - 46, 34, hexColor('#a9d9f4'));
  d.rect(208, 342, 196, 18, hexColor('#2a8fc6'));
  d.polygon([214, 398, 296, 366, 262, 448], hexColor('#6fa04a'));
  d.polygon([398, 398, 316, 366, 350, 448], hexColor('#6fa04a'));
  d.polygon([300, 360, 312, 360, 346, 452, 266, 452], hexColor('#59606a'));
  [374, 396, 420, 442].forEach((y) => d.line(cx, y, cx, y + 10, hexColor('#f4cf3a'), 2));
  d.polygon([270, 300, 330, 290, 340, 294, 280, 306], WHITE);
  // rings
  d.circle(cx, cy, 108, undefined, hexColor('#1aa6c0'), 9);
  d.circle(cx, cy, 120, undefined, CYAN, 1.5);
  d.circle(cx, cy, 132, undefined, CYAN, 4);
  d.circle(cx, cy, 146, undefined, hexColor('#7fd8e3'), 1);
  d.line(cx, cy - 160, cx, cy - 136, CYAN, 2);
  d.line(cx, cy + 136, cx, cy + 160, CYAN, 2);

  d.text(56, 610, TRACKER_TEXT.coverTitle[0], 'bold', 42, NAVY);
  d.text(56, 660, TRACKER_TEXT.coverTitle[1], 'bold', 42, NAVY);
  if (user) {
    const who: string = user.displayName ? `${user.displayName} (${user.email})` : user.email;
    d.text(58, 700, who, 'regular', 11, MUTED);
  }
  d.text(58, 716, `Downloaded ${savedAt.toLocaleDateString()} ${savedAt.toLocaleTimeString()}`, 'regular', 9, MUTED);
}

/** The journey tracker, filled in, as a PDF file. */
export function buildTrackerPdf(data: ITrackerData, user: ITrackerUser | undefined, now: Date = new Date()): Uint8Array {
  const layout: Layout = new Layout();
  const t = TRACKER_TEXT;

  drawCover(layout, user, now);

  layout.newPage();
  layout.band(t.welcomeTitle);
  layout.paragraph(t.welcomeIntro, 'regular', 12.5);
  layout.heading(t.instructionsTitle);
  layout.list(t.instructions, false, 'regular', 12);
  layout.heading(t.howToTitle);
  layout.paragraph(t.howTo, 'regular', 12.5);

  layout.newPage();
  layout.band(t.progressTitle);
  layout.heading(t.foundationalTitle);
  layout.paragraph(t.foundationalIntro, 'regular', 12);
  layout.table(
    [112, 128, 82, 170],
    ['Journey Phase', 'Flight Path', 'Status', 'Key Takeaway or Skills Built/Enhanced'],
    PROGRESS_ROWS.map((row) => {
      const entry = data.progress[row.id];
      return [row.phase, row.path, entry ? entry.status : 'Not Started', entry ? entry.takeaway : ''];
    })
  );
  layout.heading(t.roleTitle);
  layout.paragraph(t.roleIntro, 'regular', 12);
  layout.table(
    [140, 112, 240],
    ['Topic/Learning Item', 'Needed Now?', 'Key Takeaway or Skills Built/Enhanced'],
    data.roleSpecific.map((r, i) => [r.topic || String(i + 1), r.status, r.takeaway])
  );

  layout.newPage();
  layout.band(t.reflectionTitle);
  layout.paragraph(t.reflectionIntro, 'regular', 12);
  layout.heading(t.individualTitle);
  layout.list(t.individualQuestions, true, 'italic', 12);
  layout.heading(t.coachTitle);
  layout.paragraph(t.coachIntro, 'regular', 12);
  layout.list(t.coachQuestions, true, 'italic', 12);
  layout.heading(t.nextStepsTitle);
  layout.paragraph(t.nextStepsIntro, 'regular', 12);
  layout.box(t.skillsToBuildLabel, data.skillsToBuild);
  layout.box(t.whyNowLabel, data.whyNow);
  layout.box(t.actionsLabel, data.actions);

  return layout.doc.toBytes();
}
