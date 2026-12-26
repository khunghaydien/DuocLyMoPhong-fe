import {
  TcmspApiError,
  mergeCookieStrings,
  tcmspRequest,
} from "./client";
import { encryptPasswordWithRsaOaep, generateDeviceId } from "./crypto";
import { TCMSP_NEW_ENDPOINTS, resolveTcmspNewBaseUrl } from "./endpoints";
import {
  GetHerbIngredientsOptions,
  NormalizedTcmspIngredient,
  SearchHerbOptions,
  TcmspConnectionConfig,
  TcmspConnectionTestResult,
  TcmspHerb,
  TcmspPublicKeyResponse,
  TcmspRawHerbRecord,
  TcmspRawMoleculeRecord,
  TcmspSession,
  TcmspUserProfile,
} from "./types";

function parseNullableString(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  if (!text || text === "-" || text === "null" || text === "undefined") {
    return null;
  }
  return text;
}

function parseNullableNumber(value: unknown): number | null {
  if (value === undefined || value === null || value === "" || value === "-") {
    return null;
  }
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : null;
}

function splitSynonyms(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return Array.from(
      new Set(raw.map((v) => parseNullableString(v)).filter((v): v is string => Boolean(v)))
    );
  }
  const text = parseNullableString(raw);
  if (!text) return [];
  return Array.from(
    new Set(
      text
        .split(/[|;]+/)
        .map((s) => s.trim())
        .filter((s) => Boolean(s) && s !== "-")
    )
  );
}

function unwrapDataPayload(payload: unknown): unknown {
  if (!payload || typeof payload !== "object") return payload;
  const rec = payload as Record<string, unknown>;
  if ("data" in rec && rec.data !== undefined) {
    return rec.data;
  }
  return payload;
}

function extractListFromResponse<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (!payload || typeof payload !== "object") return [];

  const first = unwrapDataPayload(payload);
  if (Array.isArray(first)) return first as T[];

  if (first && typeof first === "object") {
    const rec = first as Record<string, unknown>;
    for (const key of ["data", "items", "records", "list", "rows"]) {
      if (Array.isArray(rec[key])) {
        return rec[key] as T[];
      }
    }
  }
  return [];
}

function extractUserProfile(payload: unknown): TcmspUserProfile | null {
  const inner = unwrapDataPayload(payload);
  if (!inner || typeof inner !== "object") return null;
  const rec = inner as Record<string, unknown>;
  const userObj =
    rec.user && typeof rec.user === "object"
      ? (rec.user as Record<string, unknown>)
      : rec;

  const username = parseNullableString(userObj.username ?? userObj.userName);
  const displayName = parseNullableString(
    userObj.display_name ?? userObj.displayName ?? userObj.nickname ?? username
  );
  const email = parseNullableString(userObj.email);
  const phone = parseNullableString(userObj.phone);
  const roles = Array.isArray(userObj.roles)
    ? userObj.roles.map((r) => String(r))
    : undefined;

  if (!username && !displayName && !email && !userObj.id) {
    return null;
  }

  return {
    id: (userObj.id ?? userObj.user_id) as string | number | undefined,
    username: username ?? undefined,
    displayName: displayName ?? undefined,
    email: email ?? undefined,
    phone: phone ?? undefined,
    roles,
    membershipTier:
      parseNullableString(
        userObj.membership_tier ?? userObj.membershipTier ?? userObj.plan_name
      ) ?? undefined,
  };
}

