import {
  collectUniqueUniprotIdsFromRecord,
  collectUniqueUniprotIdsFromSwissTarget,
} from "./string-db";
import type { IngredientSwissTargetResult } from "./swisstargetprediction";

export {
  collectUniqueUniprotIdsFromRecord,
  collectUniqueUniprotIdsFromSwissTarget,
};

/** Pin Open Targets Platform 26.12 (mapIds + associatedDiseases). */
export const OPENTARGETS_GRAPHQL =
  "https://api.2612.platform.opentargets.org/graphql";

const UNIPROT_ACCESSIONS =
  "https://rest.uniprot.org/uniprotkb/accessions";
const TTD_UNIPROT_URL =
  "https://ttd.idrblab.cn/files/download/P2-01-TTD_uniprot_all.txt";
const TTD_DISEASE_URL =
  "https://ttd.idrblab.cn/files/download/P1-06-Target_disease.txt";

/** Page size for associatedDiseases (OT allows large pages; 100 matches docs examples). */
export const OT_DISEASE_PAGE_SIZE = 100;
/** Safety cap: max pages fetched per target (100 × 10 = 1000 diseases). */
export const OT_DISEASE_MAX_PAGES = 10;
export const OT_MAP_CHUNK = 20;
export const UNIPROT_ACCESSION_BATCH = 50;

/** UniProtKB accession (optional isoform suffix stripped for lookup). */
const UNIPROT_ACCESSION_RE =
  /^[OPQ][0-9][A-Z0-9]{3}[0-9](?:-\d+)?$|^[A-NR-Z][0-9](?:[A-Z][A-Z0-9]{2}[0-9]){1,2}(?:-\d+)?$/i;

export interface OpenTargetsDiseaseHit {
  id: string;
  name: string;
  score: number;
}

export interface OpenTargetsProteinInfo {
  ensemblId: string | null;
  approvedSymbol: string | null;
  approvedName: string | null;
  diseaseCount: number;
  diseases: OpenTargetsDiseaseHit[];
}

export interface TtdDiseaseHit {
  name: string;
  clinicalStatus: string | null;
  icd11: string | null;
}

export interface TtdProteinInfo {
  targetId: string;
  targetName: string | null;
  targetType: string | null;
  diseases: TtdDiseaseHit[];
}

/**
 * One Open Targets target mapping for a UniProt query term.
 * A UniProt ID may resolve to multiple Target hits — keep all of them.
 */
export interface DiseaseTargetHit {
  uniprotId: string;
  uniprotEntryName: string | null;
  openTargets: OpenTargetsProteinInfo | null;
  /** Extra OT target hits beyond the primary (same UniProt → multiple Ensembl). */
  openTargetsAlternates?: OpenTargetsProteinInfo[];
  ttd: TtdProteinInfo[];
  error?: string;
}

export interface IngredientDiseaseTargetResult {
  targets: DiseaseTargetHit[];
  completedAt: string;
}

interface UniprotAccessionRow {
  primaryAccession?: string;
  uniProtkbId?: string;
}

interface TtdTargetRecord {
  targetId: string;
  targetName: string | null;
  targetType: string | null;
  entryNames: string[];
  geneNames: string[];
}

interface TtdCache {
  byEntryName: Map<string, TtdTargetRecord[]>;
  byGeneName: Map<string, TtdTargetRecord[]>;
  diseasesByTargetId: Map<string, TtdDiseaseHit[]>;
}

let ttdCachePromise: Promise<TtdCache> | null = null;

export function normalizeUniprotAccession(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned) return null;
  // STP sometimes returns entry names (TP53_HUMAN) — keep for OT mapIds, but
  // UniProt accessions API only accepts accessions.
  if (UNIPROT_ACCESSION_RE.test(cleaned)) {
    return cleaned.replace(/-\d+$/, "");
  }
  // Allow entry-name style for OT mapIds (e.g. P53_HUMAN) but not for UniProt REST.
  if (/^[A-Z0-9]+_[A-Z0-9]+$/i.test(cleaned)) return cleaned;
  // Drop junk / multi-value cells.
  if (/[\s;,/]/.test(cleaned)) {
    const first = cleaned.split(/[\s;,/]+/)[0];
    return normalizeUniprotAccession(first);
  }
  return cleaned.length >= 3 ? cleaned : null;
}

function isStrictAccession(id: string): boolean {
  return UNIPROT_ACCESSION_RE.test(id);
}

