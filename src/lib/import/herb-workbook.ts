import {
  ADMET_SELECTED_FIELDS,
  type AdmetEndpointValue,
  type AdmetMoleculeResult,
  type AdmetSelectedFieldId,
  type IngredientAdmetResult,
} from "../integrations/admetlab";
import type { BioTransformerMode } from "../integrations/biotransformer";
import type {
  DiseaseTargetHit,
  IngredientDiseaseTargetResult,
  TtdDiseaseHit,
  TtdProteinInfo,
} from "../integrations/disease-targets";
import type { IngredientPathwayAnalysis } from "../integrations/pathway-analysis";
import type {
  PharmacologyEffectRow,
} from "../integrations/pharmacology";
import type { SharedTargetProtein } from "../integrations/shared-targets";
import {
  ENRICHMENT_CATEGORY_LABELS,
  STRING_ENRICHMENT_CATEGORIES,
  type StringEnrichmentCategory,
  type StringEnrichmentTerm,
} from "../integrations/string-enrichment";
import type {
  EnrichedHerbIngredient,
  IngredientMetabolism,
  PubChemLookupResult,
  PubChemQueryMethod,
  PubChemValidationStatus,
} from "../integrations/pubchem";
import {
  STRING_SPECIES,
  type IngredientStringMappingResult,
  type StringMappingHit,
} from "../integrations/string-db";
import {
  STP_ORGANISM,
  type IngredientSwissTargetResult,
  type SwissTargetHit,
  type SwissTargetMoleculeResult,
} from "../integrations/swisstargetprediction";
import type {
  NormalizedTcmspIngredient,
  TcmspHerb,
} from "../integrations/tcmsp-new";
import { readWorkbookSheets, sheetToObjects } from "./xlsx-reader";

export interface ImportedHerbWorkbook {
  baseUrl: string;
  searchQuery: string;
  herb: TcmspHerb;
  records: EnrichedHerbIngredient[];
  stats: {
    totalIngredients: number;
    pubchemMatched: number;
    ambiguousMatches: number;
    notFound: number;
    withSmiles: number;
  };
  warnings: string[];
}

const BIO_MODES: BioTransformerMode[] = ["CYP450", "PHASEII", "HGUT"];

function cell(row: Record<string, string>, key: string): string {
  return (row[key] ?? "").trim();
}

function cellAny(row: Record<string, string>, ...keys: string[]): string {
  for (const key of keys) {
    const value = cell(row, key);
    if (value) return value;
  }
  return "";
}

function asNumber(value: string): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function asYes(value: string): boolean {
  return /^(yes|true|1)$/i.test(value.trim());
}

function splitLines(value: string): string[] {
  if (!value) return [];
  return value
    .split(/\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function recordKeyFromParts(moleculeId: string, molId: string): string {
  return `${moleculeId}:${molId}`;
}

function parseDecision(raw: string): number | string | null {
  if (!raw) return null;
  if (raw === "pass" || raw === "0") return 0;
  if (raw === "warning" || raw === "-1") return -1;
  if (raw === "danger" || raw === "1") return 1;
  const n = Number(raw);
  return Number.isFinite(n) ? n : raw;
}

function parseCypList(raw: string): AdmetEndpointValue[] {
  if (!raw) return [];
  return raw
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(/^([^=]+)=(.+?)(?:\(([^)]*)\))?$/);
      if (!match) {
        return {
          name: part,
          display: part,
          value: null,
          decision: null,
        };
      }
      const name = match[1].trim();
      const valueRaw = match[2].trim();
      const decisionRaw = (match[3] ?? "").trim();
      const num = Number(valueRaw);
      return {
        name,
        display: name,
        value: Number.isFinite(num) ? num : valueRaw,
        decision:
          decisionRaw && decisionRaw !== "-"
            ? parseDecision(decisionRaw)
            : null,
      };
    });
}