export function normalizeHerbRecord(raw: TcmspRawHerbRecord): TcmspHerb {
  const rawId = raw.herbId ?? raw.herb_id ?? raw.id ?? "";
  const idStr = String(rawId).trim();
  const numeric = Number.parseInt(idStr, 10);
  const herbCnName = parseNullableString(
    raw.herbCnName ?? raw.herb_cn_name ?? raw.chineseName
  );
  const herbEnName = parseNullableString(
    raw.herbEnName ?? raw.herb_en_name ?? raw.englishName
  );
  const latinName = parseNullableString(raw.latinName ?? raw.latin_name);
  const pinyinName = parseNullableString(
    raw.pinyinName ?? raw.pinyin_name ?? raw.herbPinyin ?? raw.herb_pinyin
  );
  const herbName =
    parseNullableString(raw.herbName ?? raw.herb_name) ??
    herbEnName ??
    latinName ??
    herbCnName ??
    (idStr ? `Herb #${idStr}` : "Unknown Herb");

  return {
    herbId: idStr,
    numericId: Number.isFinite(numeric) ? numeric : null,
    herbCode: parseNullableString(raw.herbCode ?? raw.herb_code),
    herbName,
    herbCnName,
    herbEnName,
    latinName,
    pinyinName,
    raw,
  };
}

export function findExactHerbMatch(
  herbs: TcmspHerb[],
  query: string
): TcmspHerb | null {
  if (herbs.length !== 1) return null;

  const normalizedQuery = query.trim().replace(/\s+/g, " ").toLowerCase();
  const herb = herbs[0];
  const names = [
    herb.herbName,
    herb.herbCnName,
    herb.herbEnName,
    herb.latinName,
    herb.pinyinName,
  ];

  return names.some(
    (name) => name?.trim().replace(/\s+/g, " ").toLowerCase() === normalizedQuery
  )
    ? herb
    : null;
}

const KNOWN_MOLECULE_KEYS = new Set([
  "id",
  "moleculeId",
  "molecule_id",
  "molId",
  "mol_id",
  "moleculeCode",
  "molecule_code",
  "moleculeName",
  "molecule_name",
  "displayName",
  "display_name",
  "moleculeSynonyms",
  "molecule_synonyms",
  "synonyms",
  "mw",
  "alogp",
  "hdon",
  "hacc",
  "ob",
  "caco2",
  "bbb",
  "dl",
  "fasa",
  "tpsa",
  "rbn",
  "halflife",
  "hl",
  "inchikey",
  "inchiKey",
  "inchi_key",
  "pubchemCid",
  "pubchem_cid",
  "cid",
  "cas",
  "smiles",
  "canonicalSmiles",
  "isomericSmiles",
  "formula",
  "molecularFormula",
  "molFomula",
  "molFormula",
  "pubchemIupacName",
]);

/**
 * Normalizes a raw TCMSP 9.0.1 molecule record (plus optional detail & synonyms)
 * into a unified, strongly-typed structure.
 */