function parseIndicati(raw: string): TtdDiseaseHit {
  const parts = raw
    .split("\t")
    .map((p) => p.trim())
    .filter(Boolean);
  let clinicalStatus: string | null = null;
  let name = raw.trim();
  let icd11: string | null = null;

  if (parts.length >= 2) {
    clinicalStatus = parts[0] || null;
    name = parts[1] || name;
  }
  const icdMatch = raw.match(/\[ICD-11:\s*([^\]]+)\]/i);
  if (icdMatch) icd11 = icdMatch[1].trim();
  name = name.replace(/\s*\[ICD-11:[^\]]*\]\s*/i, "").trim();

  return { name, clinicalStatus, icd11 };
}

function indexTtdRecord(
  map: Map<string, TtdTargetRecord[]>,
  key: string,
  rec: TtdTargetRecord
) {
  const k = key.trim().toUpperCase();
  if (!k) return;
  const list = map.get(k) ?? [];
  if (!list.some((item) => item.targetId === rec.targetId)) list.push(rec);
  map.set(k, list);
}

function parseTtdUniprotFile(text: string): {
  byEntryName: Map<string, TtdTargetRecord[]>;
  byGeneName: Map<string, TtdTargetRecord[]>;
} {
  const byId = new Map<string, TtdTargetRecord>();
  let currentId: string | null = null;

  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith("-") || /^Abbreviation/i.test(line)) continue;
    const cols = line.split("\t");
    if (cols.length < 2) continue;

    const field = cols[0]?.trim();
    const value = cols.slice(1).join("\t").trim();

    if (field === "TARGETID" && value) {
      currentId = value;
      if (!byId.has(currentId)) {
        byId.set(currentId, {
          targetId: currentId,
          targetName: null,
          targetType: null,
          entryNames: [],
          geneNames: [],
        });
      }
      continue;
    }

    if (!currentId) continue;
    const rec = byId.get(currentId);
    if (!rec) continue;

    if (field === "UNIPROID") {
      const names = value
        .split(/[;]/)
        .map((n) => n.trim().toUpperCase())
        .filter((n) => n && n !== "NOUNIPROTAC");
      for (const name of names) {
        if (!rec.entryNames.includes(name)) rec.entryNames.push(name);
      }
    } else if (field === "TARGNAME") {
      rec.targetName = value || null;
      const geneInParens = value.match(/\(([A-Z0-9-]+)\)\s*$/i);
      if (geneInParens) {
        const g = geneInParens[1].toUpperCase();
        if (!rec.geneNames.includes(g)) rec.geneNames.push(g);
      }
    } else if (field === "TARGTYPE") {
      rec.targetType = value || null;
    } else if (field === "GENENAME") {
      const genes = value
        .split(/[;,/]/)
        .map((g) => g.trim().toUpperCase())
        .filter(Boolean);
      for (const g of genes) {
        if (!rec.geneNames.includes(g)) rec.geneNames.push(g);
      }
    }
  }

  const byEntryName = new Map<string, TtdTargetRecord[]>();
  const byGeneName = new Map<string, TtdTargetRecord[]>();
  for (const rec of byId.values()) {
    for (const entry of rec.entryNames) indexTtdRecord(byEntryName, entry, rec);
    for (const gene of rec.geneNames) indexTtdRecord(byGeneName, gene, rec);
  }
  return { byEntryName, byGeneName };
}

function parseTtdDiseaseFile(text: string): Map<string, TtdDiseaseHit[]> {
  const diseasesByTargetId = new Map<string, TtdDiseaseHit[]>();

  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith("-") || /^Abbreviation/i.test(line)) continue;
    const cols = line.split("\t");
    if (cols.length < 3) continue;
    const targetId = cols[0]?.trim();
    const field = cols[1]?.trim();
    if (!targetId || field !== "INDICATI") continue;
    const hit = parseIndicati(cols.slice(2).join("\t"));
    if (!hit.name) continue;
    const list = diseasesByTargetId.get(targetId) ?? [];
    list.push(hit);
    diseasesByTargetId.set(targetId, list);
  }

  return diseasesByTargetId;
}

async function loadTtdCache(): Promise<TtdCache> {
  if (!ttdCachePromise) {
    ttdCachePromise = (async () => {
      const [uniprotRes, diseaseRes] = await Promise.all([
        fetch(TTD_UNIPROT_URL),
        fetch(TTD_DISEASE_URL),
      ]);
      if (!uniprotRes.ok) {
        throw new Error(`TTD UniProt download HTTP ${uniprotRes.status}`);
      }
      if (!diseaseRes.ok) {
        throw new Error(`TTD disease download HTTP ${diseaseRes.status}`);
      }
      const [uniprotText, diseaseText] = await Promise.all([
        uniprotRes.text(),
        diseaseRes.text(),
      ]);
      const { byEntryName, byGeneName } = parseTtdUniprotFile(uniprotText);
      return {
        byEntryName,
        byGeneName,
        diseasesByTargetId: parseTtdDiseaseFile(diseaseText),
      };
    })().catch((error) => {
      ttdCachePromise = null;
      throw error;
    });
  }
  return ttdCachePromise;
}

