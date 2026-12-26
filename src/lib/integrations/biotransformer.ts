const BASE_URL = "https://biotransformer.ca";

export type BioTransformerMode = "CYP450" | "PHASEII" | "HGUT";

export const DEFAULT_BIO_TRANSFORMER_MODES: BioTransformerMode[] = [
  "CYP450",
  "PHASEII",
  "HGUT",
];

/**
 * Optional gap between mode POSTs. Default 0 — each mode already waits for
 * prediction completion (usually well over 30s), so an extra pause is unnecessary.
 */
export const BIO_TRANSFORMER_POST_GAP_MS = 0;

export interface BioTransformerInput {
  compoundId: string;
  compoundName: string;
  smiles: string;
}

export interface BioTransformerMetabolite {
  parentCompoundId: string;
  parentCompoundName: string;
  parentSmiles: string;
  metaboliteSmiles: string;
  metaboliteName: string | null;
  transformationType: string | null;
  enzyme: string | null;
  source: BioTransformerMode;
  raw: unknown;
}

export interface BioTransformerModeError {
  mode: BioTransformerMode;
  message: string;
}

export interface CompoundMetabolismResult {
  parent: BioTransformerInput;
  metabolites: BioTransformerMetabolite[];
  errors: BioTransformerModeError[];
  completedAt: string;
}

interface BioTransformerSubmitResponse {
  id?: number | string;
  [key: string]: unknown;
}

interface BioTransformerResult {
  id?: number | string;
  status?: string;
  predictions?: unknown[];
  prediction_errors?: unknown[];
  invalid_compounds?: unknown[];
  number_of_unique_metabolites?: number;
  [key: string]: unknown;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function getString(
  obj: Record<string, unknown>,
  keys: string[]
): string | null {
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return null;
}

/**
 * BioTransformer prediction trees can nest deeply.
 * Collect every object that looks like it carries a product SMILES.
 */
function extractMetaboliteObjects(value: unknown): Record<string, unknown>[] {
  const results: Record<string, unknown>[] = [];

  function walk(node: unknown) {
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }

    if (!node || typeof node !== "object") return;

    const obj = node as Record<string, unknown>;
    const smiles = getString(obj, [
      "smiles",
      "SMILES",
      "product_smiles",
      "productSmiles",
      "metabolite_smiles",
      "metaboliteSmiles",
      "canonical_smiles",
      "canonicalSmiles",
    ]);

    if (smiles) {
      results.push(obj);
    }

    for (const [key, child] of Object.entries(obj)) {
      if (
        key !== "smiles" &&
        key !== "SMILES" &&
        typeof child === "object" &&
        child !== null
      ) {
        walk(child);
      }
    }
  }

  walk(value);
  return results;
}

function normalizePredictions(
  input: BioTransformerInput,
  mode: BioTransformerMode,
  response: BioTransformerResult
): BioTransformerMetabolite[] {
  const objects = extractMetaboliteObjects(response.predictions ?? []);
  const unique = new Map<string, BioTransformerMetabolite>();

  for (const obj of objects) {
    const smiles = getString(obj, [
      "smiles",
      "SMILES",
      "product_smiles",
      "productSmiles",
      "metabolite_smiles",
      "metaboliteSmiles",
      "canonical_smiles",
      "canonicalSmiles",
    ]);

    if (!smiles || smiles === input.smiles) continue;

    const metabolite: BioTransformerMetabolite = {
      parentCompoundId: input.compoundId,
      parentCompoundName: input.compoundName,
      parentSmiles: input.smiles,
      metaboliteSmiles: smiles,
      metaboliteName: getString(obj, [
        "name",
        "product_name",
        "productName",
        "metabolite_name",
        "metaboliteName",
        "common_name",
      ]),
      transformationType: getString(obj, [
        "reaction",
        "reaction_type",
        "reactionType",
        "transformation",
        "transformation_type",
      ]),
      enzyme: getString(obj, [
        "enzyme",
        "enzyme_name",
        "enzymeName",
        "enzymes",
      ]),
      source: mode,
      raw: obj,
    };

    unique.set(`${mode}:${smiles}`, metabolite);
  }

  return [...unique.values()];
}