export function normalizeIngredientData(
  rawMolecule: TcmspRawMoleculeRecord,
  herbContext?: Partial<TcmspHerb>,
  synonymsList: string[] = [],
  baseUrl?: string
): NormalizedTcmspIngredient {
  const moleculeId = String(
    rawMolecule.moleculeId ??
      rawMolecule.molecule_id ??
      rawMolecule.MOLECULE_ID ??
      rawMolecule.id ??
      rawMolecule.molId ??
      rawMolecule.MOL_ID ??
      rawMolecule.moleculeCode ??
      ""
  ).trim();

  const molId = parseNullableString(
    rawMolecule.molId ??
      rawMolecule.mol_id ??
      rawMolecule.MOL_ID ??
      rawMolecule.moleculeCode ??
      rawMolecule.molecule_code
  );

  const moleculeName =
    parseNullableString(
      rawMolecule.moleculeName ??
        rawMolecule.molecule_name ??
        rawMolecule["Molecule Name"] ??
        rawMolecule.displayName ??
        rawMolecule.display_name
    ) ??
    molId ??
    (moleculeId ? `MOL-${moleculeId}` : "Unknown Molecule");

  const combinedSynonyms = Array.from(
    new Set([
      ...splitSynonyms(rawMolecule.moleculeSynonyms),
      ...splitSynonyms(rawMolecule.molecule_synonyms),
      ...splitSynonyms(rawMolecule.synonyms),
      ...synonymsList,
    ])
  );

  const additionalProperties: Record<string, string | number | boolean | null> =
    {};
  for (const [key, value] of Object.entries(rawMolecule)) {
    if (KNOWN_MOLECULE_KEYS.has(key)) continue;
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean" ||
      value === null
    ) {
      additionalProperties[key] = value;
    }
  }

  const resolvedBase = baseUrl ? resolveTcmspNewBaseUrl(baseUrl).baseUrl : null;
  const staticMolKey = molId || (moleculeId.startsWith("MOL") ? moleculeId : null);

  return {
    herbId: String(herbContext?.herbId ?? "").trim(),
    herbName: herbContext?.herbName ?? "Unknown Herb",
    herbCnName: herbContext?.herbCnName ?? null,
    herbEnName: herbContext?.herbEnName ?? null,
    latinName: herbContext?.latinName ?? null,
    moleculeId,
    molId,
    moleculeName,
    displayName: parseNullableString(
      rawMolecule.displayName ?? rawMolecule.display_name
    ),
    synonyms: combinedSynonyms,
    ob: parseNullableNumber(rawMolecule.ob ?? rawMolecule.OB),
    dl: parseNullableNumber(rawMolecule.dl ?? rawMolecule.DL),
    mw: parseNullableNumber(
      rawMolecule.mw ?? rawMolecule.MW ?? rawMolecule["Molecular Weight"]
    ),
    alogp: parseNullableNumber(rawMolecule.alogp ?? rawMolecule.AlogP),
    hdon: parseNullableNumber(rawMolecule.hdon ?? rawMolecule.HDON),
    hacc: parseNullableNumber(rawMolecule.hacc ?? rawMolecule.HACC),
    caco2: parseNullableNumber(rawMolecule.caco2 ?? rawMolecule.Caco2),
    bbb: parseNullableNumber(rawMolecule.bbb ?? rawMolecule.BBB),
    fasa: parseNullableNumber(rawMolecule.fasa ?? rawMolecule.FASA),
    tpsa: parseNullableNumber(rawMolecule.tpsa ?? rawMolecule.TPSA),
    rbn: parseNullableNumber(rawMolecule.rbn ?? rawMolecule.RBN),
    halflife: parseNullableNumber(
      rawMolecule.halflife ?? rawMolecule.hl ?? rawMolecule.HL
    ),
    inchikey: parseNullableString(
      rawMolecule.inchikey ?? rawMolecule.inchiKey ?? rawMolecule.inchi_key
    ),
    pubchemCid: parseNullableString(
      rawMolecule.pubchemCid ?? rawMolecule.pubchem_cid ?? rawMolecule.cid
    ),
    cas: parseNullableString(rawMolecule.cas),
    smiles: parseNullableString(
      rawMolecule.smiles ??
        rawMolecule.canonicalSmiles ??
        rawMolecule.isomericSmiles
    ),
    formula: parseNullableString(
      rawMolecule.formula ??
        rawMolecule.molecularFormula ??
        rawMolecule.molFomula ??
        rawMolecule.molFormula
    ),
    structurePngUrl:
      resolvedBase && staticMolKey
        ? `${resolvedBase}${TCMSP_NEW_ENDPOINTS.data.moleculeStructurePng(staticMolKey)}`
        : null,
    structureMol2Url:
      resolvedBase && staticMolKey
        ? `${resolvedBase}${TCMSP_NEW_ENDPOINTS.data.moleculeStructureMol2(staticMolKey)}`
        : null,
    additionalProperties,
    raw: rawMolecule,
  };
}

async function fetchUserProfile(
  session: TcmspSession
): Promise<{ user: TcmspUserProfile | null; cookies?: string }> {
  // Match TCMSP 9.0.1 web frontend: refresh-roles (best-effort) then /users/me
  try {
    await tcmspRequest(session.baseUrl, TCMSP_NEW_ENDPOINTS.ums.refreshRoles, {
      method: "POST",
      session,
    });
  } catch {
    // Non-fatal if role refresh is unavailable
  }

  const res = await tcmspRequest<unknown>(
    session.baseUrl,
    TCMSP_NEW_ENDPOINTS.ums.usersMe,
    {
      method: "GET",
      session,
    }
  );

  return {
    user: extractUserProfile(res.data),
    cookies: mergeCookieStrings(session.sessionCookies, res.setCookieHeader),
  };
}

