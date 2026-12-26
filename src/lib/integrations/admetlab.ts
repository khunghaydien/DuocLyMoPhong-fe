const BASE_URL = "https://admetlab3.scbdd.com";

/** Working ADMETlab 3.0 endpoint (OpenAPI). Docs mentioning /api/admet are outdated. */
export const ADMETLAB_SINGLE_URL = `${BASE_URL}/api/single/admet`;

export const ADMET_SELECTED_FIELDS = [
  { id: "LogS", names: ["logS"] },
  { id: "LogD7.4", names: ["logD"] },
  { id: "HIA", names: ["hia", "HIA"] },
  { id: "F(20%)", names: ["f20", "F20%", "F(20%)"] },
  { id: "F(30%)", names: ["f30", "F30%", "F(30%)"] },
  { id: "PPB", names: ["PPB"] },
  { id: "BBB", names: ["BBB"] },
  { id: "CL", names: ["cl-plasma", "CL", "CLplasma"] },
  { id: "t1/2", names: ["t0.5", "T1/2", "t1/2"] },
  { id: "hERG", names: ["hERG"] },
  { id: "H-HT", names: ["H-HT", "HHT"] },
  { id: "DILI", names: ["DILI"] },
  { id: "Ames", names: ["Ames", "AMES"] },
] as const;

export type AdmetSelectedFieldId = (typeof ADMET_SELECTED_FIELDS)[number]["id"];

export interface AdmetEndpointValue {
  name: string;
  display: string;
  value: number | string | null;
  decision: number | string | null;
  explanation?: string;
}

export interface AdmetMoleculeResult {
  role: "parent" | "metabolite";
  smiles: string;
  label: string;
  /** BioTransformer mode when role is metabolite */
  source?: string;
  selected: Partial<Record<AdmetSelectedFieldId, AdmetEndpointValue>>;
  /** CYP inhibitor endpoints (name → value/decision) */
  cypInhibitors: AdmetEndpointValue[];
  /** CYP substrate endpoints */
  cypSubstrates: AdmetEndpointValue[];
  error?: string;
  completedAt: string;
}

export interface IngredientAdmetResult {
  molecules: AdmetMoleculeResult[];
  completedAt: string;
}

type RawEndpoint = {
  name?: unknown;
  display?: unknown;
  value?: unknown;
  decision?: unknown;
  explanation?: unknown;
};

function asFiniteNumberOrString(value: unknown): number | string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "boolean") return value ? 1 : 0;
  const text = String(value).trim();
  if (!text || text.toLowerCase() === "invalid molecule") return null;
  const num = Number(text);
  return Number.isFinite(num) ? num : text;
}

function asDecision(value: unknown): number | string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : trimmed;
  }
  return null;
}

function normalizeEndpoint(raw: RawEndpoint): AdmetEndpointValue | null {
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (!name) return null;
  return {
    name,
    display: typeof raw.display === "string" && raw.display.trim()
      ? raw.display.trim()
      : name,
    value: asFiniteNumberOrString(raw.value),
    decision: asDecision(raw.decision),
    explanation:
      typeof raw.explanation === "string" ? raw.explanation : undefined,
  };
}

function flattenEndpoints(
  data: Record<string, unknown>
): AdmetEndpointValue[] {
  const out: AdmetEndpointValue[] = [];
  for (const value of Object.values(data)) {
    if (!Array.isArray(value)) continue;
    for (const item of value) {
      if (!item || typeof item !== "object") continue;
      const endpoint = normalizeEndpoint(item as RawEndpoint);
      if (endpoint) out.push(endpoint);
    }
  }
  return out;
}

function pickSelected(
  endpoints: AdmetEndpointValue[]
): Partial<Record<AdmetSelectedFieldId, AdmetEndpointValue>> {
  const byName = new Map(
    endpoints.map((endpoint) => [endpoint.name.toLowerCase(), endpoint])
  );
  const selected: Partial<Record<AdmetSelectedFieldId, AdmetEndpointValue>> =
    {};

  for (const field of ADMET_SELECTED_FIELDS) {
    for (const alias of field.names) {
      const hit = byName.get(alias.toLowerCase());
      if (hit) {
        selected[field.id] = hit;
        break;
      }
    }
  }

  return selected;
}

export function formatAdmetValue(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "";
    if (Math.abs(value) >= 1000 || (Math.abs(value) > 0 && Math.abs(value) < 1e-3)) {
      return value.toExponential(3);
    }
    return Number.isInteger(value) ? String(value) : value.toFixed(4);
  }
  return String(value);
}

export function formatAdmetDecision(
  decision: number | string | null | undefined
): string {
  if (decision === null || decision === undefined || decision === "") return "";
  if (decision === 0 || decision === "0") return "pass";
  if (decision === -1 || decision === "-1") return "warning";
  if (decision === 1 || decision === "1") return "danger";
  return String(decision);
}

