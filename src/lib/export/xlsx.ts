import zlib from "node:zlib";
import {
  FILTER_DL_MIN,
  FILTER_OB_MIN,
  describeFilter,
  passesFilter,
} from "../integrations/adme";
import {
  ADMET_SELECTED_FIELDS,
  formatAdmetDecision,
  formatAdmetValue,
} from "../integrations/admetlab";
import { joinMetaboliteField } from "../integrations/biotransformer";
import {
  formatPharmacologyCompoundLine,
  formatPharmacologyHypothesisLine,
  formatPharmacologyMetricsLine,
  formatPharmacologyPathwayLine,
  formatPharmacologyTargetLine,
  resolvePharmacologyFromEvidence,
} from "../integrations/pharmacology";
import type { EnrichedHerbIngredient } from "../integrations/pubchem";
import {
  passesStpProbability,
  STP_MIN_PROBABILITY,
} from "../integrations/swisstargetprediction";
import type { TcmspHerb } from "../integrations/tcmsp-new";

export type CellValue = string | number | boolean | null | undefined;

export interface WorksheetSpec {
  name: string;
  headers: string[];
  rows: CellValue[][];
}

/** Excel cell text hard limit. */
const EXCEL_MAX_CELL_CHARS = 32_767;
/** Split worksheets before XML/Buffer size blows up. */
const MAX_ROWS_PER_SHEET = 40_000;
/** Open Targets can return up to ~1000 diseases/target — export only top scores. */
const MAX_DISEASES_PER_UNIPROT_EXPORT = 40;
/** Soft cap for joined list cells (genes, names, notes). */
const MAX_JOINED_CELL_CHARS = 8_000;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(value: string): string {
  // Strip XML 1.0 illegal control characters while keeping \t, \n, \r
  const sanitized = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  return sanitized
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function columnLetter(colIndexZeroBased: number): string {
  let n = colIndexZeroBased + 1;
  let result = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function sanitizeSheetName(name: string): string {
  const cleaned = name.replace(/[\\/*?:\[\]]/g, " ").trim();
  return (cleaned || "Sheet").slice(0, 31);
}

function truncateCellText(value: string, max = EXCEL_MAX_CELL_CHARS): string {
  if (value.length <= max) return value;
  const marker = "…[truncated]";
  return `${value.slice(0, Math.max(0, max - marker.length))}${marker}`;
}

/** Truncate long "; "-joined lists used in export cells. */
function joinCapped(
  values: readonly string[],
  separator = "; ",
  max = MAX_JOINED_CELL_CHARS
): string | null {
  if (values.length === 0) return null;
  let out = "";
  let omitted = 0;
  for (let i = 0; i < values.length; i++) {
    const piece = values[i];
    if (!piece) continue;
    const next = out ? `${out}${separator}${piece}` : piece;
    if (next.length > max) {
      omitted = values.length - i;
      break;
    }
    out = next;
  }
  if (!out) return null;
  if (omitted > 0) {
    const suffix = `${separator}+${omitted} more`;
    if (out.length + suffix.length <= max) return `${out}${suffix}`;
    return truncateCellText(`${out}${suffix}`, max);
  }
  return out;
}

function uniqueSheetNames(sheets: WorksheetSpec[]): WorksheetSpec[] {
  const used = new Set<string>();
  return sheets.map((sheet) => {
    let base = sanitizeSheetName(sheet.name);
    let name = base;
    let n = 2;
    while (used.has(name)) {
      const suffix = ` ${n}`;
      name = `${base.slice(0, Math.max(1, 31 - suffix.length))}${suffix}`;
      n += 1;
    }
    used.add(name);
    return { ...sheet, name };
  });
}

/** Split very large sheets so one worksheet XML stays within safe size. */
function splitOversizedSheets(sheets: WorksheetSpec[]): WorksheetSpec[] {
  const out: WorksheetSpec[] = [];
  for (const sheet of sheets) {
    if (sheet.rows.length <= MAX_ROWS_PER_SHEET) {
      out.push(sheet);
      continue;
    }
    const totalParts = Math.ceil(sheet.rows.length / MAX_ROWS_PER_SHEET);
    for (let part = 0; part < totalParts; part++) {
      const start = part * MAX_ROWS_PER_SHEET;
      const chunk = sheet.rows.slice(start, start + MAX_ROWS_PER_SHEET);
      out.push({
        name:
          totalParts === 1
            ? sheet.name
            : `${sheet.name} (${part + 1}/${totalParts})`,
        headers: sheet.headers,
        rows: chunk,
      });
    }
  }
  return uniqueSheetNames(out);
}

function cellToXml(
  cell: CellValue,
  ref: string,
  styleAttr: string,
  allowWrap: boolean
): string {
  if (cell === null || cell === undefined || cell === "") {
    return `<c r="${ref}"${styleAttr}/>`;
  }
  if (typeof cell === "number" && Number.isFinite(cell)) {
    return `<c r="${ref}"${styleAttr}><v>${cell}</v></c>`;
  }
  if (typeof cell === "boolean") {
    return `<c r="${ref}" t="b"${styleAttr}><v>${cell ? 1 : 0}</v></c>`;
  }
  const text = truncateCellText(String(cell));
  const wrapAttr =
    allowWrap && text.includes("\n") ? ' s="2"' : styleAttr;
  return `<c r="${ref}" t="inlineStr"${wrapAttr}><is><t xml:space="preserve">${escapeXml(
    text
  )}</t></is></c>`;
}

/**
 * Build worksheet XML as Buffer chunks — avoids RangeError: Invalid string length
 * when a sheet has hundreds of thousands of cells.
 */
function buildWorksheetXmlBuffer(sheet: WorksheetSpec): Buffer {
  const colWidths = sheet.headers.map((h) =>
    Math.max(12, Math.min(48, h.length + 4))
  );

  // Sample widths from a subset of rows (full scan is expensive and unnecessary).
  const sampleStep = Math.max(1, Math.floor(sheet.rows.length / 2_000));
  for (let i = 0; i < sheet.rows.length; i += sampleStep) {
    const row = sheet.rows[i];
    row.forEach((cell, idx) => {
      if (idx >= colWidths.length) return;
      const len = cell === null || cell === undefined ? 0 : String(cell).length;
      if (len + 3 > colWidths[idx]) {
        colWidths[idx] = Math.min(54, len + 3);
      }
    });
  }

  const parts: Buffer[] = [];
  const push = (xml: string) => {
    parts.push(Buffer.from(xml, "utf8"));
  };

  push(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <cols>`);
  push(
    colWidths
      .map(
        (width, idx) =>
          `<col min="${idx + 1}" max="${idx + 1}" width="${width}" customWidth="1"/>`
      )
      .join("")
  );
  push(`</cols>
  <sheetData>`);

  const writeRow = (row: CellValue[], excelRow: number, isHeader: boolean) => {
    const styleAttr = isHeader ? ' s="1"' : "";
    const cellsXml = row
      .map((cell, colIdx) =>
        cellToXml(
          cell,
          `${columnLetter(colIdx)}${excelRow}`,
          styleAttr,
          !isHeader
        )
      )
      .join("");
    push(`<row r="${excelRow}">${cellsXml}</row>`);
  };

  writeRow(sheet.headers, 1, true);
  for (let i = 0; i < sheet.rows.length; i++) {
    writeRow(sheet.rows[i], i + 2, false);
  }

  push(`</sheetData>
</worksheet>`);

  return Buffer.concat(parts);
}

interface ZipEntry {
  name: string;
  data: Buffer;
}

function createZipBuffer(entries: ZipEntry[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const uncompressed = entry.data;
    const compressed = zlib.deflateRawSync(uncompressed);
    const crc = crc32(uncompressed);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // local file header signature
    localHeader.writeUInt16LE(20, 4); // version needed to extract
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(8, 8); // compression method: deflate
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0x5421, 12); // mod date
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(uncompressed.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra field length

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // central dir signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(8, 10); // deflate
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5421, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(uncompressed.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // EOCD signature
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

export function buildXlsxWorkbook(sheets: WorksheetSpec[]): Buffer {
  const normalizedSheets = splitOversizedSheets(
    sheets.map((s) => ({
      ...s,
      name: sanitizeSheetName(s.name),
    }))
  );

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${normalizedSheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join("\n  ")}
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${normalizedSheets
      .map(
        (s, i) =>
          `<sheet name="${escapeXml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
      )
      .join("\n    ")}
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${normalizedSheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join("\n  ")}
  <Relationship Id="rId${normalizedSheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F4C81"/></patternFill></fill>
  </fills>
  <borders count="1">
    <border><left/><right/><top/><bottom/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1">
      <alignment wrapText="1" vertical="top"/>
    </xf>
  </cellXfs>
</styleSheet>`;

  const entries: ZipEntry[] = [
    { name: "[Content_Types].xml", data: Buffer.from(contentTypesXml, "utf8") },
    { name: "_rels/.rels", data: Buffer.from(rootRelsXml, "utf8") },
    { name: "xl/workbook.xml", data: Buffer.from(workbookXml, "utf8") },
    {
      name: "xl/_rels/workbook.xml.rels",
      data: Buffer.from(workbookRelsXml, "utf8"),
    },
    { name: "xl/styles.xml", data: Buffer.from(stylesXml, "utf8") },
    ...normalizedSheets.map((s, i) => ({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      data: buildWorksheetXmlBuffer(s),
    })),
  ];

  return createZipBuffer(entries);
}

export function buildHerbExportWorkbook(params: {
  baseUrl: string;
  searchQuery: string;
  herb: TcmspHerb;
  records: EnrichedHerbIngredient[];
}): Buffer {
  const { baseUrl, searchQuery, herb, records } = params;

  const ingredientHeaders = [
    "Herb ID",
    "Herb Name",
    "Herb Chinese Name",
    "Herb Latin Name",
    "Molecule ID",
    "MOL_ID",
    "Molecule Name",
    "Synonyms",
    "OB (%)",
    "DL",
    "FILTER Pass",
    "MW",
    "AlogP",
    "Hdon",
    "Hacc",
    "Caco-2",
    "BBB",
    "FASA-",
    "TPSA",
    "RBN",
    "HL",
    "CAS",
    "TCMSP Formula",
    "TCMSP InChIKey",
    "TCMSP SMILES",
    "TCMSP PubChem CID",
    "PubChem CID",
    "PubChem SMILES",
    "PubChem ConnectivitySMILES",
    "PubChem InChI",
    "PubChem InChIKey",
    "PubChem Formula",
    "PubChem MW",
    "PubChem IUPAC Name",
    "PubChem Query Method",
    "Validation Status",
    "Ambiguous Match",
    "Candidate CIDs",
    "Validation Notes",
    "Parent SMILES Used",
    "CYP450 Metabolite SMILES",
    "CYP450 Metabolite Names",
    "CYP450 Enzymes",
    "CYP450 Transformations",
    "PHASEII Metabolite SMILES",
    "PHASEII Metabolite Names",
    "PHASEII Enzymes",
    "PHASEII Transformations",
    "HGUT Metabolite SMILES",
    "HGUT Metabolite Names",
    "HGUT Enzymes",
    "HGUT Transformations",
    "All Metabolite SMILES",
    "BioTransformer Errors",
    "BioTransformer Completed At",
  ];

  const ingredientRows: CellValue[][] = records.map(
    ({ tcmsp, pubchem, metabolism }) => {
      const metabolites = metabolism?.metabolites ?? [];
      const parentSmiles =
        pubchem.smiles || tcmsp.smiles || pubchem.connectivitySmiles || null;

      return [
        tcmsp.herbId,
        tcmsp.herbName,
        tcmsp.herbCnName,
        tcmsp.latinName,
        tcmsp.moleculeId,
        tcmsp.molId,
        tcmsp.moleculeName,
        tcmsp.synonyms.join(" | "),
        tcmsp.ob,
        tcmsp.dl,
        passesFilter(tcmsp.ob, tcmsp.dl) ? "Yes" : "No",
        tcmsp.mw,
        tcmsp.alogp,
        tcmsp.hdon,
        tcmsp.hacc,
        tcmsp.caco2,
        tcmsp.bbb,
        tcmsp.fasa,
        tcmsp.tpsa,
        tcmsp.rbn,
        tcmsp.halflife,
        tcmsp.cas,
        tcmsp.formula,
        tcmsp.inchikey,
        tcmsp.smiles,
        tcmsp.pubchemCid,
        pubchem.cid,
        pubchem.smiles,
        pubchem.connectivitySmiles,
        pubchem.inchi,
        pubchem.inchikey,
        pubchem.molecularFormula,
        pubchem.molecularWeight,
        pubchem.iupacName,
        pubchem.queryMethod,
        pubchem.validationStatus,
        pubchem.ambiguous ? "Yes" : "No",
        pubchem.candidateCids.join(", "),
        pubchem.validationNotes,
        parentSmiles,
        joinMetaboliteField(metabolites, "CYP450", "metaboliteSmiles"),
        joinMetaboliteField(metabolites, "CYP450", "metaboliteName"),
        joinMetaboliteField(metabolites, "CYP450", "enzyme"),
        joinMetaboliteField(metabolites, "CYP450", "transformationType"),
        joinMetaboliteField(metabolites, "PHASEII", "metaboliteSmiles"),
        joinMetaboliteField(metabolites, "PHASEII", "metaboliteName"),
        joinMetaboliteField(metabolites, "PHASEII", "enzyme"),
        joinMetaboliteField(metabolites, "PHASEII", "transformationType"),
        joinMetaboliteField(metabolites, "HGUT", "metaboliteSmiles"),
        joinMetaboliteField(metabolites, "HGUT", "metaboliteName"),
        joinMetaboliteField(metabolites, "HGUT", "enzyme"),
        joinMetaboliteField(metabolites, "HGUT", "transformationType"),
        joinMetaboliteField(metabolites, "ALL", "metaboliteSmiles"),
        (metabolism?.errors ?? [])
          .map((err) => `${err.mode}: ${err.message}`)
          .join("\n"),
        metabolism?.completedAt ?? null,
      ];
    }
  );

  const matchedCount = records.filter((r) => r.pubchem.matched).length;
  const ambiguousCount = records.filter((r) => r.pubchem.ambiguous).length;
  const notFoundCount = records.filter((r) => !r.pubchem.matched).length;
  const admePassCount = records.filter((r) =>
    passesFilter(r.tcmsp.ob, r.tcmsp.dl)
  ).length;
  const metabolismDoneCount = records.filter((r) => r.metabolism).length;
  const metaboliteTotal = records.reduce(
    (sum, r) => sum + (r.metabolism?.metabolites.length ?? 0),
    0
  );
  const admetDoneCount = records.filter((r) => r.admet).length;
  const admetMoleculeTotal = records.reduce(
    (sum, r) => sum + (r.admet?.molecules.length ?? 0),
    0
  );
  const stpDoneCount = records.filter((r) => r.swissTarget).length;
  const stpHitTotal = records.reduce(
    (sum, r) =>
      sum +
      (r.swissTarget?.molecules.reduce(
        (inner, molecule) =>
          inner +
          molecule.targets.filter((hit) =>
            passesStpProbability(hit.probability)
          ).length,
        0
      ) ?? 0),
    0
  );

  const admetHeaders = [
    "Herb ID",
    "Herb Name",
    "Molecule ID",
    "MOL_ID",
    "Molecule Name",
    "Role",
    "Source",
    "Label",
    "SMILES",
    "Error",
    ...ADMET_SELECTED_FIELDS.flatMap((field) => [
      field.id,
      `${field.id} Decision`,
    ]),
    "CYPinh",
    "CYPsub",
    "ADMET Completed At",
  ];

  const admetRows: CellValue[][] = records.flatMap(
    ({ tcmsp, admet }) => {
      if (!admet?.molecules.length) return [];
      return admet.molecules.map((molecule) => [
        tcmsp.herbId,
        tcmsp.herbName,
        tcmsp.moleculeId,
        tcmsp.molId,
        tcmsp.moleculeName,
        molecule.role,
        molecule.source ?? null,
        molecule.label,
        molecule.smiles,
        molecule.error ?? null,
        ...ADMET_SELECTED_FIELDS.flatMap((field) => {
          const endpoint = molecule.selected[field.id];
          return [
            formatAdmetValue(endpoint?.value ?? null) || null,
            formatAdmetDecision(endpoint?.decision ?? null) || null,
          ];
        }),
        molecule.cypInhibitors
          .map(
            (item) =>
              `${item.name}=${formatAdmetValue(item.value)}(${formatAdmetDecision(item.decision) || "-"})`
          )
          .join("; ") || null,
        molecule.cypSubstrates
          .map(
            (item) =>
              `${item.name}=${formatAdmetValue(item.value)}(${formatAdmetDecision(item.decision) || "-"})`
          )
          .join("; ") || null,
        molecule.completedAt,
      ]);
    }
  );

  const formatStpKnownActives = (raw: string | null | undefined): string | null => {
    if (!raw) return null;
    const cleaned = raw
      .replace(/&nbsp;?/gi, " ")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const ratio = cleaned.match(/\d+\s*\/\s*\d+/);
    return ratio ? ratio[0].replace(/\s*\/\s*/, " / ") : cleaned || null;
  };

  // Detail sheet mirrors STP website columns + compound context.
  const stpHeaders = [
    "Herb ID",
    "Herb Name",
    "Molecule ID",
    "MOL_ID",
    "Molecule Name",
    "Role",
    "Metabolism Source",
    "SMILES",
    "Target",
    "Common name",
    "Uniprot ID",
    "ChEMBL ID",
    "Target Class",
    "Probability",
    "Known actives",
    "STP Job ID",
    "Error",
  ];

  const stpRows: CellValue[][] = records.flatMap(({ tcmsp, swissTarget }) => {
    if (!swissTarget?.molecules.length) return [];
    return swissTarget.molecules.flatMap((molecule) => {
      const base = [
        tcmsp.herbId,
        tcmsp.herbName,
        tcmsp.moleculeId,
        tcmsp.molId,
        tcmsp.moleculeName,
        molecule.role,
        molecule.source ?? null,
        molecule.smiles,
      ] as CellValue[];

      if (molecule.error) {
        return [
          [
            ...base,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            molecule.jobId ?? null,
            molecule.error,
          ],
        ];
      }
      const kept = molecule.targets.filter((hit) =>
        passesStpProbability(hit.probability)
      );
      if (kept.length === 0) {
        return [
          [
            ...base,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            molecule.jobId ?? null,
            `No targets with probability ≥ ${STP_MIN_PROBABILITY}`,
          ],
        ];
      }
      return kept.map((hit) => [
        ...base,
        hit.proteinName,
        hit.geneName,
        hit.uniprotId,
        hit.chemblId,
        hit.targetClass,
        hit.probability,
        formatStpKnownActives(hit.knownActives),
        molecule.jobId ?? null,
        null,
      ]);
    });
  });

  // Unique UniProt across ALL compounds (parents + metabolites).
  type UniqueUniprotAgg = {
    uniprotId: string;
    target: string;
    commonName: string;
    chemblId: string | null;
    targetClass: string | null;
    probabilities: number[];
    knownActives: string[];
    hitCount: number;
    compounds: Set<string>;
    roles: Set<string>;
  };
  const uniqueByUniprot = new Map<string, UniqueUniprotAgg>();

  for (const { tcmsp, swissTarget } of records) {
    if (!swissTarget?.molecules.length) continue;
    for (const molecule of swissTarget.molecules) {
      for (const hit of molecule.targets) {
        if (!passesStpProbability(hit.probability)) continue;
        const uniprotId = (hit.uniprotId || "").trim();
        if (!uniprotId) continue;
        const compoundLabel =
          tcmsp.molId ||
          tcmsp.moleculeName ||
          tcmsp.moleculeId ||
          molecule.label;
        const known = formatStpKnownActives(hit.knownActives);
        const existing = uniqueByUniprot.get(uniprotId);
        if (!existing) {
          uniqueByUniprot.set(uniprotId, {
            uniprotId,
            target: hit.proteinName,
            commonName: hit.geneName,
            chemblId: hit.chemblId,
            targetClass: hit.targetClass,
            probabilities: [hit.probability],
            knownActives: known ? [known] : [],
            hitCount: 1,
            compounds: new Set([compoundLabel]),
            roles: new Set([molecule.role]),
          });
          continue;
        }
        existing.hitCount += 1;
        existing.compounds.add(compoundLabel);
        existing.roles.add(molecule.role);
        existing.probabilities.push(hit.probability);
        if (known) existing.knownActives.push(known);
        if (!existing.target && hit.proteinName) existing.target = hit.proteinName;
        if (!existing.commonName && hit.geneName) existing.commonName = hit.geneName;
        if (!existing.chemblId && hit.chemblId) existing.chemblId = hit.chemblId;
        if (!existing.targetClass && hit.targetClass) {
          existing.targetClass = hit.targetClass;
        }
      }
    }
  }

  const stpUniqueHeaders = [
    "Uniprot ID",
    "Target",
    "Common name",
    "ChEMBL ID",
    "Target Class",
    "Max Probability",
    "Known actives",
    "Hit Count",
    "Compound Count",
    "Compounds",
    "Roles",
  ];

  const stpUniqueRows: CellValue[][] = [...uniqueByUniprot.values()]
    .sort(
      (a, b) =>
        Math.max(...b.probabilities) - Math.max(...a.probabilities) ||
        a.uniprotId.localeCompare(b.uniprotId)
    )
    .map((row) => [
      row.uniprotId,
      row.target,
      row.commonName,
      row.chemblId,
      row.targetClass,
      joinCapped(row.probabilities.map(String)),
      joinCapped(row.knownActives),
      row.hitCount,
      row.compounds.size,
      joinCapped([...row.compounds]),
      joinCapped([...row.roles]),
    ]);

  const stringHeaders = [
    "Herb ID",
    "Herb Name",
    "Molecule ID",
    "MOL_ID",
    "Molecule Name",
    "UniProt ID",
    "preferredName",
    "STRING ID",
    "NCBI Taxon ID",
    "Taxon Name",
    "Annotation",
    "Error",
    "STRING Completed At",
  ];

  const stringRows: CellValue[][] = records.flatMap(
    ({ tcmsp, stringMapping }) => {
      if (!stringMapping?.mappings.length) return [];
      return stringMapping.mappings.map((hit) => [
        tcmsp.herbId,
        tcmsp.herbName,
        tcmsp.moleculeId,
        tcmsp.molId,
        tcmsp.moleculeName,
        hit.uniprotId,
        hit.preferredName,
        hit.stringId,
        hit.ncbiTaxonId,
        hit.taxonName,
        hit.annotation,
        hit.error ?? null,
        stringMapping.completedAt,
      ]);
    }
  );

  // B8.1 normalized: one row per UniProt–disease association (Open Targets + TTD).
  const diseaseHeaders = [
    "Herb ID",
    "Herb Name",
    "Molecule ID",
    "MOL_ID",
    "Molecule Name",
    "UniProt ID",
    "UniProt Entry Name",
    "Ensembl ID",
    "Gene Symbol",
    "Approved Name",
    "Disease ID",
    "Disease Name",
    "Score",
    "Source",
    "TTD Target ID",
    "TTD Target Type",
    "TTD Clinical Status",
    "TTD ICD-11",
    "Export Note",
    "Error",
    "Disease Targets Completed At",
  ];

  const diseaseRows: CellValue[][] = records.flatMap(
    ({ tcmsp, diseaseTargets }) => {
      if (!diseaseTargets?.targets.length) return [];
      const base = [
        tcmsp.herbId,
        tcmsp.herbName,
        tcmsp.moleculeId,
        tcmsp.molId,
        tcmsp.moleculeName,
      ] as CellValue[];

      return diseaseTargets.targets.flatMap((hit) => {
        const otTargets = [
          hit.openTargets,
          ...(hit.openTargetsAlternates ?? []),
        ].filter((v): v is NonNullable<typeof hit.openTargets> => Boolean(v));

        const otRows: CellValue[][] = otTargets.flatMap((ot) => {
          if (ot.diseases.length === 0) {
            return [
              [
                ...base,
                hit.uniprotId,
                hit.uniprotEntryName,
                ot.ensemblId,
                ot.approvedSymbol,
                ot.approvedName,
                null,
                null,
                null,
                "Open Targets",
                null,
                null,
                null,
                null,
                null,
                hit.error ?? null,
                diseaseTargets.completedAt,
              ],
            ];
          }
          const ranked = [...ot.diseases].sort(
            (a, b) => (b.score ?? 0) - (a.score ?? 0)
          );
          const kept = ranked.slice(0, MAX_DISEASES_PER_UNIPROT_EXPORT);
          const omitted = ranked.length - kept.length;
          const note =
            omitted > 0
              ? `Top ${kept.length}/${ranked.length} by score (export cap)`
              : null;
          return kept.map((disease, idx) => [
            ...base,
            hit.uniprotId,
            hit.uniprotEntryName,
            ot.ensemblId,
            ot.approvedSymbol,
            ot.approvedName,
            disease.id,
            disease.name,
            disease.score,
            "Open Targets",
            null,
            null,
            null,
            null,
            idx === 0 ? note : null,
            null,
            diseaseTargets.completedAt,
          ]);
        });

        const ttdRows: CellValue[][] = hit.ttd.flatMap((ttd) => {
          if (ttd.diseases.length === 0) {
            return [
              [
                ...base,
                hit.uniprotId,
                hit.uniprotEntryName,
                hit.openTargets?.ensemblId ?? null,
                hit.openTargets?.approvedSymbol ?? null,
                ttd.targetName,
                null,
                null,
                null,
                "TTD",
                ttd.targetId,
                ttd.targetType,
                null,
                null,
                null,
                null,
                diseaseTargets.completedAt,
              ],
            ];
          }
          const kept = ttd.diseases.slice(0, MAX_DISEASES_PER_UNIPROT_EXPORT);
          const omitted = ttd.diseases.length - kept.length;
          const note =
            omitted > 0
              ? `First ${kept.length}/${ttd.diseases.length} (export cap)`
              : null;
          return kept.map((disease, idx) => [
            ...base,
            hit.uniprotId,
            hit.uniprotEntryName,
            hit.openTargets?.ensemblId ?? null,
            hit.openTargets?.approvedSymbol ?? null,
            ttd.targetName,
            disease.icd11 ? `ICD11:${disease.icd11}` : null,
            disease.name,
            null,
            "TTD",
            ttd.targetId,
            ttd.targetType,
            disease.clinicalStatus,
            disease.icd11,
            idx === 0 ? note : null,
            null,
            diseaseTargets.completedAt,
          ]);
        });

        if (otRows.length === 0 && ttdRows.length === 0) {
          return [
            [
              ...base,
              hit.uniprotId,
              hit.uniprotEntryName,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              hit.error ?? "No Open Targets or TTD match",
              diseaseTargets.completedAt,
            ],
          ];
        }

        return [...otRows, ...ttdRows];
      });
    }
  );

  const stringDoneCount = records.filter((r) => r.stringMapping).length;
  const stringMappedCount = records.reduce(
    (sum, r) =>
      sum +
      (r.stringMapping?.mappings.filter((m) => m.preferredName && !m.error)
        .length ?? 0),
    0
  );
  const diseaseDoneCount = records.filter((r) => r.diseaseTargets).length;
  const diseaseOtCount = records.reduce(
    (sum, r) =>
      sum +
      (r.diseaseTargets?.targets.filter((t) => t.openTargets).length ?? 0),
    0
  );
  const diseaseTtdCount = records.reduce(
    (sum, r) =>
      sum +
      (r.diseaseTargets?.targets.filter((t) => t.ttd.length > 0).length ?? 0),
    0
  );

  const sharedHeaders = [
    "Herb ID",
    "Herb Name",
    "Molecule ID",
    "MOL_ID",
    "Molecule Name",
    "UniProt ID",
    "preferredName",
    "STRING ID",
    "Herb Protein Name",
    "Herb Gene Name",
    "Max STP Probability",
    "Disease Count",
    "Disease Names",
    "Sources",
    "B9.1 Completed At",
  ];
  const sharedRows: CellValue[][] = records.flatMap(
    ({ tcmsp, pathwayAnalysis }) => {
      const shared = pathwayAnalysis?.sharedTargets;
      if (!shared?.proteins.length) return [];
      return shared.proteins.map((p) => [
        tcmsp.herbId,
        tcmsp.herbName,
        tcmsp.moleculeId,
        tcmsp.molId,
        tcmsp.moleculeName,
        p.uniprotId,
        p.preferredName,
        p.stringId,
        p.herbProteinName,
        p.herbGeneName,
        p.maxStpProbability,
        p.diseaseCount,
        joinCapped(p.diseaseNames),
        joinCapped(p.sources),
        shared.completedAt,
      ]);
    }
  );

  const enrichmentHeaders = [
    "Herb ID",
    "Herb Name",
    "Molecule ID",
    "MOL_ID",
    "Molecule Name",
    "Category",
    "Category Label",
    "Term ID",
    "Description",
    "Gene Count",
    "Background Genes",
    "P-value",
    "FDR",
    "Preferred Names",
    "Input Genes",
    "Related UniProt IDs",
    "B10 Completed At",
  ];
  const enrichmentRows: CellValue[][] = records.flatMap(
    ({ tcmsp, pathwayAnalysis }) => {
      const enrichment = pathwayAnalysis?.enrichment;
      if (!enrichment) return [];
      return enrichment.categories.flatMap((cat) =>
        cat.terms.map((term) => [
          tcmsp.herbId,
          tcmsp.herbName,
          tcmsp.moleculeId,
          tcmsp.molId,
          tcmsp.moleculeName,
          cat.category,
          cat.label,
          term.term,
          term.description,
          term.numberOfGenes,
          term.numberOfGenesInBackground,
          term.pValue,
          term.fdr,
          joinCapped(term.preferredNames),
          joinCapped(term.inputGenes),
          joinCapped(term.relatedUniprotIds),
          enrichment.completedAt,
        ])
      );
    }
  );

  const pharmHeaders = [
    "Herb ID",
    "Herb Name",
    "Molecule ID",
    "MOL_ID",
    "Molecule Name",
    "Compound",
    "Predicted target proteins",
    "STRING preferredNames",
    "STRING inputGenes",
    "Pathway / Biological Process",
    "Enrichment term",
    "STRING metrics",
    "Source category",
    "Related diseases",
    "Target UniProt IDs",
    "Term ID",
    "FDR",
    "P-value",
    "Gene count",
    "Background genes",
    "Data sources",
    "B11.1 Completed At",
  ];
  const pharmRows: CellValue[][] = records.flatMap(
    ({ tcmsp, pathwayAnalysis, swissTarget }) => {
      if (!pathwayAnalysis) return [];
      const pharmacology = resolvePharmacologyFromEvidence({
        shared: pathwayAnalysis.sharedTargets,
        enrichment: pathwayAnalysis.enrichment,
        swissTarget,
        moleculeLabel: tcmsp.molId || tcmsp.moleculeName || "compound",
        stored: pathwayAnalysis.pharmacology,
      });
      if (!pharmacology.effects.length) return [];
      return pharmacology.effects.map((effect) => [
        tcmsp.herbId,
        tcmsp.herbName,
        tcmsp.moleculeId,
        tcmsp.molId,
        tcmsp.moleculeName,
        formatPharmacologyCompoundLine(effect, tcmsp.moleculeName),
        formatPharmacologyTargetLine(effect, 50),
        joinCapped(effect.stringPreferredNames ?? []),
        joinCapped(effect.stringInputGenes ?? []),
        formatPharmacologyPathwayLine(effect, 10),
        formatPharmacologyHypothesisLine(effect),
        formatPharmacologyMetricsLine(effect),
        effect.effectGroup,
        joinCapped(effect.relatedDiseases),
        joinCapped(effect.targetUniprotIds),
        effect.termId ?? null,
        typeof effect.fdr === "number" ? effect.fdr : null,
        typeof effect.pValue === "number" ? effect.pValue : null,
        typeof effect.geneCount === "number" ? effect.geneCount : null,
        typeof effect.backgroundGeneCount === "number"
          ? effect.backgroundGeneCount
          : null,
        joinCapped(effect.dataSources),
        pharmacology.completedAt,
      ]);
    }
  );

  const pathwayDoneCount = records.filter((r) => r.pathwayAnalysis).length;
  const sharedProteinTotal = records.reduce(
    (sum, r) => sum + (r.pathwayAnalysis?.sharedTargets.sharedCount ?? 0),
    0
  );
  const pharmEffectTotal = records.reduce((sum, r) => {
    if (!r.pathwayAnalysis) return sum;
    return (
      sum +
      resolvePharmacologyFromEvidence({
        shared: r.pathwayAnalysis.sharedTargets,
        enrichment: r.pathwayAnalysis.enrichment,
        swissTarget: r.swissTarget,
        moleculeLabel:
          r.tcmsp.molId || r.tcmsp.moleculeName || "compound",
        stored: r.pathwayAnalysis.pharmacology,
      }).effects.length
    );
  }, 0);

  const summaryRows: CellValue[][] = [
    ["Platform", "TCMSP 9.0.1 (New Version)"],
    ["TCMSP Base URL", baseUrl],
    ["Search Query", searchQuery],
    ["Matched Herb ID", herb.herbId],
    ["Matched Herb Code", herb.herbCode],
    ["Matched Herb Name", herb.herbName],
    ["Herb Chinese Name", herb.herbCnName],
    ["Herb English Name", herb.herbEnName],
    ["Herb Latin Name", herb.latinName],
    ["Total Ingredients", records.length],
    ["FILTER", describeFilter()],
    ["FILTER OB Min", FILTER_OB_MIN],
    ["FILTER DL Min", FILTER_DL_MIN],
    ["FILTER Passed", admePassCount],
    ["PubChem Matched", matchedCount],
    ["PubChem Ambiguous", ambiguousCount],
    ["PubChem Not Found / Error", notFoundCount],
    ["BioTransformer Completed Parents", metabolismDoneCount],
    ["Total Predicted Metabolites", metaboliteTotal],
    ["ADMETlab Completed Parents", admetDoneCount],
    ["ADMETlab Structures (parent+metabolites)", admetMoleculeTotal],
    ["SwissTargetPrediction Completed Parents", stpDoneCount],
    ["SwissTargetPrediction Min Probability", STP_MIN_PROBABILITY],
    ["SwissTargetPrediction Target Hits", stpHitTotal],
    ["SwissTargetPrediction Unique UniProt", uniqueByUniprot.size],
    ["STRING Mapping Completed Parents", stringDoneCount],
    ["STRING preferredName Mapped", stringMappedCount],
    ["Disease Targets Completed Parents", diseaseDoneCount],
    ["Disease Targets with Open Targets", diseaseOtCount],
    ["Disease Targets with TTD", diseaseTtdCount],
    [
      "Disease Export Cap (top diseases / UniProt)",
      MAX_DISEASES_PER_UNIPROT_EXPORT,
    ],
    ["Disease Export Rows", diseaseRows.length],
    ["STP Export Rows", stpRows.length],
    ["Pathway Analysis Completed Parents", pathwayDoneCount],
    ["B9.1 Shared Proteins (total rows)", sharedProteinTotal],
    ["B11.1 Pharmacology Effects (total rows)", pharmEffectTotal],
    ["Sheet Split Threshold (rows)", MAX_ROWS_PER_SHEET],
    ["Exported At (UTC)", new Date().toISOString()],
  ];

  return buildXlsxWorkbook([
    {
      name: "Ingredients & PubChem",
      headers: ingredientHeaders,
      rows: ingredientRows,
    },
    {
      name: "ADMETlab",
      headers: admetHeaders,
      rows: admetRows,
    },
    {
      name: "SwissTargetPrediction",
      headers: stpHeaders,
      rows: stpRows,
    },
    {
      name: "STP UniProt Unique",
      headers: stpUniqueHeaders,
      rows: stpUniqueRows,
    },
    {
      name: "STRING Mapping (D7.1)",
      headers: stringHeaders,
      rows: stringRows,
    },
    {
      name: "Disease Targets (B8.1)",
      headers: diseaseHeaders,
      rows: diseaseRows,
    },
    {
      name: "Shared Targets (B9.1)",
      headers: sharedHeaders,
      rows: sharedRows,
    },
    {
      name: "STRING Enrichment (B10)",
      headers: enrichmentHeaders,
      rows: enrichmentRows,
    },
    {
      name: "Pharmacology (B11.1)",
      headers: pharmHeaders,
      rows: pharmRows,
    },
    {
      name: "Herb Summary",
      headers: ["Field", "Value"],
      rows: summaryRows,
    },
  ]);
}