/**
 * Authenticates against the new TCMSP 9.0.1 platform (/api/tcmsp-ums/...).
 * Supports:
 * 1) Username & Password with RSA-OAEP (SHA-256) password encryption
 * 2) Direct Bearer Access Token (+ optional session cookies)
 * 3) Unauthenticated session (if neither credentials nor token are provided)
 */
export async function authenticate(
  config: TcmspConnectionConfig
): Promise<TcmspSession> {
  const { baseUrl } = resolveTcmspNewBaseUrl(config.baseUrl);
  const deviceId = config.deviceId?.trim() || generateDeviceId();
  const rawToken = config.accessToken
    ?.replace(/^Bearer\s+/i, "")
    .trim();
  const username = config.username?.trim();
  const password = config.password;

  if (username && password) {
    let encryptedPassword = password;
    let keyId: string | undefined;
    let cookies = config.sessionCookies?.trim() || undefined;

    try {
      const pubKeyRes = await tcmspRequest<TcmspPublicKeyResponse>(
        baseUrl,
        TCMSP_NEW_ENDPOINTS.ums.publicKey,
        { method: "GET", includeAuth: false }
      );
      cookies = mergeCookieStrings(cookies, pubKeyRes.setCookieHeader);
      if (pubKeyRes.data?.ok && pubKeyRes.data.public_key) {
        encryptedPassword = encryptPasswordWithRsaOaep(
          pubKeyRes.data.public_key,
          password
        );
        keyId = pubKeyRes.data.key_id;
      }
    } catch {
      // Matches frontend fallback behavior when public-key lookup fails
    }

    const loginBody: Record<string, unknown> = {
      username,
      password: encryptedPassword,
      client_type: "web-frontend",
      device_id: deviceId,
    };
    if (keyId) {
      loginBody.key_id = keyId;
    }

    const loginRes = await tcmspRequest<Record<string, unknown>>(
      baseUrl,
      TCMSP_NEW_ENDPOINTS.ums.loginPassword,
      {
        method: "POST",
        body: loginBody,
        includeAuth: false,
        headers: cookies ? { Cookie: cookies } : undefined,
      }
    );

    cookies = mergeCookieStrings(cookies, loginRes.setCookieHeader);

    const payload =
      (unwrapDataPayload(loginRes.data) as Record<string, unknown> | null) ??
      loginRes.data;

    const accessToken = parseNullableString(
      payload?.access_token ?? payload?.token
    );
    const refreshToken = parseNullableString(payload?.refresh_token);

    if (!accessToken && !cookies) {
      throw new TcmspApiError(
        "Login response did not include an access token or session cookie.",
        "INVALID_RESPONSE",
        loginRes.status
      );
    }

    const session: TcmspSession = {
      baseUrl,
      authMode: "credentials",
      accessToken: accessToken ?? undefined,
      refreshToken: refreshToken ?? undefined,
      sessionCookies: cookies,
      deviceId,
      authenticatedAt: new Date().toISOString(),
    };

    try {
      const profileResult = await fetchUserProfile(session);
      session.user = profileResult.user;
      session.sessionCookies = profileResult.cookies;
    } catch {
      session.user = { username };
    }

    return session;
  }

  if (rawToken) {
    const session: TcmspSession = {
      baseUrl,
      authMode: "token",
      accessToken: rawToken,
      refreshToken: config.refreshToken?.trim() || undefined,
      sessionCookies: config.sessionCookies?.trim() || undefined,
      deviceId,
      authenticatedAt: new Date().toISOString(),
    };

    const profileResult = await fetchUserProfile(session);
    session.user = profileResult.user;
    session.sessionCookies = profileResult.cookies;
    return session;
  }

  return {
    baseUrl,
    authMode: "none",
    sessionCookies: config.sessionCookies?.trim() || undefined,
    deviceId,
  };
}