function buildMetabolitesFromRow(
  row: Record<string, string>
): IngredientMetabolism | undefined {
  const metabolites = [];
  const completedModes: BioTransformerMode[] = [];
  const parentSmiles = cell(row, "Parent SMILES Used") || cell(row, "PubChem SMILES") || cell(row, "TCMSP SMILES");
  const parentId = cell(row, "MOL_ID") || cell(row, "Molecule ID") || "unknown";
  const parentName = cell(row, "Molecule Name") || parentId;

  for (const mode of BIO_MODES) {
    const smilesList = splitLines(cell(row, `${mode} Metabolite SMILES`));
    const names = splitLines(cell(row, `${mode} Metabolite Names`));
    const enzymes = splitLines(cell(row, `${mode} Enzymes`));
    const transforms = splitLines(cell(row, `${mode} Transformations`));

    if (smilesList.length === 0) continue;
    completedModes.push(mode);

    for (let i = 0; i < smilesList.length; i++) {
      metabolites.push({
        parentCompoundId: parentId,
        parentCompoundName: parentName,
        parentSmiles,
        metaboliteSmiles: smilesList[i],
        metaboliteName: names[i] || null,
        enzyme: enzymes[i] || null,
        transformationType: transforms[i] || null,
        source: mode,
        raw: { imported: true, mode, index: i },
      });
    }
  }

  const errors = splitLines(cell(row, "BioTransformer Errors")).map((line) => {
    const match = line.match(/^(CYP450|PHASEII|HGUT)\s*:\s*(.+)$/i);
    if (match) {
      const normalized = match[1].toUpperCase() as BioTransformerMode;
      const mode: BioTransformerMode =
        normalized === "PHASEII"
          ? "PHASEII"
          : normalized === "HGUT"
            ? "HGUT"
            : "CYP450";
      if (!completedModes.includes(mode)) {
        completedModes.push(mode);
      }
      return { mode, message: match[2].trim() };
    }
    return { mode: "CYP450" as BioTransformerMode, message: line };
  });

  const completedAt = cell(row, "BioTransformer Completed At");
  if (metabolites.length === 0 && errors.length === 0 && !completedAt) {
    return undefined;
  }

  return {
    metabolites,
    errors,
    completedModes: [...new Set(completedModes)],
    completedAt: completedAt || new Date().toISOString(),
  };
}

function buildPubChem(row: Record<string, string>): PubChemLookupResult {
  const cid = asNumber(cell(row, "PubChem CID"));
  const smiles = cell(row, "PubChem SMILES") || null;
  const connectivitySmiles = cell(row, "PubChem ConnectivitySMILES") || null;
  const validationStatus = (cell(row, "Validation Status") ||
    "not_found") as PubChemValidationStatus;
  const queryMethod = (cell(row, "PubChem Query Method") ||
    "none") as PubChemQueryMethod;

  return {
    matched: Boolean(cid || smiles),
    cid,
    smiles,
    connectivitySmiles,
    inchi: cell(row, "PubChem InChI") || null,
    inchikey: cell(row, "PubChem InChIKey") || null,
    molecularFormula: cell(row, "PubChem Formula") || null,
    molecularWeight: asNumber(cell(row, "PubChem MW")),
    iupacName: cell(row, "PubChem IUPAC Name") || null,
    queryMethod,
    queryValue: null,
    ambiguous: asYes(cell(row, "Ambiguous Match")),
    candidateCount: splitLines(cell(row, "Candidate CIDs").replace(/,/g, "\n"))
      .length,
    candidateCids: cell(row, "Candidate CIDs")
      .split(/[,\s]+/)
      .map((part) => Number(part))
      .filter((n) => Number.isFinite(n)),
    validationStatus,
    validationNotes: cell(row, "Validation Notes") || "Imported from Excel",
  };
}

function buildTcmsp(
  row: Record<string, string>,
  herb: TcmspHerb
): NormalizedTcmspIngredient {
  const moleculeId =
    cell(row, "Molecule ID") || cell(row, "MOL_ID") || `import-${Math.random()}`;
  const molId = cell(row, "MOL_ID") || null;
  const moleculeName = cell(row, "Molecule Name") || molId || moleculeId;

  return {
    herbId: cell(row, "Herb ID") || herb.herbId,
    herbName: cell(row, "Herb Name") || herb.herbName,
    herbCnName: cell(row, "Herb Chinese Name") || herb.herbCnName,
    herbEnName: herb.herbEnName,
    latinName: cell(row, "Herb Latin Name") || herb.latinName,
    moleculeId,
    molId,
    moleculeName,
    displayName: moleculeName,
    synonyms: cell(row, "Synonyms")
      ? cell(row, "Synonyms")
          .split("|")
          .map((s) => s.trim())
          .filter(Boolean)
      : [],
    ob: asNumber(cell(row, "OB (%)")),
    dl: asNumber(cell(row, "DL")),
    mw: asNumber(cell(row, "MW")),
    alogp: asNumber(cell(row, "AlogP")),
    hdon: asNumber(cell(row, "Hdon")),
    hacc: asNumber(cell(row, "Hacc")),
    caco2: asNumber(cell(row, "Caco-2")),
    bbb: asNumber(cell(row, "BBB")),
    fasa: asNumber(cell(row, "FASA-")),
    tpsa: asNumber(cell(row, "TPSA")),
    rbn: asNumber(cell(row, "RBN")),
    halflife: asNumber(cell(row, "HL")),
    inchikey: cell(row, "TCMSP InChIKey") || null,
    pubchemCid: cell(row, "TCMSP PubChem CID") || null,
    cas: cell(row, "CAS") || null,
    smiles: cell(row, "TCMSP SMILES") || null,
    formula: cell(row, "TCMSP Formula") || null,
    structurePngUrl: null,
    structureMol2Url: null,
    additionalProperties: { importedFromExcel: true },
    raw: { importedFromExcel: true },
  };
}

