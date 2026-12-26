import type {
  IngredientStringEnrichmentResult,
  StringEnrichmentTerm,
} from "./string-enrichment";
import type { IngredientSharedTargetsResult } from "./shared-targets";
import type { IngredientSwissTargetResult } from "./swisstargetprediction";

/**
 * One row = one STRING enrichment term (raw API fields).
 * No invented evidence score / level / narrative notes.
 */
export interface PharmacologyEffectRow {
  /** Exact enrichment/disease description from STRING. */
  effectName: string;
  /** STRING category (KEGG, Process, Function, Component, DISEASES). */
  effectGroup: string;
  /** Disease names already linked to the term's UniProt IDs (Open Targets / TTD). */
  relatedDiseases: string[];
  pathways: string[];
  biologicalProcesses: string[];
  molecularFunctions: string[];
  cellularComponents: string[];
  targetUniprotIds: string[];
  targetPreferredNames: string[];
  /** Raw preferredNames from STRING enrichment row. */
  stringPreferredNames: string[];
  /** Raw inputGenes from STRING enrichment row. */
  stringInputGenes: string[];
  compounds: string[];
  dataSources: string[];
  termId?: string;
  fdr?: number;
  pValue?: number;
  geneCount?: number;
  backgroundGeneCount?: number;
  /**
   * @deprecated Kept for older Excel imports only — always empty for new runs.
   */
  evidenceLevel?: "confirmed" | "potential" | "insufficient";
  /** @deprecated Always 0 for new runs. */
  evidenceScore?: number;
  /** @deprecated Always empty for new runs. */
  evidenceNotes?: string;
  /** @deprecated Removed — was a computed mean. */
  meanStpProbability?: number;
}

export type PharmacologyEvidenceLevel = NonNullable<
  PharmacologyEffectRow["evidenceLevel"]
>;

export interface IngredientPharmacologyResult {
  effects: PharmacologyEffectRow[];
  sharedProteinCount: number;
  enrichmentTermCount: number;
  completedAt: string;
}

const CATEGORY_LABEL: Record<string, string> = {
  KEGG: "KEGG",
  Process: "Biological Process",
  Function: "Molecular Function",
  Component: "Cellular Component",
  DISEASES: "DISEASES",
};

function compoundsForUniprots(
  uniprotIds: string[],
  swissTarget: IngredientSwissTargetResult | undefined,
  moleculeLabel: string
): string[] {
  if (!swissTarget) return moleculeLabel ? [moleculeLabel] : [];
  const wanted = new Set(uniprotIds.map((id) => id.toUpperCase()));
  const found = new Set<string>();
  for (const molecule of swissTarget.molecules) {
    const has = molecule.targets.some((t) =>
      wanted.has((t.uniprotId || "").trim().toUpperCase())
    );
    if (!has) continue;
    const label =
      molecule.label?.trim() || moleculeLabel || molecule.role;
    if (label) found.add(label);
  }
  if (found.size === 0 && moleculeLabel) found.add(moleculeLabel);
  return [...found];
}

function resolveTermUniprots(
  term: StringEnrichmentTerm,
  shared: IngredientSharedTargetsResult
): string[] {
  if (term.relatedUniprotIds.length > 0) {
    return term.relatedUniprotIds.map((id) => id.toUpperCase());
  }
  return shared.proteins
    .filter((p) =>
      term.preferredNames.some(
        (n) =>
          n.toUpperCase() === (p.preferredName || "").toUpperCase() ||
          n.toUpperCase() === (p.herbGeneName || "").toUpperCase()
      )
    )
    .map((p) => p.uniprotId.toUpperCase());
}

/**
 * B11.1 — flatten every STRING enrichment term as returned by the API.
 * Joins UniProt / disease names already fetched in B8–B9; does not invent scores.
 */
export function synthesizePharmacology(params: {
  shared: IngredientSharedTargetsResult;
  enrichment: IngredientStringEnrichmentResult;
  swissTarget?: IngredientSwissTargetResult;
  moleculeLabel: string;
}): IngredientPharmacologyResult {
  const { shared, enrichment, swissTarget, moleculeLabel } = params;
  const preferredByUniprot = new Map(
    shared.proteins.map((p) => [
      p.uniprotId.toUpperCase(),
      p.preferredName || p.herbGeneName || p.uniprotId,
    ])
  );
  const diseaseByUniprot = new Map(
    shared.proteins.map((p) => [p.uniprotId.toUpperCase(), p.diseaseNames])
  );

  const effects: PharmacologyEffectRow[] = [];

  for (const category of enrichment.categories) {
    for (const term of category.terms) {
      const exactName = (term.description || term.term).trim();
      if (!exactName) continue;

      const uniprotIds = resolveTermUniprots(term, shared);
      const label = `${term.term}: ${term.description}`;
      const preferredNames = uniprotIds.map(
        (id) => preferredByUniprot.get(id) || id
      );
      const relatedDiseases = [
        ...new Set(
          uniprotIds.flatMap((id) => diseaseByUniprot.get(id) ?? [])
        ),
      ];
      if (category.category === "DISEASES" && term.description) {
        relatedDiseases.unshift(term.description);
      }

      effects.push({
        effectName: exactName,
        effectGroup: CATEGORY_LABEL[category.category] || category.category,
        relatedDiseases: [...new Set(relatedDiseases)],
        pathways: category.category === "KEGG" ? [label] : [],
        biologicalProcesses: category.category === "Process" ? [label] : [],
        molecularFunctions: category.category === "Function" ? [label] : [],
        cellularComponents: category.category === "Component" ? [label] : [],
        targetUniprotIds: [...uniprotIds].sort(),
        targetPreferredNames: preferredNames,
        stringPreferredNames: [...term.preferredNames],
        stringInputGenes: [...(term.inputGenes ?? [])],
        compounds: compoundsForUniprots(uniprotIds, swissTarget, moleculeLabel),
        dataSources: ["STRING enrichment", category.category],
        termId: term.term || undefined,
        fdr: term.fdr,
        pValue: term.pValue,
        geneCount: term.numberOfGenes,
        backgroundGeneCount: term.numberOfGenesInBackground,
        evidenceLevel: undefined,
        evidenceScore: undefined,
        evidenceNotes: "",
        meanStpProbability: undefined,
      });
    }
  }

  // Order by STRING FDR (API metric), then term id — no invented ranking score.
  effects.sort((a, b) => {
    const fa = typeof a.fdr === "number" ? a.fdr : Number.POSITIVE_INFINITY;
    const fb = typeof b.fdr === "number" ? b.fdr : Number.POSITIVE_INFINITY;
    return fa - fb || (a.termId || "").localeCompare(b.termId || "");
  });

  return {
    effects,
    sharedProteinCount: shared.sharedCount,
    enrichmentTermCount: enrichment.categories.reduce(
      (sum, c) => sum + c.termCount,
      0
    ),
    completedAt: new Date().toISOString(),
  };
}