export async function logoutSession(session: TcmspSession): Promise<void> {
  if (!session.accessToken && !session.sessionCookies) return;
  try {
    await tcmspRequest(session.baseUrl, TCMSP_NEW_ENDPOINTS.ums.logout, {
      method: "POST",
      body: {},
      session,
    });
  } catch {
    // Best-effort upstream logout
  }
}

/**
 * Tests connectivity, authentication validity, and herb data endpoint accessibility
 * on TCMSP 9.0.1 without exposing tokens or credentials.
 */
export async function testConnection(
  input: TcmspConnectionConfig | TcmspSession
): Promise<TcmspConnectionTestResult> {
  const { baseUrl, redirectedFromPortal } = resolveTcmspNewBaseUrl(
    input.baseUrl
  );

  let session: TcmspSession;
  if ("authMode" in input && "deviceId" in input) {
    session = input;
  } else {
    try {
      session = await authenticate(input);
    } catch (err) {
      const apiErr =
        err instanceof TcmspApiError
          ? err
          : new TcmspApiError(
              err instanceof Error ? err.message : "Authentication failed",
              "AUTH_REQUIRED"
            );
      return {
        connected: apiErr.code !== "NETWORK_ERROR",
        authenticated: false,
        requiresAuth: apiErr.code === "AUTH_REQUIRED",
        requiresSubscription: apiErr.code === "PERMISSION_DENIED",
        baseUrl,
        authMode:
          input.username && input.password
            ? "credentials"
            : input.accessToken
              ? "token"
              : "none",
        statusCode: apiErr.statusCode,
        message: apiErr.message,
        user: null,
        checkedEndpoints: {
          userProfile: {
            ok: false,
            status: apiErr.statusCode,
            message: apiErr.message,
          },
        },
      };
    }
  }

  let userProfileStatus: { ok: boolean; status?: number; message?: string } = {
    ok: false,
    message: "No token or credentials provided",
  };
  let user: TcmspUserProfile | null = session.user ?? null;
  let authenticated = false;

  if (session.accessToken || session.sessionCookies) {
    try {
      const profile = await fetchUserProfile(session);
      user = profile.user;
      authenticated = true;
      userProfileStatus = { ok: true, status: 200, message: "Verified" };
    } catch (err) {
      const apiErr =
        err instanceof TcmspApiError
          ? err
          : new TcmspApiError("Failed to verify session", "AUTH_REQUIRED");
      userProfileStatus = {
        ok: false,
        status: apiErr.statusCode,
        message: apiErr.message,
      };
    }
  }

  let herbEndpointStatus: { ok: boolean; status?: number; message?: string };
  let requiresAuth = false;
  let requiresSubscription = false;

  try {
    const probe = await tcmspRequest<unknown>(
      baseUrl,
      TCMSP_NEW_ENDPOINTS.data.herbList,
      {
        method: "POST",
        body: { page: 1, page_size: 1 },
        session,
      }
    );
    herbEndpointStatus = {
      ok: true,
      status: probe.status,
      message: "Herb data endpoint accessible",
    };
  } catch (err) {
    const apiErr =
      err instanceof TcmspApiError
        ? err
        : new TcmspApiError("Herb endpoint probe failed", "UPSTREAM_ERROR");
    requiresAuth = apiErr.code === "AUTH_REQUIRED";
    requiresSubscription = apiErr.code === "PERMISSION_DENIED";
    herbEndpointStatus = {
      ok: false,
      status: apiErr.statusCode,
      message: apiErr.message,
    };
  }

  const connected = userProfileStatus.ok || herbEndpointStatus.ok;
  const portalNote = redirectedFromPortal
    ? " (resolved www.tcmsp-e.com portal to next.tcmsp-e.com)"
    : "";

  let message: string;
  if (authenticated && herbEndpointStatus.ok) {
    message = `Connected and authenticated to TCMSP 9.0.1${portalNote}.`;
  } else if (herbEndpointStatus.ok && session.authMode === "none") {
    message = `Connected to TCMSP 9.0.1 herb endpoint (unauthenticated mode)${portalNote}.`;
  } else if (requiresAuth) {
    message = `TCMSP 9.0.1 requires login/authentication (${herbEndpointStatus.message}).`;
  } else if (requiresSubscription) {
    message = `TCMSP 9.0.1 access denied — membership or API permission may be required (${herbEndpointStatus.message}).`;
  } else if (authenticated && !herbEndpointStatus.ok) {
    message = `Authenticated as ${user?.displayName || user?.username || "user"}, but herb endpoint returned: ${herbEndpointStatus.message}`;
  } else {
    message =
      herbEndpointStatus.message ||
      userProfileStatus.message ||
      "Unable to connect to TCMSP 9.0.1.";
  }

  return {
    connected,
    authenticated,
    requiresAuth,
    requiresSubscription,
    baseUrl,
    authMode: session.authMode,
    statusCode: herbEndpointStatus.status ?? userProfileStatus.status,
    message,
    user,
    checkedEndpoints: {
      userProfile: userProfileStatus,
      herbEndpoint: herbEndpointStatus,
    },
  };
}

