import {
  mapUniprotIdsViaString,
  STRING_CALLER,
  STRING_SPECIES,
} from "./string-db";
import type { IngredientSharedTargetsResult } from "./shared-targets";

const STRING_ENRICHMENT_URL = "https://string-db.org/api/json/enrichment";

/** STRING enrichment categories used for B10.1–B10.5. */
export const STRING_ENRICHMENT_CATEGORIES = [
  "KEGG",
  "DISEASES",
  "Process",
  "Function",
  "Component",
] as const;

export type StringEnrichmentCategory =
  (typeof STRING_ENRICHMENT_CATEGORIES)[number];

export const ENRICHMENT_CATEGORY_LABELS: Record<
  StringEnrichmentCategory,
  string
> = {
  KEGG: "B10.1 KEGG Pathway",
  DISEASES: "B10.2 Disease-gene associations (DISEASES)",
  Process: "B10.3 Biological Process (GO)",
  Function: "B10.4 Molecular Function (GO)",
  Component: "B10.5 Cellular Component (GO)",
};

export interface StringEnrichmentTerm {
  category: StringEnrichmentCategory;
  term: string;
  description: string;
  numberOfGenes: number;
  numberOfGenesInBackground: number;
  pValue: number;
  fdr: number;
  inputGenes: string[];
  preferredNames: string[];
  /** UniProt IDs from the B9.1 input that map to these preferred names / genes. */
  relatedUniprotIds: string[];
}

export interface StringEnrichmentCategoryResult {
  category: StringEnrichmentCategory;
  label: string;
  terms: StringEnrichmentTerm[];
  termCount: number;
}

export interface IngredientStringEnrichmentResult {
  species: typeof STRING_SPECIES;
  inputUniprotIds: string[];
  mappedCount: number;
  unmappedUniprotIds: string[];
  identifiersUsed: string[];
  categories: StringEnrichmentCategoryResult[];
  completedAt: string;
  source: "STRING enrichment API";
}

interface StringEnrichmentApiRow {
  category?: string;
  term?: string;
  description?: string;
  number_of_genes?: number;
  number_of_genes_in_background?: number;
  p_value?: number;
  fdr?: number;
  inputGenes?: string[];
  preferredNames?: string[];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  attempts = 3
): Promise<Response> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url, init);
      if (response.status === 429 || response.status >= 500) {
        await sleep(500 * (i + 1));
        lastError = new Error(`STRING enrichment HTTP ${response.status}`);
        continue;
      }
      return response;
    } catch (error) {
      lastError = error;
      await sleep(500 * (i + 1));
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("STRING enrichment request failed");
}

function isTrackedCategory(
  category: string | undefined
): category is StringEnrichmentCategory {
  return (STRING_ENRICHMENT_CATEGORIES as readonly string[]).includes(
    category || ""
  );
}

function resolveRelatedUniprots(
  preferredNames: string[],
  inputGenes: string[],
  preferredToUniprot: Map<string, string>,
  uniprotSet: Set<string>
): string[] {
  const related = new Set<string>();
  for (const name of [...preferredNames, ...inputGenes]) {
    const key = name.trim().toUpperCase();
    if (!key) continue;
    const fromMap = preferredToUniprot.get(key);
    if (fromMap) related.add(fromMap);
    if (uniprotSet.has(key)) related.add(key);
  }
  return [...related].sort();
}

/**
 * B10: STRING functional enrichment for shared (B9.1) proteins.
 * Categories: KEGG, DISEASES, Process, Function, Component.
 */
