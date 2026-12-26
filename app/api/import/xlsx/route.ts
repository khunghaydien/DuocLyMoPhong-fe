import type { NextRequest } from "next/server";
import { parseHerbExportWorkbook } from "@/src/lib/import/herb-workbook";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return Response.json(
        { error: "Missing Excel file. Upload the .xlsx exported by this app." },
        { status: 400 }
      );
    }

    const name = file.name.toLowerCase();
    if (!name.endsWith(".xlsx")) {
      return Response.json(
        { error: "Only .xlsx files exported by this app are supported." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const imported = parseHerbExportWorkbook(buffer);

    return Response.json({
      baseUrl: imported.baseUrl,
      searchQuery: imported.searchQuery,
      herb: imported.herb,
      candidateHerbs: [],
      herbPageUrl: null,
      records: imported.records,
      stats: imported.stats,
      warnings: imported.warnings,
      imported: true,
    });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to import Excel workbook.",
      },
      { status: 400 }
    );
  }
}
