import type { NextRequest } from "next/server";
import { buildHerbExportWorkbook } from "@/src/lib/export/xlsx";
import type { EnrichedHerbIngredient } from "@/src/lib/integrations/pubchem";
import type { TcmspHerb } from "@/src/lib/integrations/tcmsp-new";

interface ExportRequestBody {
  baseUrl?: string;
  searchQuery?: string;
  herb?: TcmspHerb;
  records?: EnrichedHerbIngredient[];
}

function safeFilenameSlug(text: string): string {
  const cleaned = text
    .trim()
    .replace(/[^a-zA-Z0-9\u4e00-\u9fff_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "tcmsp-herb";
}

export async function POST(request: NextRequest) {
  let body: ExportRequestBody;
  try {
    body = (await request.json()) as ExportRequestBody;
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body.herb || !Array.isArray(body.records)) {
    return Response.json(
      { error: "Missing herb metadata or ingredient records to export." },
      { status: 400 }
    );
  }

  let workbookBuffer: Buffer;
  try {
    workbookBuffer = buildHerbExportWorkbook({
      baseUrl: body.baseUrl || "https://next.tcmsp-e.com",
      searchQuery: body.searchQuery || body.herb.herbName,
      herb: body.herb,
      records: body.records,
    });
  } catch (err) {
    const message =
      err instanceof RangeError
        ? "Export workbook is still too large after sheet splitting. Try exporting fewer compounds or clear Disease/STP results and re-run with caps."
        : err instanceof Error
          ? err.message
          : "Failed to build Excel workbook.";
    return Response.json({ error: message }, { status: 500 });
  }

  const slug = safeFilenameSlug(body.herb.herbEnName || body.herb.herbName);
  const asciiFallback = slug.replace(/[^\x20-\x7E]/g, "") || "tcmsp-herb";
  const hasMetabolism = body.records.some((row) => Boolean(row.metabolism));
  const hasAdmet = body.records.some((row) => Boolean(row.admet));
  const hasStp = body.records.some((row) => Boolean(row.swissTarget));
  const hasString = body.records.some((row) => Boolean(row.stringMapping));
  const hasDisease = body.records.some((row) => Boolean(row.diseaseTargets));
  const hasPathway = body.records.some((row) => Boolean(row.pathwayAnalysis));
  const filename = hasPathway
    ? `${asciiFallback}-tcmsp9-pubchem-admet-stp-string-disease-pharm.xlsx`
    : hasDisease
      ? `${asciiFallback}-tcmsp9-pubchem-admet-stp-string-disease.xlsx`
      : hasString
        ? `${asciiFallback}-tcmsp9-pubchem-admet-stp-string.xlsx`
        : hasStp
          ? `${asciiFallback}-tcmsp9-pubchem-admet-stp.xlsx`
          : hasAdmet
            ? `${asciiFallback}-tcmsp9-pubchem-biotransformer-admet.xlsx`
            : hasMetabolism
              ? `${asciiFallback}-tcmsp9-pubchem-biotransformer.xlsx`
              : `${asciiFallback}-tcmsp9-pubchem.xlsx`;

  return new Response(new Uint8Array(workbookBuffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
