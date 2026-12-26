import type { NextRequest } from "next/server";
import {
  enrichIngredientsWithPubChem,
  type EnrichedHerbIngredient,
} from "@/src/lib/integrations/pubchem";
import {
  TcmspApiError,
  authenticate,
  buildTcmspHerbPageUrl,
  findExactHerbMatch,
  getHerbDetails,
  getHerbIngredients,
  parseHerbEnNameInput,
  resolveTcmspNewBaseUrl,
  searchHerb,
  type NormalizedTcmspIngredient,
  type TcmspHerb,
  type TcmspSession,
} from "@/src/lib/integrations/tcmsp-new";
import { readServerSession } from "@/src/lib/server/session-cookie";

type HerbSearchMode = "english" | "chinese";

interface CrawlRequestBody {
  herbName?: string;
  herbId?: string;
  baseUrl?: string;
  includePubChem?: boolean;
  enrichMoleculeDetails?: boolean;
  /** english = herbEnName path; chinese = herb_list by CN first, then each herbEnName. */
  searchMode?: HerbSearchMode;
}

function herbRecordForMolecules(
  herbName: string,
  directHerbId: string,
  selectedHerb: TcmspHerb | null
): TcmspHerb | null {
  if (selectedHerb) {
    return {
      ...selectedHerb,
      herbEnName: selectedHerb.herbEnName || herbName || null,
    };
  }

  if (!herbName) return null;

  const numericId = /^\d+$/.test(directHerbId)
    ? Number.parseInt(directHerbId, 10)
    : null;

  return {
    herbId: directHerbId || herbName,
    numericId,
    herbCode: null,
    herbName,
    herbCnName: null,
    herbEnName: herbName,
    latinName: null,
    pinyinName: null,
    raw: { herb_en_name: herbName },
  };
}

function uniqueHerbsByEnName(herbs: TcmspHerb[]): TcmspHerb[] {
  const seen = new Set<string>();
  const unique: TcmspHerb[] = [];
  for (const herb of herbs) {
    const key = (herb.herbEnName || herb.herbName || herb.herbId || "")
      .trim()
      .toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(herb);
  }
  return unique;
}

async function resolveChineseCandidates(
  chineseQuery: string,
  session: TcmspSession
): Promise<TcmspHerb[]> {
  // TCMSP web search uses herbAllName for Chinese/pinyin/English text.
  // herbCnName alone is rejected by some deployments and surfaces as HTTP 500.
  const fields: Array<"herbAllName" | "herbCnName"> = [
    "herbAllName",
    "herbCnName",
  ];

  for (const field of fields) {
    try {
      const rows = await searchHerb(chineseQuery, session, {
        page: 1,
        pageSize: 20,
        searchField: field,
      });
      const unique = uniqueHerbsByEnName(rows);
      if (unique.length > 0) return unique;
    } catch {
      // Try the next field instead of failing the whole Chinese crawl.
    }
  }

  return [];
}

async function loadIngredientsForHerb(
  herb: TcmspHerb,
  session: TcmspSession,
  enrichMoleculeDetails: boolean
): Promise<NormalizedTcmspIngredient[]> {
  const herbEnName = (herb.herbEnName || herb.herbName || "").trim();
  if (!herbEnName) {
    return [];
  }

  const detailedHerb =
    herb.numericId != null && herb.herbId.trim()
      ? ((await getHerbDetails(herb.herbId, session)) ?? herb)
      : {
          ...herb,
          herbEnName,
          herbName: herb.herbName || herbEnName,
        };

  // herb_list Chinese results often omit herbId; molecules must be keyed by herb_en_name.
  const moleculeLookupId =
    detailedHerb.numericId ??
    (detailedHerb.herbId.trim() || herbEnName);

  return getHerbIngredients(
    moleculeLookupId,
    session,
    {
      enrichMoleculeDetails,
      includeSynonyms: enrichMoleculeDetails,
    },
    {
      ...detailedHerb,
      herbId: detailedHerb.herbId.trim() || herbEnName,
      herbEnName: detailedHerb.herbEnName || herbEnName,
      herbCnName: detailedHerb.herbCnName || herb.herbCnName || null,
    }
  );
}