function buildHerbSearchVariants(rawQuery: string): string[] {
  const variants: string[] = [];
  const pushUnique = (val: string) => {
    const clean = val.replace(/\s+/g, " ").trim();
    if (clean && !variants.some((v) => v.toLowerCase() === clean.toLowerCase())) {
      variants.push(clean);
    }
  };

  pushUnique(rawQuery);

  // Strip parenthetical botanical author citations, e.g. "(Fisch.) Benth. Et Hook"
  const withoutParens = rawQuery.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  // Remove trailing botanical authority fragments like "Benth. et Hook. f." or "L."
  const withoutAuthors = withoutParens
    .replace(/\b(?:et|ex|var\.|subsp\.|f\.|L\.|DC\.|Benth\.|Hook\.|Mill\.|Wall\.|Sieb\.|Zucc\.)\b.*$/i, "")
    .replace(/[.,;]+$/g, "")
    .trim();

  if (withoutParens) pushUnique(withoutParens);
  if (withoutAuthors) pushUnique(withoutAuthors);

  // Handle abbreviated genus like "A. Dahurica" -> try species epithet "Dahurica"
  const abbrevMatch = (withoutAuthors || withoutParens).match(/^[A-Za-z]\.\s+([A-Za-z-]{3,})/);
  if (abbrevMatch?.[1]) {
    pushUnique(abbrevMatch[1]);
  }

  return variants;
}

/**
 * Searches herbs in TCMSP 9.0.1 via POST /api/v1/tcmsp/herbs/herb_list.
 * Tries exact query first, then observed field/botanical name variants if empty.
 */
export async function searchHerb(
  query: string,
  session: TcmspSession,
  options: SearchHerbOptions = {}
): Promise<TcmspHerb[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error("Herb name query must not be empty.");
  }

  const {
    page = 1,
    pageSize = 20,
    searchField = "herbAllName",
  } = options;

  // Chinese queries should not go through botanical Latin-name stripping.
  const looksChinese = /[\u4e00-\u9fff]/.test(trimmed);
  const queryVariants = looksChinese
    ? [trimmed]
    : buildHerbSearchVariants(trimmed);
  const fieldsToTry: Array<"herbAllName" | "herbEnName" | "herbCnName" | "latinName"> =
    searchField === "herbAllName"
      ? ["herbAllName", "herbEnName"]
      : [searchField];

  for (const variant of queryVariants) {
    for (const field of fieldsToTry) {
      try {
        const res = await tcmspRequest<unknown>(
          session.baseUrl,
          TCMSP_NEW_ENDPOINTS.data.herbList,
          {
            method: "POST",
            body: {
              [field]: variant,
              page,
              pageSize,
              sorters: [],
              filters: { logical: "and", conditions: [] },
            },
            session,
          }
        );

        const rows = extractListFromResponse<TcmspRawHerbRecord>(res.data);
        if (rows.length > 0) {
          return rows.map(normalizeHerbRecord);
        }
      } catch {
        // Some field/variant combinations are rejected by TCMSP; keep trying.
      }
    }
  }

  return [];
}

/**
 * Retrieves detailed metadata for a herb record on TCMSP 9.0.1.
 */
