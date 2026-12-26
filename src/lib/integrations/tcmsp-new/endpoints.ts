import {
  DEFAULT_TCMSP_NEW_BASE_URL,
  TCMSP_LEGACY_HOST,
  TCMSP_PORTAL_HOST,
} from "./types";

/**
 * Isolated endpoint definitions for TCMSP 9.0.1 (https://next.tcmsp-e.com).
 * Legacy TCMSP 2.3 (old.tcmsp-e.com) is explicitly prohibited.
 */
export const TCMSP_NEW_ENDPOINTS = {
  ums: {
    publicKey: "/api/tcmsp-ums/auth/public-key",
    loginPassword: "/api/tcmsp-ums/auth/login/password",
    logout: "/api/tcmsp-ums/logout",
    usersMe: "/api/tcmsp-ums/users/me",
    refreshRoles: "/api/tcmsp-ums/users/me/refresh-roles",
  },
  data: {
    herbList: "/api/v1/tcmsp/herbs/herb_list",
    herbMolecules: "/api/v1/tcmsp/herbs/molecules",
    herbMoleculeTargetList: "/api/v1/tcmsp/herbs/molecule_target_list",
    herbTargetDiseaseList: "/api/v1/tcmsp/herbs/target_disease_list",
    herbChildren: (id: string | number) =>
      `/api/v1/tcmsp/childrens/${encodeURIComponent(String(id))}`,
    herbParents: (id: string | number) =>
      `/api/v1/tcmsp/parents/${encodeURIComponent(String(id))}`,
    moleculeList: "/api/v1/tcmsp/molecules/molecule_list",
    moleculeDetail: (id: string | number) =>
      `/api/v1/tcmsp/molecules/${encodeURIComponent(String(id))}`,
    moleculeSynonymsList: "/api/v1/tcmsp/molecules/molecule_synonyms_list",
    moleculeHerbList: "/api/v1/tcmsp/molecules/molecule_herb_list",
    moleculeTargetList: "/api/v1/tcmsp/molecules/molecule_target_list",
    moleculeDiseaseList: "/api/v1/tcmsp/molecules/molecule_disease_list",
    moleculeStructurePng: (molId: string) =>
      `/api/v1/static/png/${encodeURIComponent(molId)}.png`,
    moleculeStructureMol2: (molId: string) =>
      `/api/v1/static/mol2/${encodeURIComponent(molId)}.mol2`,
  },
} as const;

export function resolveTcmspNewBaseUrl(input?: string): {
  baseUrl: string;
  redirectedFromPortal: boolean;
} {
  const raw = (input || "").trim();
  if (!raw) {
    return { baseUrl: DEFAULT_TCMSP_NEW_BASE_URL, redirectedFromPortal: false };
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("Invalid TCMSP Base URL. Expected a valid https:// URL.");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("TCMSP Base URL must use http:// or https://.");
  }

  const hostname = parsed.hostname.toLowerCase();
  if (hostname === TCMSP_LEGACY_HOST || hostname.startsWith("old.")) {
    throw new Error(
      "Legacy TCMSP 2.3 (old.tcmsp-e.com) is prohibited. Use the new TCMSP 9.0.1 URL (https://next.tcmsp-e.com)."
    );
  }

  // www.tcmsp-e.com is the static portal page that links to https://next.tcmsp-e.com
  if (hostname === TCMSP_PORTAL_HOST || hostname === "tcmsp-e.com") {
    return { baseUrl: DEFAULT_TCMSP_NEW_BASE_URL, redirectedFromPortal: true };
  }

  return {
    baseUrl: parsed.origin,
    redirectedFromPortal: false,
  };
}

export function buildTcmspHerbPageUrl(baseUrl: string, herbEnName: string): string {
  const url = new URL("/herb", resolveTcmspNewBaseUrl(baseUrl).baseUrl);
  url.searchParams.set("herbEnName", herbEnName);
  return url.toString();
}

/** Accepts a plain herb English name or a TCMSP herb page URL. */
export function parseHerbEnNameInput(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(trimmed);
    const fromQuery = url.searchParams.get("herbEnName");
    if (fromQuery?.trim()) return fromQuery.trim();
  } catch {
    // Plain herb name, not a URL.
  }

  return trimmed;
}
