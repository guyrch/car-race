/**
 * A small PDF writer (no library): pages of text, lines, rectangles and circles with the
 * standard Helvetica fonts. Enough for the journey tracker download.
 *
 * Coordinates are in points (1/72 inch) from the top-left corner of the page; the writer turns them
 * into PDF's bottom-left coordinates.
 */

export type PdfFont = 'regular' | 'bold' | 'italic' | 'boldItalic';

/** [red, green, blue], each 0–1. */
export type PdfColor = [number, number, number];

const FONT_NAMES: { [font: string]: string } = {
  regular: 'Helvetica',
  bold: 'Helvetica-Bold',
  italic: 'Helvetica-Oblique',
  boldItalic: 'Helvetica-BoldOblique'
};

const FONT_KEYS: { [font: string]: string } = { regular: 'F1', bold: 'F2', italic: 'F3', boldItalic: 'F4' };

/** Characters outside Latin-1 that WinAnsiEncoding has, with their byte. */
const WIN_ANSI: { [ch: string]: number } = {
  '€': 0x80,
  '‚': 0x82,
  '„': 0x84,
  '…': 0x85,
  '†': 0x86,
  '‡': 0x87,
  '‰': 0x89,
  '‹': 0x8b,
  '‘': 0x91,
  '’': 0x92,
  '“': 0x93,
  '”': 0x94,
  '•': 0x95,
  '–': 0x96,
  '—': 0x97,
  '™': 0x99,
  '›': 0x9b
};

/** "#1c3f5e" -> [r, g, b]. */
export function hexColor(hex: string): PdfColor {
  const h: string = hex.replace('#', '');
  return [parseInt(h.substring(0, 2), 16) / 255, parseInt(h.substring(2, 4), 16) / 255, parseInt(h.substring(4, 6), 16) / 255];
}

function num(n: number): string {
  return (Math.round(n * 100) / 100).toString();
}

function colorOps(color: PdfColor, stroke: boolean): string {
  return `${num(color[0])} ${num(color[1])} ${num(color[2])} ${stroke ? 'RG' : 'rg'}`;
}

/** Text as a PDF string literal in WinAnsiEncoding (one byte per character). */
function pdfString(text: string): string {
  let out: string = '(';
  for (let i: number = 0; i < text.length; i++) {
    const ch: string = text.charAt(i);
    let code: number = text.charCodeAt(i);
    if (WIN_ANSI[ch] !== undefined) {
      code = WIN_ANSI[ch];
    } else if (code > 255 || (code < 32 && code !== 9)) {
      code = 63; // '?'
    }
    if (code === 40 || code === 41 || code === 92) {
      out += `\\${String.fromCharCode(code)}`;
    } else if (code > 126) {
      out += `\\${('00' + code.toString(8)).slice(-3)}`;
    } else {
      out += String.fromCharCode(code);
    }
  }
  return `${out})`;
}

let measureContext: CanvasRenderingContext2D | undefined;
let measureTried: boolean = false;

/**
 * Width of text in points. Arial has Helvetica's metrics, so the browser's canvas measures it;
 * without a canvas an average width is used.
 */
export function textWidth(text: string, font: PdfFont, size: number): number {
  if (!measureTried) {
    measureTried = true;
    try {
      measureContext = document.createElement('canvas').getContext('2d') || undefined;
    } catch {
      measureContext = undefined;
    }
  }
  if (measureContext) {
    const bold: boolean = font === 'bold' || font === 'boldItalic';
    const italic: boolean = font === 'italic' || font === 'boldItalic';
    measureContext.font = `${italic ? 'italic ' : ''}${bold ? 'bold ' : ''}100px Arial, Helvetica, sans-serif`;
    return (measureContext.measureText(text).width / 100) * size;
  }
  return text.length * size * (font === 'bold' || font === 'boldItalic' ? 0.56 : 0.5);
}

/** Splits text into lines no wider than maxWidth (words longer than a line are cut). */
export function wrapText(text: string, font: PdfFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  text.split(/\r?\n/).forEach((paragraph) => {
    const words: string[] = paragraph.split(/\s+/).filter((w) => w.length > 0);
    let line: string = '';
    words.forEach((word) => {
      let w: string = word;
      // Cut a word that does not fit on a line by itself.
      while (textWidth(w, font, size) > maxWidth && w.length > 1) {
        let cut: number = w.length - 1;
        while (cut > 1 && textWidth(w.substring(0, cut), font, size) > maxWidth) {
          cut--;
        }
        if (line) {
          lines.push(line);
          line = '';
        }
        lines.push(w.substring(0, cut));
        w = w.substring(cut);
      }
      const candidate: string = line ? `${line} ${w}` : w;
      if (line && textWidth(candidate, font, size) > maxWidth) {
        lines.push(line);
        line = w;
      } else {
        line = candidate;
      }
    });
    lines.push(line);
  });
  return lines;
}

/** Pages of drawing operations, turned into a PDF file by toBytes(). */
export class PdfDocument {
  public readonly width: number;
  public readonly height: number;
  private readonly _pages: string[][] = [];

  /** US Letter by default (612 × 792 pt). */
  constructor(width: number = 612, height: number = 792) {
    this.width = width;
    this.height = height;
  }

  public get pageCount(): number {
    return this._pages.length;
  }

  public addPage(): void {
    this._pages.push([]);
  }

  public text(x: number, y: number, text: string, font: PdfFont, size: number, color: PdfColor): void {
    // y is the baseline, from the top.
    this._ops().push(
      `BT /${FONT_KEYS[font]} ${num(size)} Tf ${colorOps(color, false)} ${num(x)} ${num(this.height - y)} Td ${pdfString(text)} Tj ET`
    );
  }