export async function getHerbDetails(
  herbIdOrRecord: string | number | TcmspHerb,
  session: TcmspSession
): Promise<TcmspHerb | null> {
  if (typeof herbIdOrRecord === "object" && herbIdOrRecord !== null) {
    return herbIdOrRecord;
  }

  const idStr = String(herbIdOrRecord).trim();
  if (!idStr) return null;

  // Query herb_list by herbId or herbAllName to locate the authoritative record
  const numeric = Number.parseInt(idStr, 10);
  const body = Number.isFinite(numeric)
    ? { herbId: numeric, page: 1, page_size: 10 }
    : { herbAllName: idStr, page: 1, page_size: 10 };

  const res = await tcmspRequest<unknown>(
    session.baseUrl,
    TCMSP_NEW_ENDPOINTS.data.herbList,
    {
      method: "POST",
      body,
      session,
    }
  );

  const rows = extractListFromResponse<TcmspRawHerbRecord>(res.data).map(
    normalizeHerbRecord
  );
  if (rows.length === 0) return null;

  const exact = rows.find(
    (h) => h.herbId === idStr || (Number.isFinite(numeric) && h.numericId === numeric)
  );
  return exact ?? null;
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  const workerCount = Math.max(1, Math.min(limit, items.length));

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (cursor < items.length) {
        const current = cursor++;
        results[current] = await worker(items[current], current);
      }
    })
  );

  return results;
}

async function fetchMoleculeDetailAndSynonyms(
  numericMoleculeId: number,
  session: TcmspSession,
  includeDetail: boolean,
  includeSynonyms: boolean
): Promise<{
  detail: TcmspRawMoleculeRecord | null;
  synonyms: string[];
}> {
  const [detailResult, synonymsResult] = await Promise.all([
    includeDetail
      ? tcmspRequest<unknown>(
          session.baseUrl,
          TCMSP_NEW_ENDPOINTS.data.moleculeDetail(numericMoleculeId),
          { method: "GET", session }
        )
          .then((r) => {
            const inner = unwrapDataPayload(r.data);
            return inner && typeof inner === "object"
              ? (inner as TcmspRawMoleculeRecord)
              : null;
          })
          .catch(() => null)
      : Promise.resolve(null),
    includeSynonyms
      ? tcmspRequest<unknown>(
          session.baseUrl,
          TCMSP_NEW_ENDPOINTS.data.moleculeSynonymsList,
          {
            method: "POST",
            body: { molecule_id: numericMoleculeId },
            session,
          }
        )
          .then((r) => {
            const rows = extractListFromResponse<Record<string, unknown>>(r.data);
            const collected: string[] = [];
            for (const row of rows) {
              collected.push(
                ...splitSynonyms(
                  row.moleculeSynonyms ?? row.molecule_synonyms ?? row.synonym
                )
              );
            }
            return Array.from(new Set(collected));
          })
          .catch(() => [] as string[])
      : Promise.resolve([] as string[]),
  ]);

  return { detail: detailResult, synonyms: synonymsResult };
}

function parsePositiveInt(value: unknown): number {
  if (value === undefined || value === null) return Number.NaN;
  const cleaned = String(value).trim().replace(/^MOL0*/i, "");
  if (!/^\d+$/.test(cleaned)) return Number.NaN;
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : Number.NaN;
}

/**
 * TCMSP opens a molecule from its MOL id: MOL000024 -> GET /molecules/24.
 * Prefer the numeric moleculeId, then the MOL code.
 */
