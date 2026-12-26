import { collectAdmetMoleculesFromRecord } from "./admetlab";

const BASE_URL = "https://www.swisstargetprediction.ch";
/** STP rejects bare Node/undici clients; send a normal browser UA. */
const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

export const STP_ORGANISM = "Homo_sapiens" as const;
export const STP_PREDICT_GAP_MS = 2_000;
/** Keep only STP hits at or above this probability (0–1). */
export const STP_MIN_PROBABILITY = 0.75;

export interface SwissTargetHit {
  proteinName: string;
  geneName: string;
  uniprotId: string;
  chemblId: string | null;
  targetClass: string | null;
  probability: number;
  knownActives: string | null;
  predictionSource: string;
  evidenceType: string | null;
}

export function passesStpProbability(
  probability: number,
  min = STP_MIN_PROBABILITY
): boolean {
  return Number.isFinite(probability) && probability >= min;
}

export function filterSwissTargetHits(
  hits: SwissTargetHit[],
  min = STP_MIN_PROBABILITY
): SwissTargetHit[] {
  return hits.filter((hit) => passesStpProbability(hit.probability, min));
}

export interface SwissTargetMoleculeResult {
  role: "parent" | "metabolite";
  smiles: string;
  label: string;
  /** BioTransformer mode when role is metabolite */
  source?: string;
  parentCompoundId: string;
  metaboliteId: string | null;
  jobId?: string;
  targets: SwissTargetHit[];
  error?: string;
  completedAt: string;
}