  public rect(x: number, y: number, w: number, h: number, fill?: PdfColor, stroke?: PdfColor, lineWidth: number = 1): void {
    const ops: string[] = [];
    if (fill) {
      ops.push(colorOps(fill, false));
    }
    if (stroke) {
      ops.push(colorOps(stroke, true), `${num(lineWidth)} w`);
    }
    ops.push(`${num(x)} ${num(this.height - y - h)} ${num(w)} ${num(h)} re`, fill && stroke ? 'B' : fill ? 'f' : 'S');
    this._ops().push(ops.join(' '));
  }

  public line(x1: number, y1: number, x2: number, y2: number, color: PdfColor, lineWidth: number = 1): void {
    this._ops().push(
      `${colorOps(color, true)} ${num(lineWidth)} w ${num(x1)} ${num(this.height - y1)} m ${num(x2)} ${num(this.height - y2)} l S`
    );
  }

  /** Circle (Bézier approximation), filled and/or stroked. */
  public circle(cx: number, cy: number, r: number, fill?: PdfColor, stroke?: PdfColor, lineWidth: number = 1): void {
    const k: number = 0.5523 * r;
    const y: number = this.height - cy;
    const path: string = [
      `${num(cx + r)} ${num(y)} m`,
      `${num(cx + r)} ${num(y + k)} ${num(cx + k)} ${num(y + r)} ${num(cx)} ${num(y + r)} c`,
      `${num(cx - k)} ${num(y + r)} ${num(cx - r)} ${num(y + k)} ${num(cx - r)} ${num(y)} c`,
      `${num(cx - r)} ${num(y - k)} ${num(cx - k)} ${num(y - r)} ${num(cx)} ${num(y - r)} c`,
      `${num(cx + k)} ${num(y - r)} ${num(cx + r)} ${num(y - k)} ${num(cx + r)} ${num(y)} c`
    ].join(' ');
    const ops: string[] = [];
    if (fill) {
      ops.push(colorOps(fill, false));
    }
    if (stroke) {
      ops.push(colorOps(stroke, true), `${num(lineWidth)} w`);
    }
    ops.push(path, fill && stroke ? 'B' : fill ? 'f' : 'S');
    this._ops().push(ops.join(' '));
  }

  /** Closed polygon through the points [x, y, x, y, ...]. */
  public polygon(points: number[], fill: PdfColor): void {
    const parts: string[] = [colorOps(fill, false)];
    for (let i: number = 0; i < points.length; i += 2) {
      parts.push(`${num(points[i])} ${num(this.height - points[i + 1])} ${i === 0 ? 'm' : 'l'}`);
    }
    parts.push('h f');
    this._ops().push(parts.join(' '));
  }

  /** The PDF file. */
  public toBytes(): Uint8Array {
    const objects: string[] = [];
    // 1: catalog, 2: pages, 3-6: fonts, then a content stream and a page object per page.
    const fontIds: number[] = [3, 4, 5, 6];
    const firstPageObject: number = 7;
    const pageIds: number[] = this._pages.map((_, i) => firstPageObject + i * 2 + 1);

    objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
    ['regular', 'bold', 'italic', 'boldItalic'].forEach((font, i) => {
      objects[fontIds[i]] = `<< /Type /Font /Subtype /Type1 /BaseFont /${FONT_NAMES[font]} /Encoding /WinAnsiEncoding >>`;
    });
    const fontResources: string = ['regular', 'bold', 'italic', 'boldItalic']
      .map((font, i) => `/${FONT_KEYS[font]} ${fontIds[i]} 0 R`)
      .join(' ');

    this._pages.forEach((ops, i) => {
      const contentId: number = firstPageObject + i * 2;
      const stream: string = ops.join('\n');
      objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
      objects[pageIds[i]] =
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(this.width)} ${num(this.height)}] ` +
        `/Resources << /Font << ${fontResources} >> >> /Contents ${contentId} 0 R >>`;
    });

    let out: string = '%PDF-1.4\n%âãÏÓ\n';
    const offsets: number[] = [];
    for (let id: number = 1; id < objects.length; id++) {
      offsets[id] = out.length;
      out += `${id} 0 obj\n${objects[id]}\nendobj\n`;
    }
    const xref: number = out.length;
    out += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let id: number = 1; id < objects.length; id++) {
      out += `${('0000000000' + offsets[id]).slice(-10)} 00000 n \n`;
    }
    out += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;

    // Every character is one byte (0-255), so string offsets are byte offsets.
    const bytes: Uint8Array = new Uint8Array(out.length);
    for (let i: number = 0; i < out.length; i++) {
      bytes[i] = out.charCodeAt(i) & 0xff;
    }
    return bytes;
  }

  private _ops(): string[] {
    if (!this._pages.length) {
      this.addPage();
    }
    return this._pages[this._pages.length - 1];
  }
}

/** Saves bytes as a file download. */
export function downloadBytes(bytes: Uint8Array, fileName: string, mimeType: string): void {
  // A fresh Uint8Array owns its whole buffer.
  const blob: Blob = new Blob([bytes.buffer as ArrayBuffer], { type: mimeType });
  const nav = window.navigator as Navigator & { msSaveOrOpenBlob?: (b: Blob, name: string) => void };
  if (nav.msSaveOrOpenBlob) {
    nav.msSaveOrOpenBlob(blob, fileName);
    return;
  }
  const url: string = URL.createObjectURL(blob);
  const link: HTMLAnchorElement = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