function summaryMap(rows: string[][]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const row of rows) {
    const key = (row[0] ?? "").trim();
    if (!key || key === "Field") continue;
    map[key] = (row[1] ?? "").trim();
  }
  return map;
}

function attachAdmet(
  records: EnrichedHerbIngredient[],
  admetRows: Array<Record<string, string>>,
  warnings: string[]
) {
  if (admetRows.length === 0) return;

  const byKey = new Map<string, AdmetMoleculeResult[]>();

  for (const row of admetRows) {
    const moleculeId = cell(row, "Molecule ID");
    const molId = cell(row, "MOL_ID");
    if (!moleculeId && !molId) continue;
    const key = recordKeyFromParts(moleculeId, molId);
    const roleRaw = cell(row, "Role").toLowerCase();
    const role: "parent" | "metabolite" =
      roleRaw === "metabolite" ? "metabolite" : "parent";

    const selected: Partial<Record<AdmetSelectedFieldId, AdmetEndpointValue>> =
      {};
    for (const field of ADMET_SELECTED_FIELDS) {
      const value = cell(row, field.id);
      const decision = cell(row, `${field.id} Decision`);
      if (!value && !decision) continue;
      const num = Number(value);
      selected[field.id] = {
        name: field.id,
        display: field.id,
        value: value ? (Number.isFinite(num) ? num : value) : null,
        decision: parseDecision(decision),
      };
    }

    const molecule: AdmetMoleculeResult = {
      role,
      smiles: cell(row, "SMILES"),
      label: cell(row, "Label") || cell(row, "Molecule Name") || moleculeId,
      source: cell(row, "Source") || undefined,
      selected,
      cypInhibitors: parseCypList(cell(row, "CYPinh")),
      cypSubstrates: parseCypList(cell(row, "CYPsub")),
      error: cell(row, "Error") || undefined,
      completedAt: cell(row, "ADMET Completed At") || new Date().toISOString(),
    };

    const list = byKey.get(key) ?? [];
    list.push(molecule);
    byKey.set(key, list);
  }

  let attached = 0;
  for (const record of records) {
    const key = recordKeyFromParts(
      record.tcmsp.moleculeId,
      record.tcmsp.molId ?? ""
    );
    const molecules = byKey.get(key);
    if (!molecules?.length) continue;
    const admet: IngredientAdmetResult = {
      molecules,
      completedAt:
        molecules.find((m) => m.completedAt)?.completedAt ||
        new Date().toISOString(),
    };
    record.admet = admet;
    attached += 1;
  }

  if (attached === 0 && admetRows.length > 0) {
    warnings.push(
      "ADMETlab sheet was found but could not be matched to ingredient rows."
    );
  }
}

function attachSwissTarget(
  records: EnrichedHerbIngredient[],
  stpRows: Array<Record<string, string>>,
  warnings: string[]
) {
  if (stpRows.length === 0) return;

  const byKey = new Map<string, Map<string, SwissTargetMoleculeResult>>();

  for (const row of stpRows) {
    const moleculeId = cell(row, "Molecule ID");
    const molId = cell(row, "MOL_ID");
    if (!moleculeId && !molId) continue;
    const key = recordKeyFromParts(moleculeId, molId);
    const roleRaw = cell(row, "Role").toLowerCase();
    const role: "parent" | "metabolite" =
      roleRaw === "metabolite" ? "metabolite" : "parent";
    const smiles = cell(row, "SMILES");
    const source = cell(row, "Metabolism Source") || undefined;
    const parentCompoundId =
      cell(row, "Parent Compound ID") || molId || moleculeId || "unknown";
    const metaboliteId = cell(row, "Metabolite ID") || null;
    const moleculeKey = [
      role,
      smiles,
      source ?? "",
      parentCompoundId,
      metaboliteId ?? "",
    ].join("|");

    const moleculeMap = byKey.get(key) ?? new Map();
    let molecule = moleculeMap.get(moleculeKey);
    if (!molecule) {
      molecule = {
        role,
        smiles,
        label:
          cell(row, "Molecule Name") ||
          molId ||
          moleculeId ||
          (role === "parent" ? "Parent" : "Metabolite"),
        source,
        parentCompoundId,
        metaboliteId,
        jobId: cell(row, "STP Job ID") || undefined,
        targets: [],
        error: cell(row, "Error") || undefined,
        completedAt:
          cell(row, "STP Completed At") || new Date().toISOString(),
      };
      moleculeMap.set(moleculeKey, molecule);
      byKey.set(key, moleculeMap);
    }

    const probabilityRaw = cellAny(
      row,
      "Probability",
      "Probability / Similarity Score"
    );
    const probability = asNumber(probabilityRaw);
    const uniprotId = cellAny(row, "Uniprot ID", "UniProt ID");
    const proteinName = cellAny(row, "Target", "Protein Name");
    const geneName = cellAny(row, "Common name", "Gene Name");
    const knownActives = cellAny(
      row,
      "Known actives",
      "Known actives (3D/2D)",
      "Known Actives"
    );
    const evidenceType = cell(row, "Evidence Type");
    const isNoHitNote = /no targets/i.test(evidenceType);

    if (
      probability !== null &&
      !isNoHitNote &&
      (uniprotId || proteinName || geneName)
    ) {
      const hit: SwissTargetHit = {
        proteinName,
        geneName,
        uniprotId,
        chemblId: cell(row, "ChEMBL ID") || null,
        targetClass: cell(row, "Target Class") || null,
        probability,
        knownActives: knownActives || null,
        predictionSource:
          cell(row, "Prediction Source") || "SwissTargetPrediction",
        evidenceType: evidenceType || knownActives || null,
      };
      molecule.targets.push(hit);
    }

    const error = cell(row, "Error");
    if (error) molecule.error = error;
    const jobId = cell(row, "STP Job ID");
    if (jobId) molecule.jobId = jobId;
    const completedAt = cell(row, "STP Completed At");
    if (completedAt) molecule.completedAt = completedAt;
  }

  let attached = 0;
  for (const record of records) {
    const key = recordKeyFromParts(
      record.tcmsp.moleculeId,
      record.tcmsp.molId ?? ""
    );
    const moleculeMap = byKey.get(key);
    if (!moleculeMap?.size) continue;
    const molecules = [...moleculeMap.values()];
    const swissTarget: IngredientSwissTargetResult = {
      organism: STP_ORGANISM,
      molecules,
      completedAt:
        molecules.find((m) => m.completedAt)?.completedAt ||
        new Date().toISOString(),
    };
    record.swissTarget = swissTarget;
    attached += 1;
  }

  if (attached === 0 && stpRows.length > 0) {
    warnings.push(
      "SwissTargetPrediction sheet was found but could not be matched to ingredient rows."
    );
  }
}

