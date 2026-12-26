import type { NextRequest } from "next/server";
import {
  collectSwissTargetMoleculesFromRecord,
  predictSwissTargetsForRecord,
  STP_MIN_PROBABILITY,
  STP_ORGANISM,
} from "@/src/lib/integrations/swisstargetprediction";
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
      { error: "Missing ingredient record for SwissTargetPrediction." },
      { status: 400 }
    );
  }

  const molecules = collectSwissTargetMoleculesFromRecord(body.record);
  if (molecules.length === 0) {
    return Response.json(
      {
        error:
          "No SMILES available. Need parent SMILES and/or BioTransformer metabolites.",
      },
      { status: 400 }
    );
  }

  try {
    const swissTarget = await predictSwissTargetsForRecord(body.record);
    const record: EnrichedHerbIngredient = {
      ...body.record,
      swissTarget,
    };

    const errorCount = swissTarget.molecules.filter((item) => item.error).length;
    const hitCount = swissTarget.molecules.reduce(
      (sum, item) => sum + item.targets.length,
      0
    );

    return Response.json({
      record,
      stats: {
        organism: STP_ORGANISM,
        minProbability: STP_MIN_PROBABILITY,
        moleculeCount: swissTarget.molecules.length,
        parentCount: swissTarget.molecules.filter((item) => item.role === "parent")
          .length,
        metaboliteCount: swissTarget.molecules.filter(
          (item) => item.role === "metabolite"
        ).length,
        hitCount,
        errorCount,
      },
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to run SwissTargetPrediction.",
      },
      { status: 502 }
    );
  }
}
