import type { IngredientAdmetResult } from "../admetlab";
import type {
  BioTransformerMode,
  BioTransformerModeError,
  BioTransformerMetabolite,
} from "../biotransformer";
import type { IngredientDiseaseTargetResult } from "../disease-targets";
import type { IngredientPathwayAnalysis } from "../pathway-analysis";
import type { IngredientStringMappingResult } from "../string-db";
import type { IngredientSwissTargetResult } from "../swisstargetprediction";
import type { NormalizedTcmspIngredient } from "../tcmsp-new";

export type PubChemValidationStatus =
  | "exact_id_match"
  | "verified_name_match"
  | "synonym_match"
  | "ambiguous_multiple_cids"
  | "inchikey_mismatch_warning"
  | "mw_mismatch_warning"
  | "not_found"
  | "error";

export type PubChemQueryMethod =
  | "cid"
  | "inchikey"
  | "smiles"
  | "name"
  | "synonym"
  | "none";

export interface PubChemCompoundRecord {
  cid: number;
  smiles: string | null;
  connectivitySmiles: string | null;
  inchi: string | null;
  inchikey: string | null;
  molecularFormula: string | null;
  molecularWeight: number | null;
  iupacName: string | null;
}

export interface PubChemLookupResult {
  matched: boolean;
  cid: number | null;
  smiles: string | null;
  connectivitySmiles: string | null;
  inchi: string | null;
  inchikey: string | null;
  molecularFormula: string | null;
  molecularWeight: number | null;
  iupacName: string | null;
  queryMethod: PubChemQueryMethod;
  queryValue: string | null;
  ambiguous: boolean;
  candidateCount: number;
  candidateCids: number[];
  validationStatus: PubChemValidationStatus;
  validationNotes: string;
}

export interface IngredientMetabolism {
  metabolites: BioTransformerMetabolite[];
  errors: BioTransformerModeError[];
  /** Modes that finished successfully (including 0-metabolite results). */
  completedModes?: BioTransformerMode[];
  completedAt: string;
}

export interface EnrichedHerbIngredient {
  tcmsp: NormalizedTcmspIngredient;
  pubchem: PubChemLookupResult;
  /** Optional BioTransformer liver/gut metabolism results for this parent. */
  metabolism?: IngredientMetabolism;
  /** ADMETlab 3.0 results for parent SMILES + BioTransformer metabolites. */
  admet?: IngredientAdmetResult;
  /** SwissTargetPrediction results for parent SMILES + metabolites. */
  swissTarget?: IngredientSwissTargetResult;
  /** STRING preferredName mapping for unique UniProt IDs from STP (D7.1). */
  stringMapping?: IngredientStringMappingResult;
  /** Open Targets + TTD disease associations for unique UniProt IDs (B8.1). */
  diseaseTargets?: IngredientDiseaseTargetResult;
  /** B9.1 intersection + B10 STRING enrichment + B11.1 pharmacology. */
  pathwayAnalysis?: IngredientPathwayAnalysis;
}
