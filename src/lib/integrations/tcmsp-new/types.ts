export const DEFAULT_TCMSP_NEW_BASE_URL = "https://next.tcmsp-e.com";
export const TCMSP_PORTAL_HOST = "www.tcmsp-e.com";
export const TCMSP_LEGACY_HOST = "old.tcmsp-e.com";

export type TcmspAuthMode = "none" | "credentials" | "token";

export interface TcmspConnectionConfig {
  baseUrl?: string;
  username?: string;
  password?: string;
  accessToken?: string;
  refreshToken?: string;
  sessionCookies?: string;
  deviceId?: string;
}

export interface TcmspSession {
  baseUrl: string;
  authMode: TcmspAuthMode;
  accessToken?: string;
  refreshToken?: string;
  sessionCookies?: string;
  deviceId: string;
  user?: TcmspUserProfile | null;
  authenticatedAt?: string;
}

export interface TcmspUserProfile {
  id?: string | number;
  username?: string;
  displayName?: string;
  email?: string;
  phone?: string;
  roles?: string[];
  membershipTier?: string;
}

export interface TcmspConnectionTestResult {
  connected: boolean;
  authenticated: boolean;
  requiresAuth: boolean;
  requiresSubscription: boolean;
  baseUrl: string;
  authMode: TcmspAuthMode;
  statusCode?: number;
  message: string;
  user?: TcmspUserProfile | null;
  checkedEndpoints: {
    userProfile?: { ok: boolean; status?: number; message?: string };
    herbEndpoint?: { ok: boolean; status?: number; message?: string };
  };
}

export interface TcmspPublicKeyResponse {
  ok?: boolean;
  public_key?: string;
  key_id?: string;
}

export interface TcmspRawHerbRecord {
  id?: number | string;
  herbId?: number | string;
  herb_id?: number | string;
  herbCode?: string;
  herb_code?: string;
  herbName?: string;
  herb_name?: string;
  herbCnName?: string;
  herb_cn_name?: string;
  herbEnName?: string;
  herb_en_name?: string;
  herbAllName?: string;
  herb_all_name?: string;
  herbPinyin?: string;
  herb_pinyin?: string;
  latinName?: string;
  latin_name?: string;
  pinyinName?: string;
  pinyin_name?: string;
  chineseName?: string;
  englishName?: string;
  property?: string;
  meridian?: string;
  category?: string;
  [key: string]: unknown;
}

export interface TcmspHerb {
  herbId: string;
  numericId: number | null;
  herbCode: string | null;
  herbName: string;
  herbCnName: string | null;
  herbEnName: string | null;
  latinName: string | null;
  pinyinName: string | null;
  raw: TcmspRawHerbRecord;
}

export interface TcmspRawMoleculeRecord {
  id?: number | string;
  moleculeId?: number | string;
  molecule_id?: number | string;
  molId?: string;
  mol_id?: string;
  moleculeCode?: string;
  molecule_code?: string;
  moleculeName?: string;
  molecule_name?: string;
  displayName?: string;
  display_name?: string;
  moleculeSynonyms?: string;
  molecule_synonyms?: string;
  synonyms?: string | string[];
  mw?: number | string | null;
  alogp?: number | string | null;
  hdon?: number | string | null;
  hacc?: number | string | null;
  ob?: number | string | null;
  caco2?: number | string | null;
  bbb?: number | string | null;
  dl?: number | string | null;
  fasa?: number | string | null;
  tpsa?: number | string | null;
  rbn?: number | string | null;
  halflife?: number | string | null;
  hl?: number | string | null;
  inchikey?: string | null;
  inchiKey?: string | null;
  inchi_key?: string | null;
  inchi?: string | null;
  pubchemCid?: number | string | null;
  pubchem_cid?: number | string | null;
  cid?: number | string | null;
  cas?: string | null;
  smiles?: string | null;
  canonicalSmiles?: string | null;
  isomericSmiles?: string | null;
  formula?: string | null;
  molecularFormula?: string | null;
  molFomula?: string | null;
  molFormula?: string | null;
  pubchemIupacName?: string | null;
  [key: string]: unknown;
}

export interface NormalizedTcmspIngredient {
  herbId: string;
  herbName: string;
  herbCnName: string | null;
  herbEnName: string | null;
  latinName: string | null;
  moleculeId: string;
  molId: string | null;
  moleculeName: string;
  displayName: string | null;
  synonyms: string[];
  ob: number | null;
  dl: number | null;
  mw: number | null;
  alogp: number | null;
  hdon: number | null;
  hacc: number | null;
  caco2: number | null;
  bbb: number | null;
  fasa: number | null;
  tpsa: number | null;
  rbn: number | null;
  halflife: number | null;
  inchikey: string | null;
  pubchemCid: string | null;
  cas: string | null;
  smiles: string | null;
  formula: string | null;
  structurePngUrl: string | null;
  structureMol2Url: string | null;
  additionalProperties: Record<string, string | number | boolean | null>;
  raw: TcmspRawMoleculeRecord;
}

export interface SearchHerbOptions {
  page?: number;
  pageSize?: number;
  searchField?: "herbAllName" | "herbCnName" | "herbEnName" | "latinName";
}

export interface GetHerbIngredientsOptions {
  enrichMoleculeDetails?: boolean;
  includeSynonyms?: boolean;
  maxEnrichCount?: number;
  concurrency?: number;
}
