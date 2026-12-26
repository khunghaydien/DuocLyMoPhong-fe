import {
  synthesizePharmacology,
  type IngredientPharmacologyResult,
} from "./pharmacology";
import {
  canRunSharedTargetAnalysis,
  computeSharedTargetsForRecord,
  type IngredientSharedTargetsResult,
} from "./shared-targets";
import {
  enrichSharedTargetsWithString,
  type IngredientStringEnrichmentResult,
} from "./string-enrichment";
import type { IngredientDiseaseTargetResult } from "./disease-targets";
import type { IngredientStringMappingResult } from "./string-db";
import type { IngredientSwissTargetResult } from "./swisstargetprediction";

export interface IngredientPathwayAnalysis {
  /** B9.1 herb ∩ disease protein intersection */
  sharedTargets: IngredientSharedTargetsResult;
  /** B10.1–B10.5 STRING enrichment */
  enrichment: IngredientStringEnrichmentResult;
  /** B11.1 flattened STRING enrichment terms (raw API fields) */
  pharmacology: IngredientPharmacologyResult;
  completedAt: string;
}

export function canRunPathwayAnalysis(record: {
  swissTarget?: IngredientSwissTargetResult;
  diseaseTargets?: IngredientDiseaseTargetResult;
}): boolean {
  return canRunSharedTargetAnalysis(record);
}

export async function runPathwayAnalysisForRecord(record: {
  tcmsp: { moleculeName?: string | null; molId?: string | null };
  swissTarget?: IngredientSwissTargetResult;
  stringMapping?: IngredientStringMappingResult;
  diseaseTargets?: IngredientDiseaseTargetResult;
}): Promise<IngredientPathwayAnalysis> {
  if (!canRunPathwayAnalysis(record)) {
    throw new Error(
      "Need STP (herb UniProt) and Disease (B8.1) results with disease-linked proteins before Pharm (B9–B11)."
    );
  }

  const sharedTargets = computeSharedTargetsForRecord(record);
  if (sharedTargets.sharedCount === 0) {
    throw new Error(
      "B9.1 intersection is empty: no UniProt shared between herb STP targets and disease-linked proteins."
    );
  }

  const enrichment = await enrichSharedTargetsWithString(sharedTargets);
  const moleculeLabel =
    record.tcmsp.molId || record.tcmsp.moleculeName || "compound";
  const pharmacology = synthesizePharmacology({
    shared: sharedTargets,
    enrichment,
    swissTarget: record.swissTarget,
    moleculeLabel,
  });

  return {
    sharedTargets,
    enrichment,
    pharmacology,
    completedAt: new Date().toISOString(),
  };
}