export async function POST(request: NextRequest) {
  let body: CrawlRequestBody;
  try {
    body = (await request.json()) as CrawlRequestBody;
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const searchMode: HerbSearchMode =
    body.searchMode === "chinese" ? "chinese" : "english";
  const rawQuery = (body.herbName || "").trim();
  const herbName =
    searchMode === "english" ? parseHerbEnNameInput(rawQuery) : rawQuery;
  const directHerbId = (body.herbId || "").trim();
  if (!herbName && !directHerbId) {
    return Response.json(
      { error: "Please enter a herb name or Herb ID to search in TCMSP 9.0.1." },
      { status: 400 }
    );
  }

  try {
    const storedSession = await readServerSession();
    const { baseUrl } = resolveTcmspNewBaseUrl(
      body.baseUrl || storedSession?.baseUrl
    );

    const session: TcmspSession = storedSession
      ? { ...storedSession, baseUrl }
      : await authenticate({ baseUrl });

    let selectedHerb: TcmspHerb | null = null;
    let candidateHerbs: TcmspHerb[] = [];
    let resolvedEnglishName = herbName;

    if (searchMode === "chinese" && herbName) {
      candidateHerbs = await resolveChineseCandidates(herbName, session);

      if (candidateHerbs.length === 0) {
        return Response.json(
          {
            error: `No matching herb found in TCMSP 9.0.1 herb_list for Chinese name "${herbName}".`,
            candidateHerbs,
            herbPageUrl: null,
          },
          { status: 404 }
        );
      }

      const exactCn = candidateHerbs.filter(
        (h) =>
          h.herbCnName?.trim().replace(/\s+/g, " ").toLowerCase() ===
          herbName.trim().replace(/\s+/g, " ").toLowerCase()
      );
      const herbsToCrawl =
        exactCn.length > 0 ? uniqueHerbsByEnName(exactCn) : candidateHerbs;

      // Chinese path: resolve herbEnName from herb_list, then crawl each English name.
      const enrichMoleculeDetails = body.enrichMoleculeDetails !== false;
      const allIngredients: NormalizedTcmspIngredient[] = [];
      const crawledHerbs: TcmspHerb[] = [];

      for (const herb of herbsToCrawl) {
        const enName = (herb.herbEnName || herb.herbName || "").trim();
        if (!enName) continue;
        crawledHerbs.push(herb);
        const ingredients = await loadIngredientsForHerb(
          herb,
          session,
          enrichMoleculeDetails
        );
        allIngredients.push(...ingredients);
      }

      if (allIngredients.length === 0) {
        return Response.json(
          {
            error: `herb_list matched ${herbsToCrawl.length} herb(s) for "${herbName}", but no ingredients were returned.`,
            candidateHerbs,
            herbPageUrl: herbsToCrawl[0]?.herbEnName
              ? buildTcmspHerbPageUrl(baseUrl, herbsToCrawl[0].herbEnName)
              : null,
          },
          { status: 404 }
        );
      }

      const primaryHerb = crawledHerbs[0];
      if (!primaryHerb) {
        return Response.json(
          {
            error: `herb_list matched herbs for "${herbName}", but none had a usable herbEnName.`,
            candidateHerbs,
            herbPageUrl: null,
          },
          { status: 404 }
        );
      }

      const detailedHerb: TcmspHerb = {
        ...primaryHerb,
        herbId: primaryHerb.herbId.trim() || primaryHerb.herbEnName || herbName,
        herbCnName: primaryHerb.herbCnName || herbName,
        herbEnName: primaryHerb.herbEnName || primaryHerb.herbName,
        herbName:
          primaryHerb.herbName ||
          primaryHerb.herbEnName ||
          primaryHerb.herbCnName ||
          herbName,
      };
      const herbPageUrl = detailedHerb.herbEnName
        ? buildTcmspHerbPageUrl(baseUrl, detailedHerb.herbEnName)
        : null;

      let enrichedRecords: EnrichedHerbIngredient[];
      if (body.includePubChem === false) {
        enrichedRecords = allIngredients.map((tcmsp) => ({
          tcmsp,
          pubchem: {
            matched: false,
            cid: tcmsp.pubchemCid ? Number(tcmsp.pubchemCid) : null,
            smiles: tcmsp.smiles,
            connectivitySmiles: null,
            inchi: null,
            inchikey: tcmsp.inchikey,
            molecularFormula: tcmsp.formula,
            molecularWeight: tcmsp.mw,
            iupacName: null,
            queryMethod: "none",
            queryValue: null,
            ambiguous: false,
            candidateCount: 0,
            candidateCids: [],
            validationStatus: "not_found",
            validationNotes: "PubChem lookup skipped by user setting.",
          },
        }));
      } else {
        enrichedRecords = await enrichIngredientsWithPubChem(allIngredients);
      }

      const stats = {
        totalIngredients: enrichedRecords.length,
        pubchemMatched: enrichedRecords.filter((r) => r.pubchem.matched).length,
        ambiguousMatches: enrichedRecords.filter((r) => r.pubchem.ambiguous)
          .length,
        notFound: enrichedRecords.filter((r) => !r.pubchem.matched).length,
        withSmiles: enrichedRecords.filter((r) =>
          Boolean(r.pubchem.smiles || r.tcmsp.smiles)
        ).length,
      };

      return Response.json({
        baseUrl: session.baseUrl,
        herb: detailedHerb,
        candidateHerbs,
        crawledHerbs,
        searchMode,
        herbPageUrl,
        records: enrichedRecords,
        stats,
      });
    }

    // English / direct herbId path
    if (directHerbId && !herbName) {
      selectedHerb = await getHerbDetails(directHerbId, session);
    } else if (herbName) {
      try {
        candidateHerbs = await searchHerb(herbName, session, {
          page: 1,
          pageSize: 20,
          searchField: "herbEnName",
        });
        if (candidateHerbs.length === 0) {
          candidateHerbs = await searchHerb(herbName, session, {
            page: 1,
            pageSize: 20,
            searchField: "herbAllName",
          });
        }
        selectedHerb = findExactHerbMatch(candidateHerbs, herbName);
      } catch {
        candidateHerbs = [];
        selectedHerb = null;
      }
    }

    if (!selectedHerb && directHerbId) {
      selectedHerb = await getHerbDetails(directHerbId, session);
    }

    const herbForMolecules = herbRecordForMolecules(
      resolvedEnglishName,
      directHerbId,
      selectedHerb
    );

    if (!herbForMolecules) {
      return Response.json(
        {
          error: `No matching herb found in TCMSP 9.0.1 for "${herbName || directHerbId}".`,
          candidateHerbs,
          herbPageUrl: herbName
            ? buildTcmspHerbPageUrl(baseUrl, herbName)
            : null,
        },
        { status: 404 }
      );
    }

    const herbPageUrl = (herbForMolecules.herbEnName || herbName)
      ? buildTcmspHerbPageUrl(
          baseUrl,
          herbForMolecules.herbEnName || herbName
        )
      : null;

    const detailedHerb =
      herbForMolecules.numericId != null
        ? ((await getHerbDetails(herbForMolecules.herbId, session)) ??
          herbForMolecules)
        : herbForMolecules;

    const normalizedIngredients = await getHerbIngredients(
      detailedHerb.numericId ?? detailedHerb.herbId,
      session,
      {
        enrichMoleculeDetails: body.enrichMoleculeDetails !== false,
        includeSynonyms: body.enrichMoleculeDetails !== false,
      },
      {
        ...detailedHerb,
        herbEnName: detailedHerb.herbEnName || herbName || null,
      }
    );

    if (normalizedIngredients.length === 0) {
      if (!selectedHerb && candidateHerbs.length > 1) {
        return Response.json(
          {
            error: "Confirm the matching herb before retrieving its molecules.",
            code: "HERB_SELECTION_REQUIRED",
            candidateHerbs,
            herbPageUrl,
          },
          { status: 409 }
        );
      }

      return Response.json(
        {
          error: `No ingredients found in TCMSP 9.0.1 for "${herbName || directHerbId}".`,
          candidateHerbs,
          herbPageUrl,
        },
        { status: 404 }
      );
    }

    let enrichedRecords: EnrichedHerbIngredient[];
    if (body.includePubChem === false) {
      enrichedRecords = normalizedIngredients.map((tcmsp) => ({
        tcmsp,
        pubchem: {
          matched: false,
          cid: tcmsp.pubchemCid ? Number(tcmsp.pubchemCid) : null,
          smiles: tcmsp.smiles,
          connectivitySmiles: null,
          inchi: null,
          inchikey: tcmsp.inchikey,
          molecularFormula: tcmsp.formula,
          molecularWeight: tcmsp.mw,
          iupacName: null,
          queryMethod: "none",
          queryValue: null,
          ambiguous: false,
          candidateCount: 0,
          candidateCids: [],
          validationStatus: "not_found",
          validationNotes: "PubChem lookup skipped by user setting.",
        },
      }));
    } else {
      enrichedRecords = await enrichIngredientsWithPubChem(
        normalizedIngredients
      );
    }

    const stats = {
      totalIngredients: enrichedRecords.length,
      pubchemMatched: enrichedRecords.filter((r) => r.pubchem.matched).length,
      ambiguousMatches: enrichedRecords.filter((r) => r.pubchem.ambiguous)
        .length,
      notFound: enrichedRecords.filter((r) => !r.pubchem.matched).length,
      withSmiles: enrichedRecords.filter((r) =>
        Boolean(r.pubchem.smiles || r.tcmsp.smiles)
      ).length,
    };

    return Response.json({
      baseUrl: session.baseUrl,
      herb: detailedHerb,
      candidateHerbs,
      searchMode,
      herbPageUrl,
      records: enrichedRecords,
      stats,
    });
  } catch (err) {
    if (err instanceof TcmspApiError) {
      const status =
        err.code === "AUTH_REQUIRED"
          ? 401
          : err.code === "PERMISSION_DENIED"
            ? 403
            : err.code === "NOT_FOUND"
              ? 404
              : err.code === "NETWORK_ERROR"
                ? 502
                : 500;
      return Response.json(
        {
          error: err.message,
          code: err.code,
        },
        { status }
      );
    }

    console.error("[tcmsp/crawl]", err);
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to crawl herb and PubChem data.",
      },
      { status: 500 }
    );
  }
}