/** Strip "termId: description" → description for card display. */
export function stripEnrichmentTermLabel(label: string): string {
  const idx = label.indexOf(": ");
  if (idx < 0) return label.trim();
  const rest = label.slice(idx + 2).trim();
  return rest || label.trim();
}

/** Pathway / Biological Process line for the final result card. */
export function formatPharmacologyPathwayLine(
  effect: PharmacologyEffectRow,
  limit = 3
): string {
  const parts = [
    ...effect.pathways.map(stripEnrichmentTermLabel),
    ...effect.biologicalProcesses.map(stripEnrichmentTermLabel),
  ].filter(Boolean);
  if (parts.length === 0 && effect.effectName) {
    return effect.effectName;
  }
  const unique = [...new Set(parts)];
  if (unique.length === 0) return "—";
  return unique.slice(0, limit).join(" · ");
}

/** Predicted target genes/proteins for the card (preferredName first). */
export function formatPharmacologyTargetLine(
  effect: PharmacologyEffectRow,
  limit = 8
): string {
  const names = effect.targetPreferredNames
    .map((n) => n.trim())
    .filter(Boolean);
  if (names.length === 0) {
    return effect.targetUniprotIds.slice(0, limit).join(" · ") || "—";
  }
  return [...new Set(names)].slice(0, limit).join(" · ");
}

export function formatPharmacologyCompoundLine(
  effect: PharmacologyEffectRow,
  fallbackName?: string
): string {
  const names = effect.compounds.map((c) => c.trim()).filter(Boolean);
  if (names.length > 0) return [...new Set(names)].join(" · ");
  return fallbackName?.trim() || "—";
}

/** Enrichment term text only (raw STRING description). */
export function formatPharmacologyHypothesisLine(
  effect: PharmacologyEffectRow
): string {
  return effect.effectName.trim() || "—";
}

/** Raw STRING metrics only — no invented score/level. */
export function formatPharmacologyMetricsLine(
  effect: PharmacologyEffectRow
): string {
  const parts: string[] = [];
  if (effect.termId) parts.push(`term ${effect.termId}`);
  if (typeof effect.fdr === "number" && Number.isFinite(effect.fdr)) {
    parts.push(`FDR ${effect.fdr.toExponential(2)}`);
  }
  if (typeof effect.pValue === "number" && Number.isFinite(effect.pValue)) {
    parts.push(`p ${effect.pValue.toExponential(2)}`);
  }
  if (typeof effect.geneCount === "number") {
    const bg =
      typeof effect.backgroundGeneCount === "number"
        ? `/${effect.backgroundGeneCount}`
        : "";
    parts.push(`genes ${effect.geneCount}${bg}`);
  }
  return parts.length ? parts.join(" · ") : "—";
}

/** Short blurb from top enrichment terms by STRING FDR. */
export function summarizePharmacologyEffects(
  result: IngredientPharmacologyResult
): string {
  const top = result.effects.slice(0, 5);
  if (top.length === 0) {
    return "No STRING enrichment terms returned.";
  }
  return top
    .map((e) => {
      const fdr =
        typeof e.fdr === "number" ? ` (FDR ${e.fdr.toExponential(2)})` : "";
      return `${e.effectName}${fdr}`;
    })
    .join(" · ");
}

/**
 * Prefer live flatten from STRING enrichment terms (exact descriptions + API metrics).
 */
export function resolvePharmacologyFromEvidence(params: {
  shared: IngredientSharedTargetsResult;
  enrichment: IngredientStringEnrichmentResult;
  swissTarget?: IngredientSwissTargetResult;
  moleculeLabel: string;
  stored?: IngredientPharmacologyResult | null;
}): IngredientPharmacologyResult {
  const termCount = params.enrichment.categories.reduce(
    (sum, c) => sum + c.terms.length,
    0
  );
  if (termCount > 0) {
    return synthesizePharmacology({
      shared: params.shared,
      enrichment: params.enrichment,
      swissTarget: params.swissTarget,
      moleculeLabel: params.moleculeLabel,
    });
  }
  return (
    params.stored ?? {
      effects: [],
      sharedProteinCount: params.shared.sharedCount,
      enrichmentTermCount: 0,
      completedAt: new Date().toISOString(),
    }
  );
}