function attachStringMapping(
  records: EnrichedHerbIngredient[],
  rows: Array<Record<string, string>>,
  warnings: string[]
) {
  if (rows.length === 0) return;

  const byKey = new Map<string, StringMappingHit[]>();
  const completedAtByKey = new Map<string, string>();

  for (const row of rows) {
    const moleculeId = cell(row, "Molecule ID");
    const molId = cell(row, "MOL_ID");
    if (!moleculeId && !molId) continue;
    const key = recordKeyFromParts(moleculeId, molId);
    const uniprotId = cellAny(row, "UniProt ID", "Uniprot ID");
    if (!uniprotId) continue;

    const hit: StringMappingHit = {
      uniprotId,
      queryItem: uniprotId,
      stringId: cell(row, "STRING ID") || null,
      preferredName: cell(row, "preferredName") || null,
      annotation: cell(row, "Annotation") || null,
      ncbiTaxonId: asNumber(cell(row, "NCBI Taxon ID")),
      taxonName: cell(row, "Taxon Name") || null,
      error: cell(row, "Error") || undefined,
    };
    const list = byKey.get(key) ?? [];
    list.push(hit);
    byKey.set(key, list);

    const completedAt = cell(row, "STRING Completed At");
    if (completedAt) completedAtByKey.set(key, completedAt);
  }

  let attached = 0;
  for (const record of records) {
    const key = recordKeyFromParts(
      record.tcmsp.moleculeId,
      record.tcmsp.molId ?? ""
    );
    const mappings = byKey.get(key);
    if (!mappings?.length) continue;
    const stringMapping: IngredientStringMappingResult = {
      species: STRING_SPECIES,
      mappings,
      completedAt: completedAtByKey.get(key) || new Date().toISOString(),
    };
    record.stringMapping = stringMapping;
    attached += 1;
  }

  if (attached === 0 && rows.length > 0) {
    warnings.push(
      "STRING Mapping sheet was found but could not be matched to ingredient rows."
    );
  }
}

function parseJoinedTtdDiseases(raw: string): TtdDiseaseHit[] {
  if (!raw.trim()) return [];
  return raw
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const icdMatch = part.match(/\[ICD-11:\s*([^\]]+)\]/i);
      const icd11 = icdMatch?.[1]?.trim() || null;
      let rest = part.replace(/\s*\[ICD-11:[^\]]*\]\s*/i, "").trim();
      const statusMatch = rest.match(/\(([^)]+)\)\s*$/);
      const clinicalStatus = statusMatch?.[1]?.trim() || null;
      if (statusMatch) {
        rest = rest.slice(0, statusMatch.index).trim();
      }
      return { name: rest, clinicalStatus, icd11 };
    });
}