/** Soft UniProt accession → entry name for TTD only. Never fails the whole job. */
async function mapAccessionsToEntryNamesSoft(
  accessions: string[]
): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const strict = accessions.filter(isStrictAccession);
  for (let i = 0; i < strict.length; i += UNIPROT_ACCESSION_BATCH) {
    const batch = strict.slice(i, i + UNIPROT_ACCESSION_BATCH);
    try {
      const url = `${UNIPROT_ACCESSIONS}?accessions=${encodeURIComponent(
        batch.join(",")
      )}&fields=accession,id`;
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) continue;
      const data = (await response.json()) as {
        results?: UniprotAccessionRow[];
      };
      for (const row of data.results ?? []) {
        const acc = (row.primaryAccession || "").trim().toUpperCase();
        const entry = (row.uniProtkbId || "").trim().toUpperCase();
        if (acc && entry) out.set(acc, entry);
      }
    } catch {
      // ignore — TTD enrichment is optional
    }
  }
  return out;
}

const OT_MAP_QUERY = `
query MapUniprotTargets($terms: [String!]!, $pageSize: Int!) {
  mapIds(queryTerms: $terms) {
    mappings {
      term
      hits {
        id
        name
        object {
          ... on Target {
            id
            approvedSymbol
            approvedName
            associatedDiseases(page: { index: 0, size: $pageSize }) {
              count
              rows {
                score
                disease {
                  id
                  name
                }
              }
            }
          }
        }
      }
    }
  }
}
`;

const OT_DISEASES_QUERY = `
query TargetDiseases($ensemblId: String!, $index: Int!, $size: Int!) {
  target(ensemblId: $ensemblId) {
    associatedDiseases(page: { index: $index, size: $size }) {
      count
      rows {
        score
        disease {
          id
          name
        }
      }
    }
  }
}
`;

interface OtDiseaseRow {
  score?: number;
  disease?: { id?: string; name?: string };
}

interface OtMapHit {
  id?: string;
  name?: string;
  object?: {
    id?: string;
    approvedSymbol?: string;
    approvedName?: string;
    associatedDiseases?: {
      count?: number;
      rows?: OtDiseaseRow[];
    };
  };
}

interface OtMapping {
  term?: string;
  hits?: OtMapHit[];
}

function mapDiseaseRows(rows: OtDiseaseRow[] | undefined): OpenTargetsDiseaseHit[] {
  return (rows ?? [])
    .map((row) => ({
      id: row.disease?.id || "",
      name: row.disease?.name || "",
      score: typeof row.score === "number" ? row.score : 0,
    }))
    .filter((d) => d.id || d.name);
}

/** Fetch remaining associatedDiseases pages when count > first page. */
async function fetchRemainingDiseasePages(
  ensemblId: string,
  already: OpenTargetsDiseaseHit[],
  totalCount: number
): Promise<OpenTargetsDiseaseHit[]> {
  const diseases = [...already];
  for (let page = 1; page < OT_DISEASE_MAX_PAGES; page++) {
    if (diseases.length >= totalCount) break;
    const response = await fetch(OPENTARGETS_GRAPHQL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: OT_DISEASES_QUERY,
        variables: {
          ensemblId,
          index: page,
          size: OT_DISEASE_PAGE_SIZE,
        },
      }),
    });
    if (!response.ok) break;
    const payload = (await response.json()) as {
      data?: {
        target?: {
          associatedDiseases?: {
            count?: number;
            rows?: OtDiseaseRow[];
          };
        };
      };
    };
    const rows = payload.data?.target?.associatedDiseases?.rows ?? [];
    if (rows.length === 0) break;
    diseases.push(...mapDiseaseRows(rows));
    if (rows.length < OT_DISEASE_PAGE_SIZE) break;
  }
  return diseases;
}

/**
 * UniProt → Ensembl Target via mapIds (+ associatedDiseases).
 * Keeps every Target hit; paginates when disease count exceeds page size.
 */