export interface IngredientSwissTargetResult {
  organism: typeof STP_ORGANISM;
  molecules: SwissTargetMoleculeResult[];
  completedAt: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function stripTags(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeProbability(raw: number): number | null {
  if (!Number.isFinite(raw)) return null;
  // STP sometimes encodes 0–1, sometimes 0–100 (bar width %).
  if (raw > 1 && raw <= 100) return raw / 100;
  if (raw < 0) return null;
  return raw;
}

function extractProbability(cellHtml: string): number | null {
  const hidden = cellHtml.match(
    /<span[^>]*font-size\s*:\s*1px[^>]*>([\s\S]*?)<\/span>/i
  );
  if (hidden) {
    const n = normalizeProbability(Number(stripTags(hidden[1])));
    if (n !== null) return n;
  }

  const widthMatch = cellHtml.match(
    /(?:width|aria-valuenow)\s*[:=]\s*["']?(\d+(?:\.\d+)?)\s*%?/i
  );
  if (widthMatch) {
    const n = normalizeProbability(Number(widthMatch[1]));
    if (n !== null) return n;
  }

  const text = stripTags(cellHtml);
  const decimal = text.match(/\b0?\.\d+\b/);
  if (decimal) {
    const n = normalizeProbability(Number(decimal[0]));
    if (n !== null) return n;
  }
  const percent = text.match(/(\d+(?:\.\d+)?)\s*%/);
  if (percent) {
    const n = normalizeProbability(Number(percent[1]));
    if (n !== null) return n;
  }

  return normalizeProbability(Number(text));
}

function extractLinkText(cellHtml: string): string {
  const link = cellHtml.match(/<a[^>]*>([\s\S]*?)<\/a>/i);
  if (link) return stripTags(link[1]);
  return stripTags(cellHtml);
}

export function parseSwissTargetResultHtml(html: string): SwissTargetHit[] {
  const tableMatch = html.match(
    /<table[^>]*id=["']resultTable["'][\s\S]*?<\/table>/i
  );
  if (!tableMatch) {
    throw new Error("SwissTargetPrediction result table not found.");
  }

  const rows = [...tableMatch[0].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
  const hits: SwissTargetHit[] = [];

  for (const rowMatch of rows.slice(1)) {
    const cells = [...rowMatch[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(
      (m) => m[1]
    );
    if (cells.length < 6) continue;

    const probability = extractProbability(cells[5]);
    if (probability === null) continue;
    if (!passesStpProbability(probability)) continue;

    const proteinName = stripTags(cells[0]);
    const geneName = extractLinkText(cells[1]);
    const uniprotId = extractLinkText(cells[2]);
    const chemblId = extractLinkText(cells[3]) || null;
    const targetClass = stripTags(cells[4]) || null;
    const knownActives = stripTags(cells[6] ?? "") || null;

    if (!proteinName && !uniprotId) continue;

    hits.push({
      proteinName,
      geneName,
      uniprotId,
      chemblId,
      targetClass,
      probability,
      knownActives,
      predictionSource: "SwissTargetPrediction",
      evidenceType: knownActives
        ? `Known actives ${knownActives}`
        : targetClass,
    });
  }

  return hits;
}

function extractJobId(html: string): string | null {
  const patterns = [
    /location\.replace\(\s*["'][^"']*result\.php\?job=(\d+)/i,
    /result\.php\?job=(\d+)/i,
    /[?&]job=(\d+)/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

function stpHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    "User-Agent": BROWSER_UA,
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    ...extra,
  };
}

export async function predictSwissTargetsForSmiles(
  smiles: string,
  options?: {
    organism?: typeof STP_ORGANISM;
    timeoutMs?: number;
  }
): Promise<{
  smiles: string;
  jobId: string;
  targets: SwissTargetHit[];
}> {
  const trimmed = smiles.trim();
  if (!trimmed) {
    throw new Error("Missing SMILES for SwissTargetPrediction.");
  }

  const organism = options?.organism ?? STP_ORGANISM;
  // Predict page streams until the job finishes (often 30–90s).
  const timeoutMs = options?.timeoutMs ?? 180_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Warm up like a browser; STP sometimes rejects cold POSTs.
    await fetch(`${BASE_URL}/`, {
      method: "GET",
      headers: stpHeaders(),
      cache: "no-store",
      signal: controller.signal,
    });

    const body = new URLSearchParams({
      organism,
      smiles: trimmed,
      ioi: "2",
    });

    const predictResponse = await fetch(`${BASE_URL}/predict.php`, {
      method: "POST",
      headers: stpHeaders({
        "Content-Type": "application/x-www-form-urlencoded",
        Origin: BASE_URL,
        Referer: `${BASE_URL}/`,
      }),
      body,
      cache: "no-store",
      redirect: "follow",
      signal: controller.signal,
    });

    const predictHtml = await predictResponse.text();
    if (!predictResponse.ok) {
      throw new Error(
        `SwissTargetPrediction predict HTTP ${predictResponse.status}`
      );
    }

    if (/will not submitted/i.test(predictHtml)) {
      throw new Error(
        "SwissTargetPrediction rejected the submission (blocked client or rate limit). Retry in a minute."
      );
    }

    if (/error_page\.php\?error=/i.test(predictHtml)) {
      const err = predictHtml.match(/error_page\.php\?error=(\d+)/i)?.[1];
      throw new Error(
        `SwissTargetPrediction rejected the molecule (error=${err ?? "unknown"}).`
      );
    }

    const jobId = extractJobId(predictHtml);
    if (!jobId) {
      throw new Error(
        "SwissTargetPrediction did not return a job id (still running or invalid response)."
      );
    }

    const resultResponse = await fetch(
      `${BASE_URL}/result.php?job=${encodeURIComponent(jobId)}&organism=${encodeURIComponent(organism)}`,
      {
        method: "GET",
        headers: stpHeaders({
          Referer: `${BASE_URL}/predict.php`,
        }),
        cache: "no-store",
        signal: controller.signal,
      }
    );
    const resultHtml = await resultResponse.text();
    if (!resultResponse.ok) {
      throw new Error(
        `SwissTargetPrediction result HTTP ${resultResponse.status}`
      );
    }

    const targets = parseSwissTargetResultHtml(resultHtml);
    return { smiles: trimmed, jobId, targets };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("SwissTargetPrediction timed out.");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function predictSwissTargetsForRecord(record: {
  tcmsp: {
    molId?: string | null;
    moleculeId?: string | null;
    moleculeName?: string | null;
    smiles?: string | null;
  };
  pubchem: {
    smiles?: string | null;
    connectivitySmiles?: string | null;
    cid?: number | null;
  };
  metabolism?: {
    metabolites?: Array<{
      metaboliteSmiles?: string | null;
      metaboliteName?: string | null;
      source?: string | null;
    }>;
  };
  swissTarget?: IngredientSwissTargetResult;
}): Promise<IngredientSwissTargetResult> {
  const parentCompoundId =
    record.tcmsp.molId ||
    record.tcmsp.moleculeId ||
    (record.pubchem.cid ? `CID${record.pubchem.cid}` : "unknown");

  const molecules = collectAdmetMoleculesFromRecord(record);
  const existingByKey = new Map(
    (record.swissTarget?.molecules ?? []).map((molecule) => [
      `${molecule.role}:${molecule.smiles}`,
      molecule,
    ])
  );

  const results: SwissTargetMoleculeResult[] = [];
  const completedAt = new Date().toISOString();
  let ran = 0;

  for (const molecule of molecules) {
    const key = `${molecule.role}:${molecule.smiles}`;
    const existing = existingByKey.get(key);
    if (existing && !existing.error) {
      // Re-apply probability floor so older cached STP rows shrink without re-scrape.
      results.push({
        ...existing,
        targets: filterSwissTargetHits(existing.targets),
      });
      continue;
    }

    if (ran > 0) {
      await sleep(STP_PREDICT_GAP_MS);
    }

    try {
      const predicted = await predictSwissTargetsForSmiles(molecule.smiles);
      results.push({
        role: molecule.role,
        smiles: predicted.smiles,
        label: molecule.label,
        source: molecule.source,
        parentCompoundId: String(parentCompoundId),
        metaboliteId:
          molecule.role === "metabolite"
            ? molecule.label || predicted.smiles
            : null,
        jobId: predicted.jobId,
        targets: filterSwissTargetHits(predicted.targets),
        completedAt,
      });
    } catch (error) {
      results.push({
        role: molecule.role,
        smiles: molecule.smiles,
        label: molecule.label,
        source: molecule.source,
        parentCompoundId: String(parentCompoundId),
        metaboliteId:
          molecule.role === "metabolite"
            ? molecule.label || molecule.smiles
            : null,
        targets: [],
        error: error instanceof Error ? error.message : String(error),
        completedAt,
      });
    }
    ran += 1;
  }

  return {
    organism: STP_ORGANISM,
    molecules: results,
    completedAt,
  };
}

export function collectSwissTargetMoleculesFromRecord(
  record: Parameters<typeof collectAdmetMoleculesFromRecord>[0]
) {
  return collectAdmetMoleculesFromRecord(record);
}
