export {
  authenticate,
  logoutSession,
  testConnection,
  searchHerb,
  getHerbDetails,
  getHerbIngredients,
  normalizeIngredientData,
  normalizeHerbRecord,
  findExactHerbMatch,
} from "./adapter";

export { TcmspApiError } from "./client";
export {
  TCMSP_NEW_ENDPOINTS,
  resolveTcmspNewBaseUrl,
  buildTcmspHerbPageUrl,
  parseHerbEnNameInput,
} from "./endpoints";
export {
  DEFAULT_TCMSP_NEW_BASE_URL,
  type TcmspAuthMode,
  type TcmspConnectionConfig,
  type TcmspSession,
  type TcmspUserProfile,
  type TcmspConnectionTestResult,
  type TcmspHerb,
  type TcmspRawHerbRecord,
  type TcmspRawMoleculeRecord,
  type NormalizedTcmspIngredient,
  type SearchHerbOptions,
  type GetHerbIngredientsOptions,
} from "./types";
