import type { NormalizedTcmspIngredient } from "../tcmsp-new";
import type {
  EnrichedHerbIngredient,
  PubChemCompoundRecord,
  PubChemLookupResult,
  PubChemQueryMethod,
  PubChemValidationStatus,
} from "./types";

const PUBCHEM_PUG_BASE_URL = "https://pubchem.ncbi.nlm.nih.gov/rest/pug";
const PROPERTY_LIST =
  "IsomericSMILES,CanonicalSMILES,ConnectivitySMILES,SMILES,InChI,InChIKey,MolecularFormula,MolecularWeight,IUPACName";

interface RawPubChemProperty {
  CID?: number;
  IsomericSMILES?: string;
  CanonicalSMILES?: string;
  ConnectivitySMILES?: string;
  SMILES?: string;
  InChI?: string;
  InChIKey?: string;
  MolecularFormula?: string;
  MolecularWeight?: string | number;
  IUPACName?: string;
}

function normalizePropertyRecord(raw: RawPubChemProperty): PubChemCompoundRecord | null {
  if (!raw || typeof raw.CID !== "number") return null;
  const mw =
    raw.MolecularWeight !== undefined && raw.MolecularWeight !== null
      ? Number(raw.MolecularWeight)
      : null;

  return {
    cid: raw.CID,
    smiles:
      raw.IsomericSMILES ||
      raw.SMILES ||
      raw.CanonicalSMILES ||
      null,
    connectivitySmiles:
      raw.ConnectivitySMILES ||
      raw.CanonicalSMILES ||
      null,
    inchi: raw.InChI || null,
    inchikey: raw.InChIKey || null,
    molecularFormula: raw.MolecularFormula || null,
    molecularWeight: mw !== null && Number.isFinite(mw) ? mw : null,
    iupacName: raw.IUPACName || null,
  };
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPubChemJson(
  url: string,
  init?: RequestInit,
  retries = 2
): Promise<RawPubChemProperty[]> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
        cache: "no-store",
        headers: {
          Accept: "application/json",
          ...(init?.headers || {}),
        },
      });
      clearTimeout(timer);

      if (response.status === 404) {
        return [];
      }

      if ((response.status === 503 || response.status === 429) && attempt < retries) {
        await sleep(600 * (attempt + 1));
        continue;
      }

      if (!response.ok) {
        throw new Error(`PubChem PUG REST returned HTTP ${response.status}`);
      }

      const data = (await response.json()) as {
        PropertyTable?: { Properties?: RawPubChemProperty[] };
      };
      return data?.PropertyTable?.Properties ?? [];
    } catch (err) {
      clearTimeout(timer);
      if (attempt < retries) {
        await sleep(500 * (attempt + 1));
        continue;
      }
      throw err;
    }
  }
  return [];
}

async function queryPubChemByIdentifier(
  method: Exclude<PubChemQueryMethod, "none" | "synonym">,
  value: string
): Promise<PubChemCompoundRecord[]> {
  const trimmed = value.trim();
  if (!trimmed) return [];

  if (method === "smiles") {
    const body = new URLSearchParams({ smiles: trimmed }).toString();
    const raw = await fetchPubChemJson(
      `${PUBCHEM_PUG_BASE_URL}/compound/smiles/property/${PROPERTY_LIST}/JSON`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      }
    );
    return raw
      .map(normalizePropertyRecord)
      .filter((r): r is PubChemCompoundRecord => r !== null);
  }

  const encoded = encodeURIComponent(trimmed);
  const pathSegment =
    method === "cid"
      ? `cid/${encoded}`
      : method === "inchikey"
        ? `inchikey/${encoded}`
        : `name/${encoded}`;

  const raw = await fetchPubChemJson(
    `${PUBCHEM_PUG_BASE_URL}/compound/${pathSegment}/property/${PROPERTY_LIST}/JSON`
  );
  return raw
    .map(normalizePropertyRecord)
    .filter((r): r is PubChemCompoundRecord => r !== null);
}