function attachDiseaseTargets(
  records: EnrichedHerbIngredient[],
  rows: Array<Record<string, string>>,
  warnings: string[]
) {
  if (rows.length === 0) return;

  type Agg = {
    uniprotId: string;
    uniprotEntryName: string | null;
    error?: string;
    otByEnsembl: Map<
      string,
      {
        ensemblId: string | null;
        approvedSymbol: string | null;
        approvedName: string | null;
        diseases: Array<{ id: string; name: string; score: number }>;
      }
    >;
    ttdById: Map<string, TtdProteinInfo>;
  };

  const byKey = new Map<string, Map<string, Agg>>();
  const completedAtByKey = new Map<string, string>();

  for (const row of rows) {
    const moleculeId = cell(row, "Molecule ID");
    const molId = cell(row, "MOL_ID");
    if (!moleculeId && !molId) continue;
    const key = recordKeyFromParts(moleculeId, molId);
    const uniprotId = cellAny(row, "UniProt ID", "Uniprot ID");
    if (!uniprotId) continue;

    const uniprotMap = byKey.get(key) ?? new Map<string, Agg>();
    let agg = uniprotMap.get(uniprotId);
    if (!agg) {
      agg = {
        uniprotId,
        uniprotEntryName: cell(row, "UniProt Entry Name") || null,
        error: cell(row, "Error") || undefined,
        otByEnsembl: new Map(),
        ttdById: new Map(),
      };
      uniprotMap.set(uniprotId, agg);
      byKey.set(key, uniprotMap);
    }

    const source = cell(row, "Source").toLowerCase();
    const ensemblId =
      cellAny(row, "Ensembl ID", "OT Ensembl ID") || null;
    const geneSymbol =
      cellAny(row, "Gene Symbol", "OT Approved Symbol") || null;
    const approvedName =
      cellAny(row, "Approved Name", "OT Approved Name") || null;
    const diseaseId = cellAny(row, "Disease ID") || "";
    const diseaseName = cellAny(row, "Disease Name", "OT Top Diseases") || "";
    const score = asNumber(cellAny(row, "Score", "OT Top Disease Scores")) ?? 0;

    if (!source || source.includes("open")) {
      const otKey = ensemblId || geneSymbol || "unknown";
      let ot = agg.otByEnsembl.get(otKey);
      if (!ot) {
        ot = {
          ensemblId,
          approvedSymbol: geneSymbol,
          approvedName,
          diseases: [],
        };
        agg.otByEnsembl.set(otKey, ot);
      }
      if (diseaseId || diseaseName) {
        ot.diseases.push({ id: diseaseId, name: diseaseName, score });
      }
    }

    if (source.includes("ttd")) {
      const ttdId = cellAny(row, "TTD Target ID", "TTD Target IDs") || "unknown";
      let ttd = agg.ttdById.get(ttdId);
      if (!ttd) {
        ttd = {
          targetId: ttdId,
          targetName: approvedName,
          targetType: cell(row, "TTD Target Type") || null,
          diseases: [],
        };
        agg.ttdById.set(ttdId, ttd);
      }
      if (diseaseName) {
        ttd.diseases.push({
          name: diseaseName,
          clinicalStatus: cell(row, "TTD Clinical Status") || null,
          icd11:
            cell(row, "TTD ICD-11") ||
            (diseaseId.startsWith("ICD11:")
              ? diseaseId.slice("ICD11:".length)
              : null),
        });
      }
    }

    // Legacy wide-sheet columns (joined lists).
    if (cell(row, "OT Top Diseases")) {
      const names = cell(row, "OT Top Diseases")
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean);
      const scores = cell(row, "OT Top Disease Scores")
        .split(";")
        .map((s) => Number(s.trim()))
        .map((n) => (Number.isFinite(n) ? n : 0));
      const otKey =
        cell(row, "OT Ensembl ID") ||
        cell(row, "OT Approved Symbol") ||
        "legacy";
      let ot = agg.otByEnsembl.get(otKey);
      if (!ot) {
        ot = {
          ensemblId: cell(row, "OT Ensembl ID") || null,
          approvedSymbol: cell(row, "OT Approved Symbol") || null,
          approvedName: cell(row, "OT Approved Name") || null,
          diseases: [],
        };
        agg.otByEnsembl.set(otKey, ot);
      }
      names.forEach((name, index) => {
        ot!.diseases.push({ id: "", name, score: scores[index] ?? 0 });
      });
    }
    if (cell(row, "TTD Target IDs")) {
      const ids = cell(row, "TTD Target IDs")
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean);
      const names = cell(row, "TTD Target Names")
        .split(";")
        .map((s) => s.trim());
      const types = cell(row, "TTD Target Types")
        .split(";")
        .map((s) => s.trim());
      const diseases = parseJoinedTtdDiseases(cell(row, "TTD Diseases"));
      ids.forEach((id, index) => {
        if (!agg!.ttdById.has(id)) {
          agg!.ttdById.set(id, {
            targetId: id,
            targetName: names[index] || null,
            targetType: types[index] || null,
            diseases: index === 0 ? diseases : [],
          });
        }
      });
    }

    const completedAt = cell(row, "Disease Targets Completed At");
    if (completedAt) completedAtByKey.set(key, completedAt);
  }

  let attached = 0;
  for (const record of records) {
    const key = recordKeyFromParts(
      record.tcmsp.moleculeId,
      record.tcmsp.molId ?? ""
    );
    const uniprotMap = byKey.get(key);
    if (!uniprotMap?.size) continue;

    const targets: DiseaseTargetHit[] = [...uniprotMap.values()].map((agg) => {
      const otList = [...agg.otByEnsembl.values()].map((ot) => ({
        ensemblId: ot.ensemblId,
        approvedSymbol: ot.approvedSymbol,
        approvedName: ot.approvedName,
        diseaseCount: ot.diseases.length,
        diseases: ot.diseases,
      }));
      return {
        uniprotId: agg.uniprotId,
        uniprotEntryName: agg.uniprotEntryName,
        openTargets: otList[0] ?? null,
        openTargetsAlternates: otList.length > 1 ? otList.slice(1) : undefined,
        ttd: [...agg.ttdById.values()],
        error: agg.error,
      };
    });

    const diseaseTargets: IngredientDiseaseTargetResult = {
      targets,
      completedAt: completedAtByKey.get(key) || new Date().toISOString(),
    };
    record.diseaseTargets = diseaseTargets;
    attached += 1;
  }

  if (attached === 0 && rows.length > 0) {
    warnings.push(
      "Disease Targets sheet was found but could not be matched to ingredient rows."
    );
  }
}

