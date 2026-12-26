import type { NextRequest } from "next/server";
import {
  collectUniqueUniprotIdsFromRecord,
  lookupDiseaseTargetsForRecord,
} from "@/src/lib/integrations/disease-targets";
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
      { error: "Missing ingredient record for disease target lookup." },
      { status: 400 }
    );
  }

  const uniprotIds = collectUniqueUniprotIdsFromRecord(body.record);
  if (uniprotIds.length === 0) {
    return Response.json(
      {
        error:
          "No UniProt IDs found. Run SwissTargetPrediction (STP) first.",
      },
      { status: 400 }
    );
  }

  try {
    const diseaseTargets = await lookupDiseaseTargetsForRecord(body.record);
    const record: EnrichedHerbIngredient = {
      ...body.record,
      diseaseTargets,
    };

    const otMatched = diseaseTargets.targets.filter(
      (item) => item.openTargets
    ).length;
    const ttdMatched = diseaseTargets.targets.filter(
      (item) => item.ttd.length > 0
    ).length;
    const errorCount = diseaseTargets.targets.filter((item) => item.error)
      .length;

    return Response.json({
      record,
      stats: {
        uniprotCount: uniprotIds.length,
        openTargetsMatched: otMatched,
        ttdMatched,
        errorCount,
      },
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to look up disease targets (Open Targets / TTD).",
      },
      { status: 502 }
    );
  }
}
