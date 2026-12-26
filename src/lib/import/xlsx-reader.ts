import zlib from "node:zlib";

export type SheetMatrix = {
  name: string;
  rows: string[][];
};

function decodeXmlEntities(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function columnIndexFromRef(cellRef: string): number {
  const match = cellRef.match(/^([A-Z]+)/i);
  if (!match) return 0;
  let n = 0;
  for (const ch of match[1].toUpperCase()) {
    n = n * 26 + (ch.charCodeAt(0) - 64);
  }
  return Math.max(0, n - 1);
}

/** Minimal ZIP extractor for OOXML workbooks we generate (and Excel re-saves). */
export function extractZipEntries(buffer: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();
  let offset = 0;

  while (offset + 30 <= buffer.length) {
    const signature = buffer.readUInt32LE(offset);
    if (signature !== 0x04034b50) break;

    const compression = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const uncompressedSize = buffer.readUInt32LE(offset + 22);
    const nameLen = buffer.readUInt16LE(offset + 26);
    const extraLen = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const name = buffer.subarray(nameStart, nameStart + nameLen).toString("utf8");
    const dataStart = nameStart + nameLen + extraLen;
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize);

    let data: Buffer;
    if (compression === 0) {
      data = Buffer.from(compressed);
    } else if (compression === 8) {
      data = zlib.inflateRawSync(compressed);
      if (data.length !== uncompressedSize && uncompressedSize > 0) {
        // Prefer inflated bytes even if sizes drift after Excel rewrite.
      }
    } else {
      throw new Error(`Unsupported ZIP compression method ${compression} for ${name}`);
    }

    entries.set(name, data);
    offset = dataStart + compressedSize;
  }

  if (entries.size === 0) {
    throw new Error("Not a valid .xlsx ZIP archive.");
  }

  return entries;
}

function parseSharedStrings(xml: string): string[] {
  const values: string[] = [];
  const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let match: RegExpExecArray | null;
  while ((match = siRegex.exec(xml))) {
    const parts = [...match[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) =>
      decodeXmlEntities(m[1])
    );
    values.push(parts.join(""));
  }
  return values;
}

function parseSheetXml(xml: string, sharedStrings: string[]): string[][] {
  const rows: string[][] = [];
  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rowMatch: RegExpExecArray | null;

  while ((rowMatch = rowRegex.exec(xml))) {
    const rowXml = rowMatch[1];
    const cells: Array<{ col: number; value: string }> = [];
    // Self-closing empty cells must be matched first; otherwise `<c .../>`
    // is wrongly treated as an open tag spanning to a later `</c>`.
    const cellRegex = /<c\b([^>]*?)\/>|<c\b([^>]*)>([\s\S]*?)<\/c>/g;
    let cellMatch: RegExpExecArray | null;

    while ((cellMatch = cellRegex.exec(rowXml))) {
      const selfClosing = cellMatch[1] !== undefined;
      const attrs = selfClosing ? cellMatch[1] : cellMatch[2] ?? "";
      const body = selfClosing ? "" : cellMatch[3] ?? "";
      const refMatch = attrs.match(/\br="([A-Z]+\d+)"/i);
      const typeMatch = attrs.match(/\bt="([^"]+)"/);
      const col = refMatch ? columnIndexFromRef(refMatch[1]) : cells.length;
      const cellType = typeMatch?.[1] ?? "";

      let value = "";
      if (!selfClosing) {
        const inline = body.match(
          /<is>[\s\S]*?<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/
        );
        const shared = body.match(/<v>([\s\S]*?)<\/v>/);

        if (cellType === "inlineStr" && inline) {
          value = decodeXmlEntities(inline[1]);
        } else if (cellType === "s" && shared) {
          const idx = Number(shared[1]);
          value = Number.isFinite(idx) ? sharedStrings[idx] ?? "" : "";
        } else if (shared) {
          value = decodeXmlEntities(shared[1]);
        } else if (inline) {
          value = decodeXmlEntities(inline[1]);
        }
      }

      cells.push({ col, value });
    }

    if (cells.length === 0) {
      rows.push([]);
      continue;
    }

    const width = Math.max(...cells.map((c) => c.col)) + 1;
    const row = Array.from({ length: width }, () => "");
    for (const cell of cells) {
      row[cell.col] = cell.value;
    }
    rows.push(row);
  }

  return rows;
}

export function readWorkbookSheets(buffer: Buffer): SheetMatrix[] {
  const entries = extractZipEntries(buffer);
  const workbookXml = entries.get("xl/workbook.xml")?.toString("utf8");
  const relsXml = entries.get("xl/_rels/workbook.xml.rels")?.toString("utf8");
  if (!workbookXml || !relsXml) {
    throw new Error("Workbook is missing xl/workbook.xml or relationships.");
  }

  const sharedStrings = entries.has("xl/sharedStrings.xml")
    ? parseSharedStrings(entries.get("xl/sharedStrings.xml")!.toString("utf8"))
    : [];

  const relMap = new Map<string, string>();
  for (const match of relsXml.matchAll(
    /<Relationship\b[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"[^>]*\/?>/g
  )) {
    relMap.set(match[1], match[2].replace(/^\//, ""));
  }

  const sheets: SheetMatrix[] = [];
  for (const match of workbookXml.matchAll(
    /<sheet\b[^>]*name="([^"]+)"[^>]*r:id="([^"]+)"[^>]*\/?>/g
  )) {
    const name = decodeXmlEntities(match[1]);
    const relTarget = relMap.get(match[2]);
    if (!relTarget) continue;
    const path = relTarget.startsWith("xl/")
      ? relTarget
      : `xl/${relTarget.replace(/^\.\//, "")}`;
    const sheetXml = entries.get(path)?.toString("utf8");
    if (!sheetXml) continue;
    sheets.push({
      name,
      rows: parseSheetXml(sheetXml, sharedStrings),
    });
  }

  if (sheets.length === 0) {
    throw new Error("No worksheets found in workbook.");
  }

  return sheets;
}

export function sheetToObjects(rows: string[][]): Array<Record<string, string>> {
  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      if (!header) return;
      obj[header] = row[idx] ?? "";
    });
    return obj;
  });
}
