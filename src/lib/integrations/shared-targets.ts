import type { IngredientDiseaseTargetResult } from "./disease-targets";
import type { IngredientStringMappingResult } from "./string-db";
import {
  collectUniqueUniprotIdsFromRecord,
  collectUniqueUniprotIdsFromSwissTarget,
} from "./string-db";
import {
  passesStpProbability,
  type IngredientSwissTargetResult,
} from "./swisstargetprediction";

export interface SharedTargetProtein {
  uniprotId: string;
  preferredName: string | null;
  stringId: string | null;
  /** From STP herb-target prediction */
  herbProteinName: string | null;
  herbGeneName: string | null;
  maxStpProbability: number | null;
  /** From B8.1 disease associations */
  diseaseNames: string[];
  diseaseCount: number;
  sources: Array<"herb_stp" | "disease_opentargets" | "disease_ttd">;
}

export interface IngredientSharedTargetsResult {
  /** B9.1 intersection (Venny-equivalent: herb ∩ disease). */
  proteins: SharedTargetProtein[];
  herbUniprotCount: number;
  diseaseUniprotCount: number;
  sharedCount: number;
  completedAt: string;
}

/** UniProt IDs predicted as herb compound targets (STP). */
export function collectHerbTargetUniprotIds(record: {
  swissTarget?: IngredientSwissTargetResult;
}): string[] {
  return collectUniqueUniprotIdsFromSwissTarget(record.swissTarget);
}

/**
 * UniProt IDs that are disease-linked in B8.1
 * (Open Targets diseases and/or TTD indications).
 */
export function collectDiseaseLinkedUniprotIds(record: {
  diseaseTargets?: IngredientDiseaseTargetResult;
}): string[] {
  const ids = new Set<string>();
  for (const hit of record.diseaseTargets?.targets ?? []) {
    const otDiseases = hit.openTargets?.diseases?.length ?? 0;
    const ttdDiseases = hit.ttd.reduce(
      (sum, t) => sum + (t.diseases?.length ?? 0),
      0
    );
    if (otDiseases > 0 || ttdDiseases > 0) {
      const id = (hit.uniprotId || "").trim();
      if (id) ids.add(id);
    }
  }
  return [...ids].sort((a, b) => a.localeCompare(b));
}

export function computeSharedTargetsForRecord(record: {
  swissTarget?: IngredientSwissTargetResult;
  stringMapping?: IngredientStringMappingResult;
  diseaseTargets?: IngredientDiseaseTargetResult;
}): IngredientSharedTargetsResult {
  const herbIds = collectHerbTargetUniprotIds(record);
  const diseaseIds = collectDiseaseLinkedUniprotIds(record);
  const diseaseSet = new Set(diseaseIds.map((id) => id.toUpperCase()));

  const preferredByUniprot = new Map<
    string,
    { preferredName: string | null; stringId: string | null }
  >();
  for (const m of record.stringMapping?.mappings ?? []) {
    preferredByUniprot.set(m.uniprotId.toUpperCase(), {
      preferredName: m.preferredName,
      stringId: m.stringId,
    });
  }

  const stpMeta = new Map<
    string,
    {
      proteinName: string | null;
      geneName: string | null;
      maxProbability: number | null;
    }
  >();
  for (const molecule of record.swissTarget?.molecules ?? []) {
    for (const hit of molecule.targets) {
      if (!passesStpProbability(hit.probability)) continue;
      const id = (hit.uniprotId || "").trim().toUpperCase();
      if (!id) continue;
      const prev = stpMeta.get(id);
      const prob = hit.probability;
      if (!prev) {
        stpMeta.set(id, {
          proteinName: hit.proteinName || null,
          geneName: hit.geneName || null,
          maxProbability: prob,
        });
      } else if (
        prob !== null &&
        (prev.maxProbability === null || prob > prev.maxProbability)
      ) {
        prev.maxProbability = prob;
      }
    }
  }

  const diseaseMeta = new Map<
    string,
    { names: string[]; sources: Set<"disease_opentargets" | "disease_ttd"> }
  >();
  for (const hit of record.diseaseTargets?.targets ?? []) {
    const id = (hit.uniprotId || "").trim().toUpperCase();
    if (!id) continue;
    const entry = diseaseMeta.get(id) ?? {
      names: [],
      sources: new Set(),
    };
    for (const d of hit.openTargets?.diseases ?? []) {
      if (d.name && !entry.names.includes(d.name)) entry.names.push(d.name);
      entry.sources.add("disease_opentargets");
    }
    for (const t of hit.ttd) {
      for (const d of t.diseases ?? []) {
        if (d.name && !entry.names.includes(d.name)) entry.names.push(d.name);
        entry.sources.add("disease_ttd");
      }
    }
    diseaseMeta.set(id, entry);
  }

  const proteins: SharedTargetProtein[] = [];
  for (const uniprotId of herbIds) {
    const key = uniprotId.toUpperCase();
    if (!diseaseSet.has(key)) continue;

    const mapping = preferredByUniprot.get(key);
    const stp = stpMeta.get(key);
    const disease = diseaseMeta.get(key);
    const sources: SharedTargetProtein["sources"] = ["herb_stp"];
    if (disease?.sources.has("disease_opentargets")) {
      sources.push("disease_opentargets");
    }
    if (disease?.sources.has("disease_ttd")) {
      sources.push("disease_ttd");
    }

    proteins.push({
      uniprotId,
      preferredName: mapping?.preferredName ?? stp?.geneName ?? null,
      stringId: mapping?.stringId ?? null,
      herbProteinName: stp?.proteinName ?? null,
      herbGeneName: stp?.geneName ?? null,
      maxStpProbability: stp?.maxProbability ?? null,
      diseaseNames: (disease?.names ?? []).slice(0, 25),
      diseaseCount: disease?.names.length ?? 0,
      sources,
    });
  }

  return {
    proteins,
    herbUniprotCount: herbIds.length,
    diseaseUniprotCount: diseaseIds.length,
    sharedCount: proteins.length,
    completedAt: new Date().toISOString(),
  };
}

export function canRunSharedTargetAnalysis(record: {
  swissTarget?: IngredientSwissTargetResult;
  diseaseTargets?: IngredientDiseaseTargetResult;
}): boolean {
  return (
    collectUniqueUniprotIdsFromRecord(record).length > 0 &&
    collectDiseaseLinkedUniprotIds(record).length > 0
  );
}
