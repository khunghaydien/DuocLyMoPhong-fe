import type { NextRequest } from "next/server";
import {
  canRunPathwayAnalysis,
  runPathwayAnalysisForRecord,
} from "@/src/lib/integrations/pathway-analysis";
import type { EnrichedHerbIngredient } from "@/src/lib/integrations/pubchem";

export const maxDuration = 300;

interface RunRequestBody {
  record?: EnrichedHerbIngredient;
}

export async function POST(request: NextRequest) {
  let body: RunRequestBody;
  try {
    body = (await request.json()) as RunRequestBody;
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body.record) {
    return Response.json(
      { error: "Missing ingredient record for pathway / pharmacology analysis." },
      { status: 400 }
    );
  }

  if (!canRunPathwayAnalysis(body.record)) {
    return Response.json(
      {
        error:
          "Need STP UniProt targets and Disease (B8.1) disease-linked proteins first.",
      },
      { status: 400 }
    );
  }

  try {
    const pathwayAnalysis = await runPathwayAnalysisForRecord(body.record);
    const record: EnrichedHerbIngredient = {
      ...body.record,
      pathwayAnalysis,
    };

    return Response.json({
      record,
      stats: {
        sharedCount: pathwayAnalysis.sharedTargets.sharedCount,
        herbUniprotCount: pathwayAnalysis.sharedTargets.herbUniprotCount,
        diseaseUniprotCount:
          pathwayAnalysis.sharedTargets.diseaseUniprotCount,
        mappedCount: pathwayAnalysis.enrichment.mappedCount,
        unmappedCount: pathwayAnalysis.enrichment.unmappedUniprotIds.length,
        enrichmentTerms: pathwayAnalysis.enrichment.categories.reduce(
          (sum, c) => sum + c.termCount,
          0
        ),
        pharmacologyEffects: pathwayAnalysis.pharmacology.effects.length,
        categoryCounts: Object.fromEntries(
          pathwayAnalysis.enrichment.categories.map((c) => [
            c.category,
            c.termCount,
          ])
        ),
      },
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to run B9–B11 pathway / pharmacology analysis.",
      },
      { status: 502 }
    );
  }
}