async function queryOpenTargets(
  uniprotIds: string[]
): Promise<Map<string, OpenTargetsProteinInfo[]>> {
  const out = new Map<string, OpenTargetsProteinInfo[]>();
  if (uniprotIds.length === 0) return out;

  for (let i = 0; i < uniprotIds.length; i += OT_MAP_CHUNK) {
    const terms = uniprotIds.slice(i, i + OT_MAP_CHUNK);
    const response = await fetch(OPENTARGETS_GRAPHQL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: OT_MAP_QUERY,
        variables: { terms, pageSize: OT_DISEASE_PAGE_SIZE },
      }),
    });
    if (!response.ok) {
      throw new Error(`Open Targets mapIds HTTP ${response.status}`);
    }
    const payload = (await response.json()) as {
      data?: { mapIds?: { mappings?: OtMapping[] } };
      errors?: Array<{ message?: string }>;
    };
    if (payload.errors?.length) {
      throw new Error(
        payload.errors.map((e) => e.message || "GraphQL error").join("; ")
      );
    }

    for (const mapping of payload.data?.mapIds?.mappings ?? []) {
      const term = (mapping.term || "").trim().toUpperCase();
      if (!term) continue;
      const infos: OpenTargetsProteinInfo[] = [];

      for (const hit of mapping.hits ?? []) {
        const object = hit.object;
        const ensemblId = object?.id || hit.id || null;
        if (!ensemblId) continue;

        let diseases = mapDiseaseRows(object?.associatedDiseases?.rows);
        const diseaseCount =
          object?.associatedDiseases?.count ?? diseases.length;
        if (diseaseCount > diseases.length) {
          diseases = await fetchRemainingDiseasePages(
            ensemblId,
            diseases,
            diseaseCount
          );
        }

        infos.push({
          ensemblId,
          approvedSymbol: object?.approvedSymbol ?? hit.name ?? null,
          approvedName: object?.approvedName ?? null,
          diseaseCount,
          diseases,
        });
      }

      if (infos.length) out.set(term, infos);
    }
  }

  return out;
}

function lookupTtd(
  entryName: string | null,
  geneSymbol: string | null,
  cache: TtdCache
): TtdProteinInfo[] {
  const seen = new Set<string>();
  const records: TtdTargetRecord[] = [];

  const pushAll = (list: TtdTargetRecord[] | undefined) => {
    for (const rec of list ?? []) {
      if (seen.has(rec.targetId)) continue;
      seen.add(rec.targetId);
      records.push(rec);
    }
  };

  if (entryName) pushAll(cache.byEntryName.get(entryName.toUpperCase()));
  if (geneSymbol) pushAll(cache.byGeneName.get(geneSymbol.toUpperCase()));

  return records.map((rec) => ({
    targetId: rec.targetId,
    targetName: rec.targetName,
    targetType: rec.targetType,
    diseases: cache.diseasesByTargetId.get(rec.targetId) ?? [],
  }));
}

export async function lookupDiseaseTargetsForUniprotIds(
  uniprotIds: string[]
): Promise<DiseaseTargetHit[]> {
  const ids = [
    ...new Set(
      uniprotIds
        .map((id) => normalizeUniprotAccession(id))
        .filter((id): id is string => Boolean(id))
    ),
  ];
  if (ids.length === 0) return [];

  // Open Targets is the primary path. UniProt REST + TTD are soft/optional.
  const [otMap, ttdCache, entryNames] = await Promise.all([
    queryOpenTargets(ids),
    loadTtdCache().catch(() => null),
    mapAccessionsToEntryNamesSoft(ids),
  ]);

  return ids.map((uniprotId) => {
    const key = uniprotId.toUpperCase();
    const otHits = otMap.get(key) ?? [];
    const primary = otHits[0] ?? null;
    const alternates = otHits.slice(1);
    const entryName = entryNames.get(key) ?? null;
    const ttd =
      ttdCache != null
        ? lookupTtd(entryName, primary?.approvedSymbol ?? null, ttdCache)
        : [];
    const error =
      !primary && ttd.length === 0
        ? "No Open Targets or TTD match"
        : undefined;

    return {
      uniprotId,
      uniprotEntryName: entryName,
      openTargets: primary,
      openTargetsAlternates: alternates.length ? alternates : undefined,
      ttd,
      error,
    };
  });
}

export async function lookupDiseaseTargetsForRecord(record: {
  swissTarget?: IngredientSwissTargetResult;
}): Promise<IngredientDiseaseTargetResult> {
  const uniprotIds = collectUniqueUniprotIdsFromRecord(record);
  if (uniprotIds.length === 0) {
    throw new Error(
      "No UniProt IDs found. Run SwissTargetPrediction (STP) first."
    );
  }

  const targets = await lookupDiseaseTargetsForUniprotIds(uniprotIds);
  return {
    targets,
    completedAt: new Date().toISOString(),
  };
}
