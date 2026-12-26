export {
  lookupPubChemForIngredient,
  enrichIngredientsWithPubChem,
  validatePubChemCandidates,
} from "./client";

export type {
  PubChemValidationStatus,
  PubChemQueryMethod,
  PubChemCompoundRecord,
  PubChemLookupResult,
  IngredientMetabolism,
  EnrichedHerbIngredient,
} from "./types";