function extractNumericMoleculeId(row: TcmspRawMoleculeRecord): number {
  const candidates = [
    row.moleculeId,
    row.molecule_id,
    row.id,
    row.molId,
    row.mol_id,
    row.moleculeCode,
    row.molecule_code,
  ];
  for (const cand of candidates) {
    const parsed = parsePositiveInt(cand);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Number.NaN;
}

function moleculeListRequestBodies(
  herbId: string | number,
  herbContext?: Partial<TcmspHerb>
): Array<Record<string, unknown>> {
  const bodies: Array<Record<string, unknown>> = [];
  const seen = new Set<string>();
  const push = (body: Record<string, unknown>) => {
    const key = JSON.stringify(body);
    if (seen.has(key)) return;
    seen.add(key);
    bodies.push(body);
  };

  const englishName = (
    herbContext?.herbEnName ||
    herbContext?.latinName ||
    ""
  ).trim();
  if (englishName) {
    push({ herb_en_name: englishName });
  }

  const numericHerbId = parsePositiveInt(herbId);
  if (Number.isFinite(numericHerbId)) {
    push({ herbId: numericHerbId });
  } else {
    const rawName = String(herbId).trim();
    if (rawName && rawName !== englishName) {
      push({ herb_en_name: rawName });
    }
  }

  return bodies;
}

/**
 * Retrieves ingredients the same way the TCMSP herb page does:
 * POST /api/v1/tcmsp/herbs/molecules with { herb_en_name }.
 * Each MOL id is then loaded with GET /api/v1/tcmsp/molecules/{numericId}
 * (MOL000024 -> /molecules/24), plus synonyms when they are missing.
 */
export async function getHerbIngredients(
  herbId: string | number,
  session: TcmspSession,
  options: GetHerbIngredientsOptions = {},
  herbContext?: Partial<TcmspHerb>
): Promise<NormalizedTcmspIngredient[]> {
  const {
    enrichMoleculeDetails = true,
    includeSynonyms = true,
    maxEnrichCount = 300,
    concurrency = 4,
  } = options;

  const bodies = moleculeListRequestBodies(herbId, herbContext);
  let rawRows: TcmspRawMoleculeRecord[] = [];
  for (const body of bodies) {
    const res = await tcmspRequest<unknown>(
      session.baseUrl,
      TCMSP_NEW_ENDPOINTS.data.herbMolecules,
      {
        method: "POST",
        body,
        session,
      }
    );
    rawRows = extractListFromResponse<TcmspRawMoleculeRecord>(res.data);
    if (rawRows.length > 0) break;
  }

  const resolvedHerbContext: Partial<TcmspHerb> = {
    herbId: String(herbId),
    herbName: herbContext?.herbName ?? `Herb #${herbId}`,
    herbCnName: herbContext?.herbCnName ?? null,
    herbEnName: herbContext?.herbEnName ?? null,
    latinName: herbContext?.latinName ?? null,
  };

  if (!enrichMoleculeDetails && !includeSynonyms) {
    return rawRows.map((row) =>
      normalizeIngredientData(row, resolvedHerbContext, [], session.baseUrl)
    );
  }

  return mapWithConcurrency(rawRows, concurrency, async (row, index) => {
    const rawNumericId = extractNumericMoleculeId(row);
    const hasAllCoreIds = Boolean(
      row.smiles &&
        (row.inchikey || row.inchiKey) &&
        (row.pubchemCid || row.pubchem_cid)
    );
    const hasSynonyms = Boolean(
      row.moleculeSynonyms || row.molecule_synonyms || row.synonyms
    );

    const shouldFetchDetail =
      enrichMoleculeDetails &&
      index < maxEnrichCount &&
      Number.isFinite(rawNumericId) &&
      !hasAllCoreIds;
    const shouldFetchSynonyms =
      includeSynonyms &&
      index < maxEnrichCount &&
      Number.isFinite(rawNumericId) &&
      !hasSynonyms;

    if (!shouldFetchDetail && !shouldFetchSynonyms) {
      return normalizeIngredientData(
        row,
        resolvedHerbContext,
        [],
        session.baseUrl
      );
    }

    const { detail, synonyms } = await fetchMoleculeDetailAndSynonyms(
      rawNumericId,
      session,
      shouldFetchDetail,
      shouldFetchSynonyms
    );

    const mergedRaw: TcmspRawMoleculeRecord = detail
      ? { ...row, ...detail }
      : row;

    return normalizeIngredientData(
      mergedRaw,
      resolvedHerbContext,
      synonyms,
      session.baseUrl
    );
  });
}
