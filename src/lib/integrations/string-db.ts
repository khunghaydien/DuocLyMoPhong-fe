import {
  passesStpProbability,
  type IngredientSwissTargetResult,
} from "./swisstargetprediction";

const STRING_API = "https://string-db.org/api/json/get_string_ids";
export const STRING_SPECIES = 9606; // Homo sapiens
export const STRING_CALLER = "herbal-data-crawler";
export const STRING_BATCH_SIZE = 100;

export interface StringMappingHit {
  uniprotId: string;
  queryItem: string;
  stringId: string | null;
  preferredName: string | null;
  annotation: string | null;
  ncbiTaxonId: number | null;
  taxonName: string | null;
  error?: string;
}

export interface IngredientStringMappingResult {
  species: typeof STRING_SPECIES;
  mappings: StringMappingHit[];
  completedAt: string;
}

export function collectUniqueUniprotIdsFromSwissTarget(
  swissTarget: IngredientSwissTargetResult | undefined | null
): string[] {
  if (!swissTarget?.molecules?.length) return [];
  const ids = new Set<string>();
  for (const molecule of swissTarget.molecules) {
    for (const hit of molecule.targets) {
      if (!passesStpProbability(hit.probability)) continue;
      const id = (hit.uniprotId || "").trim();
      if (id) ids.add(id);
    }
  }
  return [...ids].sort((a, b) => a.localeCompare(b));
}

export function collectUniqueUniprotIdsFromRecord(record: {
  swissTarget?: IngredientSwissTargetResult;
}): string[] {
  return collectUniqueUniprotIdsFromSwissTarget(record.swissTarget);
}

interface StringApiRow {
  queryIndex?: number;
  queryItem?: string;
  stringId?: string;
  preferredName?: string;
  annotation?: string;
  ncbiTaxonId?: number;
  taxonName?: string;
}

async function mapStringBatch(identifiers: string[]): Promise<StringApiRow[]> {
  const body = new URLSearchParams();
  body.set("identifiers", identifiers.join("\r"));
  body.set("species", String(STRING_SPECIES));
  body.set("echo_query", "1");
  body.set("limit", "1");
  body.set("caller_identity", STRING_CALLER);

  const response = await fetch(STRING_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
  });

  if (!response.ok) {
    throw new Error(`STRING API HTTP ${response.status}`);
  }

  const data = (await response.json()) as StringApiRow[];
  return Array.isArray(data) ? data : [];
}

function truncateAnnotation(text: string | null | undefined): string | null {
  if (!text) return null;
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 400) return cleaned;
  return `${cleaned.slice(0, 397)}...`;
}

/**
 * Map unique UniProt accessions → STRING preferredName (D7.1).
 * Match results by queryIndex / queryItem; retry alone for missing rows.
 */
export async function mapUniprotIdsViaString(
  uniprotIds: string[]
): Promise<StringMappingHit[]> {
  const ids = [
    ...new Set(
      uniprotIds.map((id) => id.trim()).filter((id) => Boolean(id))
    ),
  ];
  if (ids.length === 0) return [];

  const byIndex = new Map<number, StringApiRow>();
  const byQuery = new Map<string, StringApiRow>();

  for (let offset = 0; offset < ids.length; offset += STRING_BATCH_SIZE) {
    const batch = ids.slice(offset, offset + STRING_BATCH_SIZE);
    const rows = await mapStringBatch(batch);
    for (const row of rows) {
      if (typeof row.queryIndex === "number") {
        byIndex.set(offset + row.queryIndex, row);
      }
      if (row.queryItem) {
        byQuery.set(String(row.queryItem).trim().toUpperCase(), row);
      }
    }
  }

  const results: StringMappingHit[] = [];
  for (let i = 0; i < ids.length; i++) {
    const uniprotId = ids[i];
    let row =
      byIndex.get(i) || byQuery.get(uniprotId.toUpperCase()) || null;

    if (!row) {
      try {
        const alone = await mapStringBatch([uniprotId]);
        row = alone[0] ?? null;
      } catch (error) {
        results.push({
          uniprotId,
          queryItem: uniprotId,
          stringId: null,
          preferredName: null,
          annotation: null,
          ncbiTaxonId: null,
          taxonName: null,
          error: error instanceof Error ? error.message : String(error),
        });
        continue;
      }
    }

    if (!row) {
      results.push({
        uniprotId,
        queryItem: uniprotId,
        stringId: null,
        preferredName: null,
        annotation: null,
        ncbiTaxonId: null,
        taxonName: null,
        error: "Not found in STRING",
      });
      continue;
    }

    results.push({
      uniprotId,
      queryItem: row.queryItem || uniprotId,
      stringId: row.stringId ?? null,
      preferredName: row.preferredName ?? null,
      annotation: truncateAnnotation(row.annotation),
      ncbiTaxonId:
        typeof row.ncbiTaxonId === "number" ? row.ncbiTaxonId : null,
      taxonName: row.taxonName ?? null,
    });
  }

  return results;
}

export async function mapStringTargetsForRecord(record: {
  swissTarget?: IngredientSwissTargetResult;
  stringMapping?: IngredientStringMappingResult;
}): Promise<IngredientStringMappingResult> {
  const uniprotIds = collectUniqueUniprotIdsFromRecord(record);
  if (uniprotIds.length === 0) {
    throw new Error(
      "No UniProt IDs found. Run SwissTargetPrediction (STP) first."
    );
  }

  const mappings = await mapUniprotIdsViaString(uniprotIds);
  return {
    species: STRING_SPECIES,
    mappings,
    completedAt: new Date().toISOString(),
  };
}
