import type { NextRequest } from "next/server";
import {
  collectUniqueUniprotIdsFromRecord,
  mapStringTargetsForRecord,
  STRING_SPECIES,
} from "@/src/lib/integrations/string-db";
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
      { error: "Missing ingredient record for STRING mapping." },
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
    const stringMapping = await mapStringTargetsForRecord(body.record);
    const record: EnrichedHerbIngredient = {
      ...body.record,
      stringMapping,
    };

    const mappedCount = stringMapping.mappings.filter(
      (item) => item.preferredName && !item.error
    ).length;
    const errorCount = stringMapping.mappings.filter((item) => item.error)
      .length;

    return Response.json({
      record,
      stats: {
        species: STRING_SPECIES,
        uniprotCount: uniprotIds.length,
        mappedCount,
        errorCount,
      },
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to run STRING preferredName mapping.",
      },
      { status: 502 }
    );
  }
}