export function validatePubChemCandidates(
  candidates: PubChemCompoundRecord[],
  ingredient: NormalizedTcmspIngredient,
  queryMethod: PubChemQueryMethod,
  queryValue: string
): PubChemLookupResult {
  if (candidates.length === 0) {
    return {
      matched: false,
      cid: null,
      smiles: null,
      connectivitySmiles: null,
      inchi: null,
      inchikey: null,
      molecularFormula: null,
      molecularWeight: null,
      iupacName: null,
      queryMethod,
      queryValue,
      ambiguous: false,
      candidateCount: 0,
      candidateCids: [],
      validationStatus: "not_found",
      validationNotes: "No matching PubChem compound found.",
    };
  }

  const tcmspInchiKey = ingredient.inchikey?.trim().toUpperCase() || null;
  const tcmspMw = ingredient.mw;
  const candidateCids = candidates.map((c) => c.cid);
  const isMultiple = candidates.length > 1;

  // Pick the best candidate using InChIKey match -> MW proximity -> first returned CID
  let selected = candidates[0];
  let matchedByInchiKey = false;

  if (tcmspInchiKey) {
    const exactInchi = candidates.find(
      (c) => c.inchikey?.toUpperCase() === tcmspInchiKey
    );
    if (exactInchi) {
      selected = exactInchi;
      matchedByInchiKey = true;
    }
  } else if (isMultiple && tcmspMw !== null) {
    let bestDiff = Number.POSITIVE_INFINITY;
    for (const c of candidates) {
      if (c.molecularWeight === null) continue;
      const diff = Math.abs(c.molecularWeight - tcmspMw);
      if (diff < bestDiff) {
        bestDiff = diff;
        selected = c;
      }
    }
  }

  const inchiKeyMismatch =
    Boolean(tcmspInchiKey) &&
    Boolean(selected.inchikey) &&
    selected.inchikey?.toUpperCase() !== tcmspInchiKey;

  const mwDiff =
    tcmspMw !== null && selected.molecularWeight !== null
      ? Math.abs(selected.molecularWeight - tcmspMw)
      : null;
  const mwMismatch = mwDiff !== null && mwDiff > 1.5;

  let validationStatus: PubChemValidationStatus;
  const notes: string[] = [];

  if (inchiKeyMismatch) {
    validationStatus = "inchikey_mismatch_warning";
    notes.push(
      `PubChem InChIKey (${selected.inchikey}) differs from TCMSP InChIKey (${tcmspInchiKey}).`
    );
  } else if (isMultiple && !matchedByInchiKey) {
    validationStatus = "ambiguous_multiple_cids";
    notes.push(
      `Query returned ${candidates.length} candidate CIDs (${candidateCids.slice(0, 5).join(", ")}${candidates.length > 5 ? "..." : ""}). Selected CID ${selected.cid}.`
    );
  } else if (mwMismatch) {
    validationStatus = "mw_mismatch_warning";
    notes.push(
      `Molecular weight differs by ${mwDiff?.toFixed(2)} Da (TCMSP ${tcmspMw} vs PubChem ${selected.molecularWeight}).`
    );
  } else if (queryMethod === "cid" || queryMethod === "inchikey" || queryMethod === "smiles") {
    validationStatus = "exact_id_match";
    notes.push(`Exact ${queryMethod.toUpperCase()} match on PubChem.`);
  } else if (queryMethod === "synonym") {
    validationStatus = "synonym_match";
    notes.push(`Matched via synonym "${queryValue}".`);
  } else {
    validationStatus = "verified_name_match";
    notes.push(`Matched by molecule name "${queryValue}".`);
  }

  if (matchedByInchiKey && isMultiple) {
    notes.push(`Disambiguated among ${candidates.length} CIDs via InChIKey.`);
  }
  if (mwDiff !== null && !mwMismatch) {
    notes.push(`MW verified within ${mwDiff.toFixed(2)} Da.`);
  }

  return {
    matched: true,
    cid: selected.cid,
    smiles: selected.smiles,
    connectivitySmiles: selected.connectivitySmiles,
    inchi: selected.inchi,
    inchikey: selected.inchikey,
    molecularFormula: selected.molecularFormula,
    molecularWeight: selected.molecularWeight,
    iupacName: selected.iupacName,
    queryMethod,
    queryValue,
    ambiguous: isMultiple && !matchedByInchiKey,
    candidateCount: candidates.length,
    candidateCids,
    validationStatus,
    validationNotes: notes.join(" "),
  };
}