export async function enrichSharedTargetsWithString(
  shared: IngredientSharedTargetsResult
): Promise<IngredientStringEnrichmentResult> {
  const inputUniprotIds = shared.proteins.map((p) => p.uniprotId);
  if (inputUniprotIds.length === 0) {
    throw new Error(
      "No shared UniProt IDs (B9.1). Run STP + Disease first, then Pharm."
    );
  }

  // Prefer existing preferredName / stringId; remap missing via STRING.
  const preferredToUniprot = new Map<string, string>();
  const uniprotSet = new Set(inputUniprotIds.map((id) => id.toUpperCase()));
  const identifiers: string[] = [];
  const unmappedUniprotIds: string[] = [];

  const needRemap: string[] = [];
  for (const protein of shared.proteins) {
    if (protein.preferredName) {
      identifiers.push(protein.preferredName);
      preferredToUniprot.set(
        protein.preferredName.toUpperCase(),
        protein.uniprotId
      );
    } else if (protein.stringId) {
      identifiers.push(protein.stringId);
    } else {
      needRemap.push(protein.uniprotId);
    }
  }

  if (needRemap.length > 0) {
    const mapped = await mapUniprotIdsViaString(needRemap);
    for (const row of mapped) {
      if (row.preferredName && !row.error) {
        identifiers.push(row.preferredName);
        preferredToUniprot.set(row.preferredName.toUpperCase(), row.uniprotId);
      } else if (row.stringId && !row.error) {
        identifiers.push(row.stringId);
      } else {
        unmappedUniprotIds.push(row.uniprotId);
      }
    }
  }

  const uniqueIdentifiers = [...new Set(identifiers.filter(Boolean))];
  if (uniqueIdentifiers.length === 0) {
    throw new Error(
      "None of the shared UniProt IDs could be mapped to STRING identifiers."
    );
  }

  const body = new URLSearchParams();
  body.set("identifiers", uniqueIdentifiers.join("\r"));
  body.set("species", String(STRING_SPECIES));
  body.set("caller_identity", STRING_CALLER);

  const response = await fetchWithRetry(STRING_ENRICHMENT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
  });

  if (!response.ok) {
    throw new Error(`STRING enrichment HTTP ${response.status}`);
  }

  const rows = (await response.json()) as StringEnrichmentApiRow[];
  if (!Array.isArray(rows)) {
    throw new Error("Unexpected STRING enrichment response.");
  }

  const byCategory = new Map<
    StringEnrichmentCategory,
    StringEnrichmentTerm[]
  >();
  for (const cat of STRING_ENRICHMENT_CATEGORIES) {
    byCategory.set(cat, []);
  }

  for (const row of rows) {
    if (!isTrackedCategory(row.category)) continue;
    const preferredNames = Array.isArray(row.preferredNames)
      ? row.preferredNames.map(String)
      : [];
    const inputGenes = Array.isArray(row.inputGenes)
      ? row.inputGenes.map(String)
      : [];
    byCategory.get(row.category)!.push({
      category: row.category,
      term: String(row.term || ""),
      description: String(row.description || ""),
      numberOfGenes:
        typeof row.number_of_genes === "number" ? row.number_of_genes : 0,
      numberOfGenesInBackground:
        typeof row.number_of_genes_in_background === "number"
          ? row.number_of_genes_in_background
          : 0,
      pValue: typeof row.p_value === "number" ? row.p_value : 1,
      fdr: typeof row.fdr === "number" ? row.fdr : 1,
      inputGenes,
      preferredNames,
      relatedUniprotIds: resolveRelatedUniprots(
        preferredNames,
        inputGenes,
        preferredToUniprot,
        uniprotSet
      ),
    });
  }

  for (const terms of byCategory.values()) {
    terms.sort((a, b) => a.fdr - b.fdr || a.pValue - b.pValue);
  }

  const categories: StringEnrichmentCategoryResult[] =
    STRING_ENRICHMENT_CATEGORIES.map((category) => {
      const terms = byCategory.get(category) ?? [];
      return {
        category,
        label: ENRICHMENT_CATEGORY_LABELS[category],
        terms,
        termCount: terms.length,
      };
    });

  return {
    species: STRING_SPECIES,
    inputUniprotIds,
    mappedCount: uniqueIdentifiers.length,
    unmappedUniprotIds,
    identifiersUsed: uniqueIdentifiers,
    categories,
    completedAt: new Date().toISOString(),
    source: "STRING enrichment API",
  };
}