function splitList(raw: string): string[] {
  return raw
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

function attachPathwayAnalysis(
  records: EnrichedHerbIngredient[],
  sharedRows: Array<Record<string, string>>,
  enrichmentRows: Array<Record<string, string>>,
  pharmRows: Array<Record<string, string>>,
  warnings: string[]
) {
  if (
    sharedRows.length === 0 &&
    enrichmentRows.length === 0 &&
    pharmRows.length === 0
  ) {
    return;
  }

  const sharedByKey = new Map<string, SharedTargetProtein[]>();
  const sharedAt = new Map<string, string>();
  for (const row of sharedRows) {
    const key = recordKeyFromParts(cell(row, "Molecule ID"), cell(row, "MOL_ID"));
    const uniprotId = cellAny(row, "UniProt ID", "Uniprot ID");
    if (!uniprotId) continue;
    const protein: SharedTargetProtein = {
      uniprotId,
      preferredName: cell(row, "preferredName") || null,
      stringId: cell(row, "STRING ID") || null,
      herbProteinName: cell(row, "Herb Protein Name") || null,
      herbGeneName: cell(row, "Herb Gene Name") || null,
      maxStpProbability: asNumber(cell(row, "Max STP Probability")),
      diseaseNames: splitList(cell(row, "Disease Names")),
      diseaseCount:
        asNumber(cell(row, "Disease Count")) ??
        splitList(cell(row, "Disease Names")).length,
      sources: splitList(cell(row, "Sources")).filter(Boolean) as SharedTargetProtein["sources"],
    };
    const list = sharedByKey.get(key) ?? [];
    list.push(protein);
    sharedByKey.set(key, list);
    const at = cell(row, "B9.1 Completed At");
    if (at) sharedAt.set(key, at);
  }

  const enrichByKey = new Map<
    string,
    Map<StringEnrichmentCategory, StringEnrichmentTerm[]>
  >();
  const enrichMeta = new Map<
    string,
    { completedAt: string; mappedCount: number; inputIds: string[] }
  >();
  for (const row of enrichmentRows) {
    const key = recordKeyFromParts(cell(row, "Molecule ID"), cell(row, "MOL_ID"));
    const category = cell(row, "Category") as StringEnrichmentCategory;
    if (
      !(STRING_ENRICHMENT_CATEGORIES as readonly string[]).includes(category)
    ) {
      continue;
    }
    const term: StringEnrichmentTerm = {
      category,
      term: cell(row, "Term ID"),
      description: cell(row, "Description"),
      numberOfGenes: asNumber(cell(row, "Gene Count")) ?? 0,
      numberOfGenesInBackground:
        asNumber(cell(row, "Background Genes")) ?? 0,
      pValue: asNumber(cell(row, "P-value")) ?? 1,
      fdr: asNumber(cell(row, "FDR")) ?? 1,
      preferredNames: splitList(cell(row, "Preferred Names")),
      inputGenes: splitList(cell(row, "Input Genes")),
      relatedUniprotIds: splitList(cell(row, "Related UniProt IDs")),
    };
    const catMap =
      enrichByKey.get(key) ??
      new Map<StringEnrichmentCategory, StringEnrichmentTerm[]>();
    const list = catMap.get(category) ?? [];
    list.push(term);
    catMap.set(category, list);
    enrichByKey.set(key, catMap);
    enrichMeta.set(key, {
      completedAt: cell(row, "B10 Completed At") || new Date().toISOString(),
      mappedCount: 0,
      inputIds: [],
    });
  }

  const pharmByKey = new Map<string, PharmacologyEffectRow[]>();
  const pharmAt = new Map<string, string>();
  for (const row of pharmRows) {
    const key = recordKeyFromParts(cell(row, "Molecule ID"), cell(row, "MOL_ID"));
    const hypothesisRaw =
      cell(row, "Enrichment term") ||
      cell(row, "Effect hypothesis") ||
      cell(row, "Effect hypothesis (enrichment term)") ||
      cell(row, "Giả thuyết tác dụng") ||
      cell(row, "Tác dụng dược lý");
    // Strip trailing "(FDR=…, …)" if present so effectName stays the term text.
    const effectName = hypothesisRaw.replace(/\s*\([^)]*FDR=[^)]*\)\s*$/i, "").trim();
    const effect: PharmacologyEffectRow = {
      effectName,
      effectGroup:
        cell(row, "Source category") ||
        cell(row, "Nhóm tác dụng"),
      relatedDiseases: splitList(
        cell(row, "Related diseases") || cell(row, "Bệnh lý liên quan")
      ),
      pathways: splitList(
        cell(row, "Pathway / Biological Process") || cell(row, "Pathway")
      ),
      biologicalProcesses: splitList(cell(row, "Biological Process")),
      molecularFunctions: splitList(cell(row, "Molecular Function")),
      cellularComponents: splitList(cell(row, "Cellular Component")),
      targetUniprotIds: splitList(
        cell(row, "Target UniProt IDs") ||
          cell(row, "Protein đích (UniProt)")
      ),
      targetPreferredNames: splitList(
        cell(row, "Predicted target proteins") ||
          cell(row, "Protein đích dự đoán") ||
          cell(row, "preferredName")
      ),
      stringPreferredNames: splitList(cell(row, "STRING preferredNames")),
      stringInputGenes: splitList(cell(row, "STRING inputGenes")),
      compounds: splitList(
        cell(row, "Compound") || cell(row, "Hoạt chất")
      ),
      dataSources: splitList(
        cell(row, "Data sources") || cell(row, "Nguồn dữ liệu")
      ),
      termId: cell(row, "Term ID") || undefined,
      fdr: asNumber(cell(row, "FDR")) ?? undefined,
      pValue: asNumber(cell(row, "P-value")) ?? undefined,
      geneCount: asNumber(cell(row, "Gene count")) ?? undefined,
      backgroundGeneCount:
        asNumber(cell(row, "Background genes")) ?? undefined,
    };
    const list = pharmByKey.get(key) ?? [];
    list.push(effect);
    pharmByKey.set(key, list);
    const at = cell(row, "B11.1 Completed At");
    if (at) pharmAt.set(key, at);
  }

  let attached = 0;
  for (const record of records) {
    const key = recordKeyFromParts(
      record.tcmsp.moleculeId,
      record.tcmsp.molId ?? ""
    );
    const proteins = sharedByKey.get(key);
    const catMap = enrichByKey.get(key);
    const effects = pharmByKey.get(key);
    if (!proteins?.length && !catMap && !effects?.length) continue;

    const sharedProteins = proteins ?? [];
    const categories = STRING_ENRICHMENT_CATEGORIES.map((category) => {
      const terms = catMap?.get(category) ?? [];
      return {
        category,
        label: ENRICHMENT_CATEGORY_LABELS[category],
        terms,
        termCount: terms.length,
      };
    });

    const pathwayAnalysis: IngredientPathwayAnalysis = {
      sharedTargets: {
        proteins: sharedProteins,
        herbUniprotCount: sharedProteins.length,
        diseaseUniprotCount: sharedProteins.length,
        sharedCount: sharedProteins.length,
        completedAt: sharedAt.get(key) || new Date().toISOString(),
      },
      enrichment: {
        species: STRING_SPECIES,
        inputUniprotIds: sharedProteins.map((p) => p.uniprotId),
        mappedCount: sharedProteins.filter((p) => p.preferredName || p.stringId)
          .length,
        unmappedUniprotIds: sharedProteins
          .filter((p) => !p.preferredName && !p.stringId)
          .map((p) => p.uniprotId),
        identifiersUsed: sharedProteins
          .map((p) => p.preferredName || p.stringId || p.uniprotId)
          .filter(Boolean) as string[],
        categories,
        completedAt:
          enrichMeta.get(key)?.completedAt || new Date().toISOString(),
        source: "STRING enrichment API",
      },
      pharmacology: {
        effects: effects ?? [],
        sharedProteinCount: sharedProteins.length,
        enrichmentTermCount: categories.reduce((s, c) => s + c.termCount, 0),
        completedAt: pharmAt.get(key) || new Date().toISOString(),
      },
      completedAt: new Date().toISOString(),
    };
    record.pathwayAnalysis = pathwayAnalysis;
    attached += 1;
  }

  if (attached === 0) {
    warnings.push(
      "Pathway/Pharm sheets were found but could not be matched to ingredient rows."
    );
  }
}