/**
 * BioTransformer responds to POST /queries.json with HTTP 302 Location:
 *   /queries/{id}/status
 * Node/undici fetch follows that redirect by default, turns it into GET /status
 * with Accept: application/json, and BioTransformer then returns 406 Not Acceptable.
 * Capture the query id from the redirect Location instead of following it.
 */
export function extractQueryIdFromRedirect(location: string | null): string | null {
  if (!location) return null;
  const match = location.match(/\/queries\/([^/?#]+)(?:\/status)?/i);
  return match?.[1] ? String(match[1]) : null;
}

async function submitPrediction(
  input: BioTransformerInput,
  mode: BioTransformerMode
): Promise<string> {
  const response = await fetch(`${BASE_URL}/queries.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      task_type: "PREDICTION",
      biotransformer_option: mode,
      number_of_steps: 1,
      query_label: `${input.compoundId}_${mode}`,
      query_input: `${input.compoundId}\t${input.smiles}`,
    }),
    cache: "no-store",
    redirect: "manual",
  });

  const redirectId = extractQueryIdFromRedirect(response.headers.get("location"));
  if (
    (response.status === 301 ||
      response.status === 302 ||
      response.status === 303 ||
      response.status === 307 ||
      response.status === 308) &&
    redirectId
  ) {
    return redirectId;
  }

  const rawText = await response.text();
  let data: BioTransformerSubmitResponse = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText) as BioTransformerSubmitResponse;
    } catch {
      throw new Error(
        `BioTransformer submit returned non-JSON (${response.status}): ${rawText.slice(0, 200)}`
      );
    }
  }

  if (!response.ok) {
    throw new Error(
      `BioTransformer submit failed (${response.status}): ${JSON.stringify(data)}`
    );
  }

  if (data.id === undefined || data.id === null || data.id === "") {
    throw new Error(
      `BioTransformer did not return a query ID: ${JSON.stringify(data)}`
    );
  }

  return String(data.id);
}

async function waitForPrediction(
  queryId: string,
  options?: {
    intervalMs?: number;
    timeoutMs?: number;
  }
): Promise<BioTransformerResult> {
  const intervalMs = options?.intervalMs ?? 5000;
  const timeoutMs = options?.timeoutMs ?? 5 * 60 * 1000;
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    await sleep(intervalMs);

    const response = await fetch(
      `${BASE_URL}/queries/${encodeURIComponent(queryId)}.json`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`BioTransformer polling failed (${response.status})`);
    }

    const data = (await response.json()) as BioTransformerResult;
    const status = data.status?.toLowerCase();

    if (status === "done") {
      return data;
    }

    if (status === "failed") {
      throw new Error(
        `BioTransformer prediction failed: ${JSON.stringify(
          data.prediction_errors ?? data
        )}`
      );
    }
  }

  throw new Error(`BioTransformer timeout. Query ID: ${queryId}`);
}

/** Run one metabolism branch (CYP450 / PHASEII / HGUT) for a single compound. */
export async function predictMetabolites(
  input: BioTransformerInput,
  mode: BioTransformerMode
): Promise<{
  queryId: string;
  mode: BioTransformerMode;
  metabolites: BioTransformerMetabolite[];
  rawResponse: BioTransformerResult;
}> {
  if (!input.smiles?.trim()) {
    throw new Error(`Compound ${input.compoundId} has no SMILES`);
  }

  const queryId = await submitPrediction(input, mode);
  const rawResponse = await waitForPrediction(queryId);
  const metabolites = normalizePredictions(input, mode, rawResponse);

  return {
    queryId,
    mode,
    metabolites,
    rawResponse,
  };
}

/**
 * Run liver (CYP450 + PHASEII) and gut microbial (HGUT) branches for one parent.
 * Modes run sequentially; each waits for completion before the next POST.
 */
export async function predictAllMetabolism(
  input: BioTransformerInput,
  options?: {
    modes?: BioTransformerMode[];
    postGapMs?: number;
  }
): Promise<CompoundMetabolismResult> {
  const modes = options?.modes ?? DEFAULT_BIO_TRANSFORMER_MODES;
  const postGapMs = options?.postGapMs ?? BIO_TRANSFORMER_POST_GAP_MS;

  const allMetabolites: BioTransformerMetabolite[] = [];
  const errors: BioTransformerModeError[] = [];

  for (let index = 0; index < modes.length; index++) {
    const mode = modes[index];

    try {
      const result = await predictMetabolites(input, mode);
      allMetabolites.push(...result.metabolites);
    } catch (error) {
      errors.push({
        mode,
        message: error instanceof Error ? error.message : String(error),
      });
    }

    if (postGapMs > 0 && index < modes.length - 1) {
      await sleep(postGapMs);
    }
  }

  return {
    parent: input,
    metabolites: allMetabolites,
    errors,
    completedAt: new Date().toISOString(),
  };
}

/** Join metabolite fields with Excel-friendly newlines inside one cell. */
export function joinMetaboliteField(
  metabolites: BioTransformerMetabolite[],
  mode: BioTransformerMode | "ALL",
  field: "metaboliteSmiles" | "metaboliteName" | "enzyme" | "transformationType"
): string {
  const filtered =
    mode === "ALL"
      ? metabolites
      : metabolites.filter((m) => m.source === mode);

  const values: string[] = [];
  const seen = new Set<string>();

  for (const metabolite of filtered) {
    const value = metabolite[field];
    if (!value) continue;
    if (seen.has(value)) continue;
    seen.add(value);
    values.push(value);
  }

  return values.join("\n");
}

export function countMetabolitesByMode(
  metabolites: BioTransformerMetabolite[]
): Record<BioTransformerMode, number> {
  return {
    CYP450: metabolites.filter((m) => m.source === "CYP450").length,
    PHASEII: metabolites.filter((m) => m.source === "PHASEII").length,
    HGUT: metabolites.filter((m) => m.source === "HGUT").length,
  };
}

/** Network / transient failures should be retried, not treated as finished modes. */
export function isRetryableBioTransformerError(message: string): boolean {
  return /network|timeout|timed out|fetch|aborted|econn|enotfound|502|503|504|failed to run|polling failed|submit failed/i.test(
    message
  );
}

/**
 * Modes still needed for a compound.
 * Keeps successful mode results; retries missing modes and retryable errors.
 */
export function getPendingBioTransformerModes(
  metabolism:
    | {
        metabolites: BioTransformerMetabolite[];
        errors: BioTransformerModeError[];
        completedModes?: BioTransformerMode[];
      }
    | null
    | undefined,
  modes: BioTransformerMode[] = DEFAULT_BIO_TRANSFORMER_MODES
): BioTransformerMode[] {
  if (!metabolism) return [...modes];

  const finished = new Set<BioTransformerMode>(metabolism.completedModes ?? []);
  for (const metabolite of metabolism.metabolites) {
    finished.add(metabolite.source);
  }
  for (const error of metabolism.errors) {
    if (!isRetryableBioTransformerError(error.message)) {
      finished.add(error.mode);
    }
  }

  return modes.filter((mode) => !finished.has(mode));
}

export function mergeMetabolismResults(
  previous:
    | {
        metabolites: BioTransformerMetabolite[];
        errors: BioTransformerModeError[];
        completedModes?: BioTransformerMode[];
        completedAt?: string;
      }
    | null
    | undefined,
  next: {
    metabolites: BioTransformerMetabolite[];
    errors: BioTransformerModeError[];
    completedAt: string;
  },
  ranModes: BioTransformerMode[]
): {
  metabolites: BioTransformerMetabolite[];
  errors: BioTransformerModeError[];
  completedModes: BioTransformerMode[];
  completedAt: string;
} {
  const ran = new Set(ranModes);
  const keptMetabolites = (previous?.metabolites ?? []).filter(
    (item) => !ran.has(item.source)
  );
  const keptErrors = (previous?.errors ?? []).filter(
    (item) => !ran.has(item.mode)
  );
  const retryableFailed = new Set(
    next.errors
      .filter((item) => isRetryableBioTransformerError(item.message))
      .map((item) => item.mode)
  );
  const newlyCompleted = ranModes.filter((mode) => !retryableFailed.has(mode));
  const keptCompleted = (previous?.completedModes ?? []).filter(
    (mode) => !ran.has(mode)
  );

  return {
    metabolites: [...keptMetabolites, ...next.metabolites],
    errors: [...keptErrors, ...next.errors],
    completedModes: [...new Set([...keptCompleted, ...newlyCompleted])],
    completedAt: next.completedAt,
  };
}