export async function predictAdmetForSmiles(
  smiles: string,
  options?: { feature?: boolean; uncertain?: boolean }
): Promise<{
  smiles: string;
  endpoints: AdmetEndpointValue[];
  selected: Partial<Record<AdmetSelectedFieldId, AdmetEndpointValue>>;
  cypInhibitors: AdmetEndpointValue[];
  cypSubstrates: AdmetEndpointValue[];
}> {
  const trimmed = smiles.trim();
  if (!trimmed) {
    throw new Error("Missing SMILES for ADMETlab.");
  }

  const response = await fetch(ADMETLAB_SINGLE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      SMILES: trimmed,
      feature: options?.feature ?? false,
      uncertain: options?.uncertain ?? false,
    }),
    cache: "no-store",
  });

  const rawText = await response.text();
  let payload: {
    status?: string;
    code?: number;
    data?: {
      smiles?: string;
      raw_smiles?: string;
      data?: Record<string, unknown>;
    };
    detail?: unknown;
    error?: string;
  } = {};

  if (rawText) {
    try {
      payload = JSON.parse(rawText) as typeof payload;
    } catch {
      throw new Error(
        `ADMETlab returned non-JSON (${response.status}): ${rawText.slice(0, 200)}`
      );
    }
  }

  if (!response.ok) {
    throw new Error(
      payload.error ||
        `ADMETlab HTTP ${response.status}: ${rawText.slice(0, 200)}`
    );
  }

  if (payload.status && payload.status !== "success") {
    throw new Error(
      payload.error || `ADMETlab status=${payload.status} code=${payload.code}`
    );
  }

  const categoryData = payload.data?.data;
  if (!categoryData || typeof categoryData !== "object") {
    throw new Error("ADMETlab response missing property data.");
  }

  const endpoints = flattenEndpoints(categoryData);
  const selected = pickSelected(endpoints);
  const cypInhibitors = endpoints.filter((item) =>
    /cyp.*-inh/i.test(item.name)
  );
  const cypSubstrates = endpoints.filter((item) =>
    /cyp.*-sub/i.test(item.name)
  );

  return {
    smiles: payload.data?.smiles || trimmed,
    endpoints,
    selected,
    cypInhibitors,
    cypSubstrates,
  };
}

export async function predictAdmetForMolecules(
  molecules: Array<{
    role: "parent" | "metabolite";
    smiles: string;
    label: string;
    source?: string;
  }>
): Promise<IngredientAdmetResult> {
  const unique: typeof molecules = [];
  const seen = new Set<string>();

  for (const molecule of molecules) {
    const smiles = molecule.smiles.trim();
    if (!smiles) continue;
    const key = `${molecule.role}:${smiles}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({ ...molecule, smiles });
  }

  const results: AdmetMoleculeResult[] = [];
  const completedAt = new Date().toISOString();

  for (const molecule of unique) {
    try {
      const predicted = await predictAdmetForSmiles(molecule.smiles);
      results.push({
        role: molecule.role,
        smiles: predicted.smiles,
        label: molecule.label,
        source: molecule.source,
        selected: predicted.selected,
        cypInhibitors: predicted.cypInhibitors,
        cypSubstrates: predicted.cypSubstrates,
        completedAt,
      });
    } catch (error) {
      results.push({
        role: molecule.role,
        smiles: molecule.smiles,
        label: molecule.label,
        source: molecule.source,
        selected: {},
        cypInhibitors: [],
        cypSubstrates: [],
        error: error instanceof Error ? error.message : String(error),
        completedAt,
      });
    }
  }

  return { molecules: results, completedAt };
}

export function collectAdmetMoleculesFromRecord(record: {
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
}): Array<{
  role: "parent" | "metabolite";
  smiles: string;
  label: string;
  source?: string;
}> {
  const parentSmiles =
    record.pubchem.smiles?.trim() ||
    record.tcmsp.smiles?.trim() ||
    record.pubchem.connectivitySmiles?.trim() ||
    "";

  const parentLabel =
    record.tcmsp.molId ||
    record.tcmsp.moleculeName ||
    record.tcmsp.moleculeId ||
    (record.pubchem.cid ? `CID${record.pubchem.cid}` : "parent");

  const molecules: Array<{
    role: "parent" | "metabolite";
    smiles: string;
    label: string;
    source?: string;
  }> = [];

  if (parentSmiles) {
    molecules.push({
      role: "parent",
      smiles: parentSmiles,
      label: String(parentLabel),
    });
  }

  for (const metabolite of record.metabolism?.metabolites ?? []) {
    const smiles = metabolite.metaboliteSmiles?.trim();
    if (!smiles) continue;
    molecules.push({
      role: "metabolite",
      smiles,
      label:
        metabolite.metaboliteName?.trim() ||
        `${parentLabel} metabolite`,
      source: metabolite.source || undefined,
    });
  }

  return molecules;
}
