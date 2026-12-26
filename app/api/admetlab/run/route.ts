import type { NextRequest } from "next/server";
import {
  collectAdmetMoleculesFromRecord,
  predictAdmetForMolecules,
} from "@/src/lib/integrations/admetlab";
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
      { error: "Missing ingredient record for ADMETlab." },
      { status: 400 }
    );
  }

  const molecules = collectAdmetMoleculesFromRecord(body.record);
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
    const admet = await predictAdmetForMolecules(molecules);
    const record: EnrichedHerbIngredient = {
      ...body.record,
      admet,
    };

    const errorCount = admet.molecules.filter((item) => item.error).length;

    return Response.json({
      record,
      stats: {
        moleculeCount: admet.molecules.length,
        parentCount: admet.molecules.filter((item) => item.role === "parent")
          .length,
        metaboliteCount: admet.molecules.filter(
          (item) => item.role === "metabolite"
        ).length,
        errorCount,
      },
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to run ADMETlab prediction.",
      },
      { status: 502 }
    );
  }
}
