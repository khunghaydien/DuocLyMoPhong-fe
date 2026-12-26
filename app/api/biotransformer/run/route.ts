import type { NextRequest } from "next/server";
import {
  describeFilter,
  passesFilter,
} from "@/src/lib/integrations/adme";
import {
  DEFAULT_BIO_TRANSFORMER_MODES,
  mergeMetabolismResults,
  predictAllMetabolism,
  type BioTransformerMode,
} from "@/src/lib/integrations/biotransformer";
import type { EnrichedHerbIngredient } from "@/src/lib/integrations/pubchem";

export const maxDuration = 300;

interface RunRequestBody {
  record?: EnrichedHerbIngredient;
  modes?: BioTransformerMode[];
  /** Default true: reject compounds that fail OB/DL FILTER thresholds. */
  requireAdme?: boolean;
}

function resolveParentInput(record: EnrichedHerbIngredient) {
  const smiles =
    record.pubchem.smiles?.trim() ||
    record.tcmsp.smiles?.trim() ||
    record.pubchem.connectivitySmiles?.trim() ||
    "";

  const compoundId =
    record.tcmsp.molId ||
    record.tcmsp.moleculeId ||
    (record.pubchem.cid ? `CID${record.pubchem.cid}` : "unknown");

  return {
    compoundId,
    compoundName: record.tcmsp.moleculeName || compoundId,
    smiles,
  };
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
      { error: "Missing ingredient record to run through BioTransformer." },
      { status: 400 }
    );
  }

  const requireAdme = body.requireAdme !== false;
  if (
    requireAdme &&
    !passesFilter(body.record.tcmsp.ob, body.record.tcmsp.dl)
  ) {
    return Response.json(
      {
        error: `Compound failed FILTER (${describeFilter()}). OB=${body.record.tcmsp.ob ?? "n/a"}, DL=${body.record.tcmsp.dl ?? "n/a"}.`,
        code: "FILTER_FAILED",
      },
      { status: 400 }
    );
  }

  const input = resolveParentInput(body.record);
  if (!input.smiles) {
    return Response.json(
      {
        error: `Compound ${input.compoundId} has no SMILES for BioTransformer.`,
        record: {
          ...body.record,
          metabolism: {
            metabolites: [],
            errors: [
              {
                mode: "CYP450" as const,
                message: "Missing SMILES",
              },
            ],
            completedAt: new Date().toISOString(),
          },
        },
      },
      { status: 400 }
    );
  }

  const modes =
    Array.isArray(body.modes) && body.modes.length > 0
      ? body.modes
      : DEFAULT_BIO_TRANSFORMER_MODES;

  try {
    const result = await predictAllMetabolism(input, { modes });
    const metabolism = mergeMetabolismResults(
      body.record.metabolism,
      {
        metabolites: result.metabolites,
        errors: result.errors,
        completedAt: result.completedAt,
      },
      modes
    );
    const record: EnrichedHerbIngredient = {
      ...body.record,
      metabolism,
    };

    return Response.json({
      record,
      stats: {
        metaboliteCount: metabolism.metabolites.length,
        errorCount: metabolism.errors.length,
        modes,
      },
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to run BioTransformer prediction.",
      },
      { status: 502 }
    );
  }
}