export function parseHerbExportWorkbook(buffer: Buffer): ImportedHerbWorkbook {
  const sheets = readWorkbookSheets(buffer);
  const warnings: string[] = [];

  const ingredientsSheet =
    sheets.find((s) => /ingredients/i.test(s.name)) ||
    sheets.find((s) => s.rows[0]?.includes("Molecule ID"));
  const summarySheet = sheets.find((s) => /summary/i.test(s.name));
  const admetSheet = sheets.find(
    (s) => /admetlab|^admet$/i.test(s.name) && !/toxicity|adme\s*&/i.test(s.name)
  );
  const stpSheet = sheets.find(
    (s) =>
      /swiss\s*target|swisstarget|^stp$/i.test(s.name) &&
      !/unique/i.test(s.name)
  );
  const stringSheet = sheets.find((s) =>
    /string\s*mapping|preferredname|d7\.?1/i.test(s.name)
  );
  const diseaseSheet = sheets.find((s) =>
    /disease\s*target|b8\.?1|opentargets|ttd/i.test(s.name)
  );
  const sharedSheet = sheets.find((s) =>
    /shared\s*target|b9\.?1/i.test(s.name)
  );
  const enrichmentSheet = sheets.find(
    (s) =>
      /string\s*enrichment|b10/i.test(s.name) &&
      !/mapping|d7/i.test(s.name)
  );
  const pharmSheet = sheets.find((s) =>
    /pharmacolog|b11\.?1|tác dụng dược lý/i.test(s.name)
  );

  if (!ingredientsSheet) {
    throw new Error(
      'Missing "Ingredients & PubChem" sheet. Import the Excel file produced by Export to Excel.'
    );
  }

  const summary = summarySheet
    ? summaryMap(summarySheet.rows)
    : ({} as Record<string, string>);
  const ingredientRows = sheetToObjects(ingredientsSheet.rows).filter(
    (row) => cell(row, "Molecule ID") || cell(row, "MOL_ID") || cell(row, "Molecule Name")
  );

  if (ingredientRows.length === 0) {
    throw new Error("No ingredient rows found in the workbook.");
  }

  const first = ingredientRows[0];
  const herb: TcmspHerb = {
    herbId:
      summary["Matched Herb ID"] ||
      cell(first, "Herb ID") ||
      "imported-herb",
    numericId: null,
    herbCode: summary["Matched Herb Code"] || null,
    herbName:
      summary["Matched Herb Name"] ||
      cell(first, "Herb Name") ||
      "Imported herb",
    herbCnName:
      summary["Herb Chinese Name"] ||
      cell(first, "Herb Chinese Name") ||
      null,
    herbEnName:
      summary["Herb English Name"] ||
      cell(first, "Herb Name") ||
      null,
    latinName:
      summary["Herb Latin Name"] ||
      cell(first, "Herb Latin Name") ||
      null,
    pinyinName: null,
    raw: { importedFromExcel: true },
  };

  const records: EnrichedHerbIngredient[] = ingredientRows.map((row) => {
    const tcmsp = buildTcmsp(row, herb);
    const pubchem = buildPubChem(row);
    const metabolism = buildMetabolitesFromRow(row);
    return {
      tcmsp,
      pubchem,
      ...(metabolism ? { metabolism } : {}),
    };
  });

  if (admetSheet) {
    attachAdmet(records, sheetToObjects(admetSheet.rows), warnings);
  }
  if (stpSheet) {
    attachSwissTarget(records, sheetToObjects(stpSheet.rows), warnings);
  }
  if (stringSheet) {
    attachStringMapping(records, sheetToObjects(stringSheet.rows), warnings);
  }
  if (diseaseSheet) {
    attachDiseaseTargets(records, sheetToObjects(diseaseSheet.rows), warnings);
  }
  if (sharedSheet || enrichmentSheet || pharmSheet) {
    attachPathwayAnalysis(
      records,
      sharedSheet ? sheetToObjects(sharedSheet.rows) : [],
      enrichmentSheet ? sheetToObjects(enrichmentSheet.rows) : [],
      pharmSheet ? sheetToObjects(pharmSheet.rows) : [],
      warnings
    );
  }

  const stats = {
    totalIngredients: records.length,
    pubchemMatched: records.filter((r) => r.pubchem.matched).length,
    ambiguousMatches: records.filter((r) => r.pubchem.ambiguous).length,
    notFound: records.filter((r) => !r.pubchem.matched).length,
    withSmiles: records.filter(
      (r) =>
        Boolean(
          r.pubchem.smiles || r.tcmsp.smiles || r.pubchem.connectivitySmiles
        )
    ).length,
  };

  return {
    baseUrl: summary["TCMSP Base URL"] || "https://next.tcmsp-e.com",
    searchQuery:
      summary["Search Query"] || herb.herbEnName || herb.herbName || "",
    herb,
    records,
    stats,
    warnings,
  };
}