/**
 * Searches PubChem PUG REST for a normalized TCMSP 9.0.1 ingredient using the most
 * specific identifier first (CID -> InChIKey -> SMILES -> Name -> Synonyms) and
 * validates ambiguous or mismatched candidates.
 */
export async function lookupPubChemForIngredient(
  ingredient: NormalizedTcmspIngredient
): Promise<PubChemLookupResult> {
  const attempts: Array<{
    method: Exclude<PubChemQueryMethod, "none">;
    value: string;
  }> = [];

  if (ingredient.pubchemCid && /^\d+$/.test(ingredient.pubchemCid.trim())) {
    attempts.push({ method: "cid", value: ingredient.pubchemCid.trim() });
  }
  if (ingredient.inchikey) {
    attempts.push({ method: "inchikey", value: ingredient.inchikey });
  }
  if (ingredient.smiles) {
    attempts.push({ method: "smiles", value: ingredient.smiles });
  }
  if (ingredient.moleculeName) {
    attempts.push({ method: "name", value: ingredient.moleculeName });
  }
  if (
    ingredient.displayName &&
    ingredient.displayName.toLowerCase() !== ingredient.moleculeName.toLowerCase()
  ) {
    attempts.push({ method: "name", value: ingredient.displayName });
  }
  for (const syn of ingredient.synonyms.slice(0, 3)) {
    if (syn.toLowerCase() !== ingredient.moleculeName.toLowerCase()) {
      attempts.push({ method: "synonym", value: syn });
    }
  }

  if (attempts.length === 0) {
    return {
      matched: false,
      cid: null,
      smiles: null,
      connectivitySmiles: null,
      inchi: null,
      inchikey: null,
      molecularFormula: null,
      molecularWeight: null,
      iupacName: null,
      queryMethod: "none",
      queryValue: null,
      ambiguous: false,
      candidateCount: 0,
      candidateCids: [],
      validationStatus: "not_found",
      validationNotes: "No chemical identifier or name available for PubChem lookup.",
    };
  }

  let lastError: string | null = null;
  for (const attempt of attempts) {
    try {
      const apiMethod = attempt.method === "synonym" ? "name" : attempt.method;
      const candidates = await queryPubChemByIdentifier(apiMethod, attempt.value);
      if (candidates.length > 0) {
        return validatePubChemCandidates(
          candidates,
          ingredient,
          attempt.method,
          attempt.value
        );
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "PubChem query failed";
    }
  }

  return {
    matched: false,
    cid: null,
    smiles: null,
    connectivitySmiles: null,
    inchi: null,
    inchikey: null,
    molecularFormula: null,
    molecularWeight: null,
    iupacName: null,
    queryMethod: attempts[0].method,
    queryValue: attempts[0].value,
    ambiguous: false,
    candidateCount: 0,
    candidateCids: [],
    validationStatus: lastError ? "error" : "not_found",
    validationNotes:
      lastError ?? "No matching compound found across available identifiers/synonyms.",
  };
}

/**
 * Enriches a list of TCMSP ingredients with PubChem data while respecting
 * PubChem's PUG REST rate limits via bounded concurrency and spacing.
 */
export async function enrichIngredientsWithPubChem(
  ingredients: NormalizedTcmspIngredient[],
  options: { concurrency?: number; delayMs?: number } = {}
): Promise<EnrichedHerbIngredient[]> {
  const { concurrency = 3, delayMs = 220 } = options;
  const results = new Array<EnrichedHerbIngredient>(ingredients.length);
  let cursor = 0;
  const workers = Math.max(1, Math.min(concurrency, ingredients.length));

  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (cursor < ingredients.length) {
        const index = cursor++;
        const ingredient = ingredients[index];
        const pubchem = await lookupPubChemForIngredient(ingredient);
        results[index] = { tcmsp: ingredient, pubchem };
        if (delayMs > 0 && cursor < ingredients.length) {
          await sleep(delayMs);
        }
      }
    })
  );

  return results;
}
