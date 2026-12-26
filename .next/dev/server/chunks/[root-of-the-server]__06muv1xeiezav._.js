module.exports=[(()=>{"use strict";return["[project]/app/api/tcmsp/connect/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/index.ts [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$adapter$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/adapter.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$session$2d$cookie$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/session-cookie.ts [app-route] (ecmascript)");
;
;
async function POST(request) {
    let body;
    try {
        body = await request.json();
    } catch  {
        return Response.json({
            error: "Invalid JSON request body."
        }, {
            status: 400
        });
    }
    try {
        const session = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$adapter$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authenticate"])({
            baseUrl: body.baseUrl,
            username: body.username,
            password: body.password,
            accessToken: body.accessToken
        });
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$session$2d$cookie$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["writeServerSession"])(session);
        const testResult = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$adapter$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["testConnection"])(session);
        return Response.json({
            session: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$session$2d$cookie$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeSessionForClient"])(session),
            testResult
        });
    } catch (err) {
        if (err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TcmspApiError"]) {
            const status = err.code === "AUTH_REQUIRED" ? 401 : err.code === "PERMISSION_DENIED" ? 403 : err.code === "NETWORK_ERROR" ? 502 : 400;
            return Response.json({
                error: err.message,
                code: err.code
            }, {
                status
            });
        }
        return Response.json({
            error: err instanceof Error ? err.message : "Failed to connect to TCMSP 9.0.1."
        }, {
            status: 400
        });
    }
}
}),"[project]/src/lib/integrations/tcmsp-new/adapter.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "authenticate",
    ()=>authenticate,
    "findExactHerbMatch",
    ()=>findExactHerbMatch,
    "getHerbDetails",
    ()=>getHerbDetails,
    "getHerbIngredients",
    ()=>getHerbIngredients,
    "logoutSession",
    ()=>logoutSession,
    "normalizeHerbRecord",
    ()=>normalizeHerbRecord,
    "normalizeIngredientData",
    ()=>normalizeIngredientData,
    "searchHerb",
    ()=>searchHerb,
    "testConnection",
    ()=>testConnection
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$crypto$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/crypto.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/endpoints.ts [app-route] (ecmascript)");
;
;
;
function parseNullableString(value) {
    if (value === undefined || value === null) return null;
    const text = String(value).trim();
    if (!text || text === "-" || text === "null" || text === "undefined") {
        return null;
    }
    return text;
}
function parseNullableNumber(value) {
    if (value === undefined || value === null || value === "" || value === "-") {
        return null;
    }
    const num = typeof value === "number" ? value : Number(value);
    return Number.isFinite(num) ? num : null;
}
function splitSynonyms(raw) {
    if (Array.isArray(raw)) {
        return Array.from(new Set(raw.map((v)=>parseNullableString(v)).filter((v)=>Boolean(v))));
    }
    const text = parseNullableString(raw);
    if (!text) return [];
    return Array.from(new Set(text.split(/[|;]+/).map((s)=>s.trim()).filter((s)=>Boolean(s) && s !== "-")));
}
function unwrapDataPayload(payload) {
    if (!payload || typeof payload !== "object") return payload;
    const rec = payload;
    if ("data" in rec && rec.data !== undefined) {
        return rec.data;
    }
    return payload;
}
function extractListFromResponse(payload) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== "object") return [];
    const first = unwrapDataPayload(payload);
    if (Array.isArray(first)) return first;
    if (first && typeof first === "object") {
        const rec = first;
        for (const key of [
            "data",
            "items",
            "records",
            "list",
            "rows"
        ]){
            if (Array.isArray(rec[key])) {
                return rec[key];
            }
        }
    }
    return [];
}
function extractUserProfile(payload) {
    const inner = unwrapDataPayload(payload);
    if (!inner || typeof inner !== "object") return null;
    const rec = inner;
    const userObj = rec.user && typeof rec.user === "object" ? rec.user : rec;
    const username = parseNullableString(userObj.username ?? userObj.userName);
    const displayName = parseNullableString(userObj.display_name ?? userObj.displayName ?? userObj.nickname ?? username);
    const email = parseNullableString(userObj.email);
    const phone = parseNullableString(userObj.phone);
    const roles = Array.isArray(userObj.roles) ? userObj.roles.map((r)=>String(r)) : undefined;
    if (!username && !displayName && !email && !userObj.id) {
        return null;
    }
    return {
        id: userObj.id ?? userObj.user_id,
        username: username ?? undefined,
        displayName: displayName ?? undefined,
        email: email ?? undefined,
        phone: phone ?? undefined,
        roles,
        membershipTier: parseNullableString(userObj.membership_tier ?? userObj.membershipTier ?? userObj.plan_name) ?? undefined
    };
}
function normalizeHerbRecord(raw) {
    const rawId = raw.herbId ?? raw.herb_id ?? raw.id ?? "";
    const idStr = String(rawId).trim();
    const numeric = Number.parseInt(idStr, 10);
    const herbCnName = parseNullableString(raw.herbCnName ?? raw.herb_cn_name ?? raw.chineseName);
    const herbEnName = parseNullableString(raw.herbEnName ?? raw.herb_en_name ?? raw.englishName);
    const latinName = parseNullableString(raw.latinName ?? raw.latin_name);
    const pinyinName = parseNullableString(raw.pinyinName ?? raw.pinyin_name ?? raw.herbPinyin ?? raw.herb_pinyin);
    const herbName = parseNullableString(raw.herbName ?? raw.herb_name) ?? herbEnName ?? latinName ?? herbCnName ?? (idStr ? `Herb #${idStr}` : "Unknown Herb");
    return {
        herbId: idStr,
        numericId: Number.isFinite(numeric) ? numeric : null,
        herbCode: parseNullableString(raw.herbCode ?? raw.herb_code),
        herbName,
        herbCnName,
        herbEnName,
        latinName,
        pinyinName,
        raw
    };
}
function findExactHerbMatch(herbs, query) {
    if (herbs.length !== 1) return null;
    const normalizedQuery = query.trim().replace(/\s+/g, " ").toLowerCase();
    const herb = herbs[0];
    const names = [
        herb.herbName,
        herb.herbCnName,
        herb.herbEnName,
        herb.latinName,
        herb.pinyinName
    ];
    return names.some((name)=>name?.trim().replace(/\s+/g, " ").toLowerCase() === normalizedQuery) ? herb : null;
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
    "pubchemIupacName"
]);
function normalizeIngredientData(rawMolecule, herbContext, synonymsList = [], baseUrl) {
    const moleculeId = String(rawMolecule.moleculeId ?? rawMolecule.molecule_id ?? rawMolecule.MOLECULE_ID ?? rawMolecule.id ?? rawMolecule.molId ?? rawMolecule.MOL_ID ?? rawMolecule.moleculeCode ?? "").trim();
    const molId = parseNullableString(rawMolecule.molId ?? rawMolecule.mol_id ?? rawMolecule.MOL_ID ?? rawMolecule.moleculeCode ?? rawMolecule.molecule_code);
    const moleculeName = parseNullableString(rawMolecule.moleculeName ?? rawMolecule.molecule_name ?? rawMolecule["Molecule Name"] ?? rawMolecule.displayName ?? rawMolecule.display_name) ?? molId ?? (moleculeId ? `MOL-${moleculeId}` : "Unknown Molecule");
    const combinedSynonyms = Array.from(new Set([
        ...splitSynonyms(rawMolecule.moleculeSynonyms),
        ...splitSynonyms(rawMolecule.molecule_synonyms),
        ...splitSynonyms(rawMolecule.synonyms),
        ...synonymsList
    ]));
    const additionalProperties = {};
    for (const [key, value] of Object.entries(rawMolecule)){
        if (KNOWN_MOLECULE_KEYS.has(key)) continue;
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean" || value === null) {
            additionalProperties[key] = value;
        }
    }
    const resolvedBase = baseUrl ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveTcmspNewBaseUrl"])(baseUrl).baseUrl : null;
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
        displayName: parseNullableString(rawMolecule.displayName ?? rawMolecule.display_name),
        synonyms: combinedSynonyms,
        ob: parseNullableNumber(rawMolecule.ob ?? rawMolecule.OB),
        dl: parseNullableNumber(rawMolecule.dl ?? rawMolecule.DL),
        mw: parseNullableNumber(rawMolecule.mw ?? rawMolecule.MW ?? rawMolecule["Molecular Weight"]),
        alogp: parseNullableNumber(rawMolecule.alogp ?? rawMolecule.AlogP),
        hdon: parseNullableNumber(rawMolecule.hdon ?? rawMolecule.HDON),
        hacc: parseNullableNumber(rawMolecule.hacc ?? rawMolecule.HACC),
        caco2: parseNullableNumber(rawMolecule.caco2 ?? rawMolecule.Caco2),
        bbb: parseNullableNumber(rawMolecule.bbb ?? rawMolecule.BBB),
        fasa: parseNullableNumber(rawMolecule.fasa ?? rawMolecule.FASA),
        tpsa: parseNullableNumber(rawMolecule.tpsa ?? rawMolecule.TPSA),
        rbn: parseNullableNumber(rawMolecule.rbn ?? rawMolecule.RBN),
        halflife: parseNullableNumber(rawMolecule.halflife ?? rawMolecule.hl ?? rawMolecule.HL),
        inchikey: parseNullableString(rawMolecule.inchikey ?? rawMolecule.inchiKey ?? rawMolecule.inchi_key),
        pubchemCid: parseNullableString(rawMolecule.pubchemCid ?? rawMolecule.pubchem_cid ?? rawMolecule.cid),
        cas: parseNullableString(rawMolecule.cas),
        smiles: parseNullableString(rawMolecule.smiles ?? rawMolecule.canonicalSmiles ?? rawMolecule.isomericSmiles),
        formula: parseNullableString(rawMolecule.formula ?? rawMolecule.molecularFormula ?? rawMolecule.molFomula ?? rawMolecule.molFormula),
        structurePngUrl: resolvedBase && staticMolKey ? `${resolvedBase}${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].data.moleculeStructurePng(staticMolKey)}` : null,
        structureMol2Url: resolvedBase && staticMolKey ? `${resolvedBase}${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].data.moleculeStructureMol2(staticMolKey)}` : null,
        additionalProperties,
        raw: rawMolecule
    };
}
async function fetchUserProfile(session) {
    // Match TCMSP 9.0.1 web frontend: refresh-roles (best-effort) then /users/me
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(session.baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].ums.refreshRoles, {
            method: "POST",
            session
        });
    } catch  {
    // Non-fatal if role refresh is unavailable
    }
    const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(session.baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].ums.usersMe, {
        method: "GET",
        session
    });
    return {
        user: extractUserProfile(res.data),
        cookies: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["mergeCookieStrings"])(session.sessionCookies, res.setCookieHeader)
    };
}
async function authenticate(config) {
    const { baseUrl } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveTcmspNewBaseUrl"])(config.baseUrl);
    const deviceId = config.deviceId?.trim() || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$crypto$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generateDeviceId"])();
    const rawToken = config.accessToken?.replace(/^Bearer\s+/i, "").trim();
    const username = config.username?.trim();
    const password = config.password;
    if (username && password) {
        let encryptedPassword = password;
        let keyId;
        let cookies = config.sessionCookies?.trim() || undefined;
        try {
            const pubKeyRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].ums.publicKey, {
                method: "GET",
                includeAuth: false
            });
            cookies = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["mergeCookieStrings"])(cookies, pubKeyRes.setCookieHeader);
            if (pubKeyRes.data?.ok && pubKeyRes.data.public_key) {
                encryptedPassword = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$crypto$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["encryptPasswordWithRsaOaep"])(pubKeyRes.data.public_key, password);
                keyId = pubKeyRes.data.key_id;
            }
        } catch  {
        // Matches frontend fallback behavior when public-key lookup fails
        }
        const loginBody = {
            username,
            password: encryptedPassword,
            client_type: "web-frontend",
            device_id: deviceId
        };
        if (keyId) {
            loginBody.key_id = keyId;
        }
        const loginRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].ums.loginPassword, {
            method: "POST",
            body: loginBody,
            includeAuth: false,
            headers: cookies ? {
                Cookie: cookies
            } : undefined
        });
        cookies = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["mergeCookieStrings"])(cookies, loginRes.setCookieHeader);
        const payload = unwrapDataPayload(loginRes.data) ?? loginRes.data;
        const accessToken = parseNullableString(payload?.access_token ?? payload?.token);
        const refreshToken = parseNullableString(payload?.refresh_token);
        if (!accessToken && !cookies) {
            throw new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TcmspApiError"]("Login response did not include an access token or session cookie.", "INVALID_RESPONSE", loginRes.status);
        }
        const session = {
            baseUrl,
            authMode: "credentials",
            accessToken: accessToken ?? undefined,
            refreshToken: refreshToken ?? undefined,
            sessionCookies: cookies,
            deviceId,
            authenticatedAt: new Date().toISOString()
        };
        try {
            const profileResult = await fetchUserProfile(session);
            session.user = profileResult.user;
            session.sessionCookies = profileResult.cookies;
        } catch  {
            session.user = {
                username
            };
        }
        return session;
    }
    if (rawToken) {
        const session = {
            baseUrl,
            authMode: "token",
            accessToken: rawToken,
            refreshToken: config.refreshToken?.trim() || undefined,
            sessionCookies: config.sessionCookies?.trim() || undefined,
            deviceId,
            authenticatedAt: new Date().toISOString()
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
        deviceId
    };
}
async function logoutSession(session) {
    if (!session.accessToken && !session.sessionCookies) return;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(session.baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].ums.logout, {
            method: "POST",
            body: {},
            session
        });
    } catch  {
    // Best-effort upstream logout
    }
}
async function testConnection(input) {
    const { baseUrl, redirectedFromPortal } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["resolveTcmspNewBaseUrl"])(input.baseUrl);
    let session;
    if ("authMode" in input && "deviceId" in input) {
        session = input;
    } else {
        try {
            session = await authenticate(input);
        } catch (err) {
            const apiErr = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TcmspApiError"] ? err : new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TcmspApiError"](err instanceof Error ? err.message : "Authentication failed", "AUTH_REQUIRED");
            return {
                connected: apiErr.code !== "NETWORK_ERROR",
                authenticated: false,
                requiresAuth: apiErr.code === "AUTH_REQUIRED",
                requiresSubscription: apiErr.code === "PERMISSION_DENIED",
                baseUrl,
                authMode: input.username && input.password ? "credentials" : input.accessToken ? "token" : "none",
                statusCode: apiErr.statusCode,
                message: apiErr.message,
                user: null,
                checkedEndpoints: {
                    userProfile: {
                        ok: false,
                        status: apiErr.statusCode,
                        message: apiErr.message
                    }
                }
            };
        }
    }
    let userProfileStatus = {
        ok: false,
        message: "No token or credentials provided"
    };
    let user = session.user ?? null;
    let authenticated = false;
    if (session.accessToken || session.sessionCookies) {
        try {
            const profile = await fetchUserProfile(session);
            user = profile.user;
            authenticated = true;
            userProfileStatus = {
                ok: true,
                status: 200,
                message: "Verified"
            };
        } catch (err) {
            const apiErr = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TcmspApiError"] ? err : new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TcmspApiError"]("Failed to verify session", "AUTH_REQUIRED");
            userProfileStatus = {
                ok: false,
                status: apiErr.statusCode,
                message: apiErr.message
            };
        }
    }
    let herbEndpointStatus;
    let requiresAuth = false;
    let requiresSubscription = false;
    try {
        const probe = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].data.herbList, {
            method: "POST",
            body: {
                page: 1,
                page_size: 1
            },
            session
        });
        herbEndpointStatus = {
            ok: true,
            status: probe.status,
            message: "Herb data endpoint accessible"
        };
    } catch (err) {
        const apiErr = err instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TcmspApiError"] ? err : new __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TcmspApiError"]("Herb endpoint probe failed", "UPSTREAM_ERROR");
        requiresAuth = apiErr.code === "AUTH_REQUIRED";
        requiresSubscription = apiErr.code === "PERMISSION_DENIED";
        herbEndpointStatus = {
            ok: false,
            status: apiErr.statusCode,
            message: apiErr.message
        };
    }
    const connected = userProfileStatus.ok || herbEndpointStatus.ok;
    const portalNote = redirectedFromPortal ? " (resolved www.tcmsp-e.com portal to next.tcmsp-e.com)" : "";
    let message;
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
        message = herbEndpointStatus.message || userProfileStatus.message || "Unable to connect to TCMSP 9.0.1.";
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
            herbEndpoint: herbEndpointStatus
        }
    };
}
function buildHerbSearchVariants(rawQuery) {
    const variants = [];
    const pushUnique = (val)=>{
        const clean = val.replace(/\s+/g, " ").trim();
        if (clean && !variants.some((v)=>v.toLowerCase() === clean.toLowerCase())) {
            variants.push(clean);
        }
    };
    pushUnique(rawQuery);
    // Strip parenthetical botanical author citations, e.g. "(Fisch.) Benth. Et Hook"
    const withoutParens = rawQuery.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
    // Remove trailing botanical authority fragments like "Benth. et Hook. f." or "L."
    const withoutAuthors = withoutParens.replace(/\b(?:et|ex|var\.|subsp\.|f\.|L\.|DC\.|Benth\.|Hook\.|Mill\.|Wall\.|Sieb\.|Zucc\.)\b.*$/i, "").replace(/[.,;]+$/g, "").trim();
    if (withoutParens) pushUnique(withoutParens);
    if (withoutAuthors) pushUnique(withoutAuthors);
    // Handle abbreviated genus like "A. Dahurica" -> try species epithet "Dahurica"
    const abbrevMatch = (withoutAuthors || withoutParens).match(/^[A-Za-z]\.\s+([A-Za-z-]{3,})/);
    if (abbrevMatch?.[1]) {
        pushUnique(abbrevMatch[1]);
    }
    return variants;
}
async function searchHerb(query, session, options = {}) {
    const trimmed = query.trim();
    if (!trimmed) {
        throw new Error("Herb name query must not be empty.");
    }
    const { page = 1, pageSize = 20, searchField = "herbAllName" } = options;
    // Chinese queries should not go through botanical Latin-name stripping.
    const looksChinese = /[\u4e00-\u9fff]/.test(trimmed);
    const queryVariants = looksChinese ? [
        trimmed
    ] : buildHerbSearchVariants(trimmed);
    const fieldsToTry = searchField === "herbAllName" ? [
        "herbAllName",
        "herbEnName"
    ] : [
        searchField
    ];
    for (const variant of queryVariants){
        for (const field of fieldsToTry){
            try {
                const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(session.baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].data.herbList, {
                    method: "POST",
                    body: {
                        [field]: variant,
                        page,
                        pageSize,
                        sorters: [],
                        filters: {
                            logical: "and",
                            conditions: []
                        }
                    },
                    session
                });
                const rows = extractListFromResponse(res.data);
                if (rows.length > 0) {
                    return rows.map(normalizeHerbRecord);
                }
            } catch  {
            // Some field/variant combinations are rejected by TCMSP; keep trying.
            }
        }
    }
    return [];
}
async function getHerbDetails(herbIdOrRecord, session) {
    if (typeof herbIdOrRecord === "object" && herbIdOrRecord !== null) {
        return herbIdOrRecord;
    }
    const idStr = String(herbIdOrRecord).trim();
    if (!idStr) return null;
    // Query herb_list by herbId or herbAllName to locate the authoritative record
    const numeric = Number.parseInt(idStr, 10);
    const body = Number.isFinite(numeric) ? {
        herbId: numeric,
        page: 1,
        page_size: 10
    } : {
        herbAllName: idStr,
        page: 1,
        page_size: 10
    };
    const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(session.baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].data.herbList, {
        method: "POST",
        body,
        session
    });
    const rows = extractListFromResponse(res.data).map(normalizeHerbRecord);
    if (rows.length === 0) return null;
    const exact = rows.find((h)=>h.herbId === idStr || Number.isFinite(numeric) && h.numericId === numeric);
    return exact ?? null;
}
async function mapWithConcurrency(items, limit, worker) {
    const results = new Array(items.length);
    let cursor = 0;
    const workerCount = Math.max(1, Math.min(limit, items.length));
    await Promise.all(Array.from({
        length: workerCount
    }, async ()=>{
        while(cursor < items.length){
            const current = cursor++;
            results[current] = await worker(items[current], current);
        }
    }));
    return results;
}
async function fetchMoleculeDetailAndSynonyms(numericMoleculeId, session, includeDetail, includeSynonyms) {
    const [detailResult, synonymsResult] = await Promise.all([
        includeDetail ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(session.baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].data.moleculeDetail(numericMoleculeId), {
            method: "GET",
            session
        }).then((r)=>{
            const inner = unwrapDataPayload(r.data);
            return inner && typeof inner === "object" ? inner : null;
        }).catch(()=>null) : Promise.resolve(null),
        includeSynonyms ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(session.baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].data.moleculeSynonymsList, {
            method: "POST",
            body: {
                molecule_id: numericMoleculeId
            },
            session
        }).then((r)=>{
            const rows = extractListFromResponse(r.data);
            const collected = [];
            for (const row of rows){
                collected.push(...splitSynonyms(row.moleculeSynonyms ?? row.molecule_synonyms ?? row.synonym));
            }
            return Array.from(new Set(collected));
        }).catch(()=>[]) : Promise.resolve([])
    ]);
    return {
        detail: detailResult,
        synonyms: synonymsResult
    };
}
function parsePositiveInt(value) {
    if (value === undefined || value === null) return Number.NaN;
    const cleaned = String(value).trim().replace(/^MOL0*/i, "");
    if (!/^\d+$/.test(cleaned)) return Number.NaN;
    const parsed = Number.parseInt(cleaned, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : Number.NaN;
}
/**
 * TCMSP opens a molecule from its MOL id: MOL000024 -> GET /molecules/24.
 * Prefer the numeric moleculeId, then the MOL code.
 */ function extractNumericMoleculeId(row) {
    const candidates = [
        row.moleculeId,
        row.molecule_id,
        row.id,
        row.molId,
        row.mol_id,
        row.moleculeCode,
        row.molecule_code
    ];
    for (const cand of candidates){
        const parsed = parsePositiveInt(cand);
        if (Number.isFinite(parsed)) return parsed;
    }
    return Number.NaN;
}
function moleculeListRequestBodies(herbId, herbContext) {
    const bodies = [];
    const seen = new Set();
    const push = (body)=>{
        const key = JSON.stringify(body);
        if (seen.has(key)) return;
        seen.add(key);
        bodies.push(body);
    };
    const englishName = (herbContext?.herbEnName || herbContext?.latinName || "").trim();
    if (englishName) {
        push({
            herb_en_name: englishName
        });
    }
    const numericHerbId = parsePositiveInt(herbId);
    if (Number.isFinite(numericHerbId)) {
        push({
            herbId: numericHerbId
        });
    } else {
        const rawName = String(herbId).trim();
        if (rawName && rawName !== englishName) {
            push({
                herb_en_name: rawName
            });
        }
    }
    return bodies;
}
async function getHerbIngredients(herbId, session, options = {}, herbContext) {
    const { enrichMoleculeDetails = true, includeSynonyms = true, maxEnrichCount = 300, concurrency = 4 } = options;
    const bodies = moleculeListRequestBodies(herbId, herbContext);
    let rawRows = [];
    for (const body of bodies){
        const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["tcmspRequest"])(session.baseUrl, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_NEW_ENDPOINTS"].data.herbMolecules, {
            method: "POST",
            body,
            session
        });
        rawRows = extractListFromResponse(res.data);
        if (rawRows.length > 0) break;
    }
    const resolvedHerbContext = {
        herbId: String(herbId),
        herbName: herbContext?.herbName ?? `Herb #${herbId}`,
        herbCnName: herbContext?.herbCnName ?? null,
        herbEnName: herbContext?.herbEnName ?? null,
        latinName: herbContext?.latinName ?? null
    };
    if (!enrichMoleculeDetails && !includeSynonyms) {
        return rawRows.map((row)=>normalizeIngredientData(row, resolvedHerbContext, [], session.baseUrl));
    }
    return mapWithConcurrency(rawRows, concurrency, async (row, index)=>{
        const rawNumericId = extractNumericMoleculeId(row);
        const hasAllCoreIds = Boolean(row.smiles && (row.inchikey || row.inchiKey) && (row.pubchemCid || row.pubchem_cid));
        const hasSynonyms = Boolean(row.moleculeSynonyms || row.molecule_synonyms || row.synonyms);
        const shouldFetchDetail = enrichMoleculeDetails && index < maxEnrichCount && Number.isFinite(rawNumericId) && !hasAllCoreIds;
        const shouldFetchSynonyms = includeSynonyms && index < maxEnrichCount && Number.isFinite(rawNumericId) && !hasSynonyms;
        if (!shouldFetchDetail && !shouldFetchSynonyms) {
            return normalizeIngredientData(row, resolvedHerbContext, [], session.baseUrl);
        }
        const { detail, synonyms } = await fetchMoleculeDetailAndSynonyms(rawNumericId, session, shouldFetchDetail, shouldFetchSynonyms);
        const mergedRaw = detail ? {
            ...row,
            ...detail
        } : row;
        return normalizeIngredientData(mergedRaw, resolvedHerbContext, synonyms, session.baseUrl);
    });
}
}),"[project]/src/lib/integrations/tcmsp-new/client.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "TcmspApiError",
    ()=>TcmspApiError,
    "extractCookiePairsFromHeaders",
    ()=>extractCookiePairsFromHeaders,
    "mergeCookieStrings",
    ()=>mergeCookieStrings,
    "tcmspRequest",
    ()=>tcmspRequest
]);
class TcmspApiError extends Error {
    code;
    statusCode;
    upstreamCode;
    constructor(message, code, statusCode, upstreamCode){
        super(message);
        this.name = "TcmspApiError";
        this.code = code;
        this.statusCode = statusCode;
        this.upstreamCode = upstreamCode;
    }
}
function extractCookiePairsFromHeaders(headers) {
    const getSetCookie = headers.getSetCookie;
    const rawList = typeof getSetCookie === "function" ? getSetCookie.call(headers) : headers.get("set-cookie") ? [
        headers.get("set-cookie")
    ] : [];
    const pairs = rawList.map((entry)=>entry.split(";")[0]?.trim()).filter((pair)=>Boolean(pair && pair.includes("=")));
    return pairs.length > 0 ? pairs.join("; ") : null;
}
function mergeCookieStrings(existing, incoming) {
    const map = new Map();
    for (const source of [
        existing,
        incoming || undefined
    ]){
        if (!source) continue;
        for (const part of source.split(";")){
            const trimmed = part.trim();
            const eqIdx = trimmed.indexOf("=");
            if (eqIdx > 0) {
                map.set(trimmed.slice(0, eqIdx).trim(), trimmed.slice(eqIdx + 1).trim());
            }
        }
    }
    if (map.size === 0) return undefined;
    return Array.from(map.entries()).map(([k, v])=>`${k}=${v}`).join("; ");
}
function extractErrorMessage(payload, fallback) {
    if (!payload || typeof payload !== "object") return fallback;
    const record = payload;
    if (record.error && typeof record.error === "object" && "message" in record.error && typeof record.error.message === "string") {
        return record.error.message;
    }
    if (typeof record.message === "string" && record.message.trim()) {
        return record.message;
    }
    if (typeof record.detail === "string" && record.detail.trim()) {
        return record.detail;
    }
    return fallback;
}
function isSuccessfulEnvelope(payload) {
    if (!payload || typeof payload !== "object") return true;
    const record = payload;
    if (record.error && typeof record.error === "object") {
        const err = record.error;
        if (err.code) return false;
    }
    if ("code" in record && record.code !== undefined && record.code !== null) {
        return record.code === 200 || record.code === "0000" || record.code === 0;
    }
    return true;
}
async function tcmspRequest(baseUrl, path, options = {}) {
    const { method = "GET", body, query, headers: extraHeaders, timeoutMs = 20_000, session, includeAuth = true } = options;
    const url = new URL(path, baseUrl);
    if (query) {
        for (const [key, value] of Object.entries(query)){
            if (value !== undefined && value !== null && value !== "") {
                url.searchParams.set(key, String(value));
            }
        }
    }
    const headers = {
        "Content-Type": "application/json;charset=utf-8",
        Accept: "application/json, text/plain, */*",
        ...extraHeaders
    };
    if (includeAuth && session?.accessToken) {
        const cleanToken = session.accessToken.replace(/^Bearer\s+/i, "").trim();
        if (cleanToken) {
            headers.Authorization = `Bearer ${cleanToken}`;
        }
    }
    if (includeAuth && session?.sessionCookies) {
        headers.Cookie = session.sessionCookies;
    }
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), timeoutMs);
    let response;
    try {
        response = await fetch(url.toString(), {
            method,
            headers,
            body: body !== undefined && method !== "GET" ? JSON.stringify(body) : undefined,
            signal: controller.signal,
            cache: "no-store"
        });
    } catch (err) {
        clearTimeout(timer);
        const message = err instanceof Error && err.name === "AbortError" ? `Request to TCMSP timed out after ${timeoutMs}ms` : `Failed to reach TCMSP at ${baseUrl}`;
        throw new TcmspApiError(message, "NETWORK_ERROR");
    } finally{
        clearTimeout(timer);
    }
    const setCookieHeader = extractCookiePairsFromHeaders(response.headers);
    const rawText = await response.text();
    let parsed = null;
    if (rawText) {
        try {
            parsed = JSON.parse(rawText);
        } catch  {
            if (!response.ok) {
                throw new TcmspApiError(`TCMSP returned HTTP ${response.status}`, response.status === 401 ? "AUTH_REQUIRED" : response.status === 403 ? "PERMISSION_DENIED" : "UPSTREAM_ERROR", response.status);
            }
            throw new TcmspApiError("TCMSP returned a non-JSON response.", "INVALID_RESPONSE", response.status);
        }
    }
    if (response.status === 401) {
        throw new TcmspApiError(extractErrorMessage(parsed, "Authentication is required by TCMSP 9.0.1 (HTTP 401)."), "AUTH_REQUIRED", 401);
    }
    if (response.status === 403) {
        throw new TcmspApiError(extractErrorMessage(parsed, "Access denied or subscription/permission required by TCMSP 9.0.1 (HTTP 403)."), "PERMISSION_DENIED", 403);
    }
    if (response.status === 404) {
        throw new TcmspApiError(extractErrorMessage(parsed, `Endpoint or record not found: ${path}`), "NOT_FOUND", 404);
    }
    if (!response.ok) {
        throw new TcmspApiError(extractErrorMessage(parsed, `TCMSP returned HTTP ${response.status}`), "UPSTREAM_ERROR", response.status);
    }
    if (!isSuccessfulEnvelope(parsed)) {
        const rec = parsed;
        const errObj = rec.error && typeof rec.error === "object" ? rec.error : null;
        const upstreamCode = errObj?.code ?? rec.code;
        const msg = extractErrorMessage(parsed, "TCMSP returned an error response");
        const lower = msg.toLowerCase();
        const mappedCode = lower.includes("login required") || lower.includes("unauthorized") || upstreamCode === 401 ? "AUTH_REQUIRED" : lower.includes("permission") || lower.includes("subscription") || lower.includes("membership") || upstreamCode === 403 ? "PERMISSION_DENIED" : "UPSTREAM_ERROR";
        throw new TcmspApiError(msg, mappedCode, response.status, upstreamCode);
    }
    return {
        status: response.status,
        data: parsed,
        setCookieHeader
    };
}
}),"[project]/src/lib/integrations/tcmsp-new/crypto.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "encryptPasswordWithRsaOaep",
    ()=>encryptPasswordWithRsaOaep,
    "generateDeviceId",
    ()=>generateDeviceId
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
;
function encryptPasswordWithRsaOaep(publicKeyPem, password) {
    const normalizedPem = publicKeyPem.includes("BEGIN PUBLIC KEY") ? publicKeyPem : `-----BEGIN PUBLIC KEY-----\n${publicKeyPem}\n-----END PUBLIC KEY-----`;
    const encrypted = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].publicEncrypt({
        key: normalizedPem,
        padding: __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256"
    }, Buffer.from(password, "utf8"));
    return encrypted.toString("base64");
}
function generateDeviceId() {
    return `crawler-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomUUID()}`;
}
}),"[project]/src/lib/integrations/tcmsp-new/endpoints.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "TCMSP_NEW_ENDPOINTS",
    ()=>TCMSP_NEW_ENDPOINTS,
    "buildTcmspHerbPageUrl",
    ()=>buildTcmspHerbPageUrl,
    "parseHerbEnNameInput",
    ()=>parseHerbEnNameInput,
    "resolveTcmspNewBaseUrl",
    ()=>resolveTcmspNewBaseUrl
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/types.ts [app-route] (ecmascript)");
;
const TCMSP_NEW_ENDPOINTS = {
    ums: {
        publicKey: "/api/tcmsp-ums/auth/public-key",
        loginPassword: "/api/tcmsp-ums/auth/login/password",
        logout: "/api/tcmsp-ums/logout",
        usersMe: "/api/tcmsp-ums/users/me",
        refreshRoles: "/api/tcmsp-ums/users/me/refresh-roles"
    },
    data: {
        herbList: "/api/v1/tcmsp/herbs/herb_list",
        herbMolecules: "/api/v1/tcmsp/herbs/molecules",
        herbMoleculeTargetList: "/api/v1/tcmsp/herbs/molecule_target_list",
        herbTargetDiseaseList: "/api/v1/tcmsp/herbs/target_disease_list",
        herbChildren: (id)=>`/api/v1/tcmsp/childrens/${encodeURIComponent(String(id))}`,
        herbParents: (id)=>`/api/v1/tcmsp/parents/${encodeURIComponent(String(id))}`,
        moleculeList: "/api/v1/tcmsp/molecules/molecule_list",
        moleculeDetail: (id)=>`/api/v1/tcmsp/molecules/${encodeURIComponent(String(id))}`,
        moleculeSynonymsList: "/api/v1/tcmsp/molecules/molecule_synonyms_list",
        moleculeHerbList: "/api/v1/tcmsp/molecules/molecule_herb_list",
        moleculeTargetList: "/api/v1/tcmsp/molecules/molecule_target_list",
        moleculeDiseaseList: "/api/v1/tcmsp/molecules/molecule_disease_list",
        moleculeStructurePng: (molId)=>`/api/v1/static/png/${encodeURIComponent(molId)}.png`,
        moleculeStructureMol2: (molId)=>`/api/v1/static/mol2/${encodeURIComponent(molId)}.mol2`
    }
};
function resolveTcmspNewBaseUrl(input) {
    const raw = (input || "").trim();
    if (!raw) {
        return {
            baseUrl: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_TCMSP_NEW_BASE_URL"],
            redirectedFromPortal: false
        };
    }
    let parsed;
    try {
        parsed = new URL(raw);
    } catch  {
        throw new Error("Invalid TCMSP Base URL. Expected a valid https:// URL.");
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("TCMSP Base URL must use http:// or https://.");
    }
    const hostname = parsed.hostname.toLowerCase();
    if (hostname === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_LEGACY_HOST"] || hostname.startsWith("old.")) {
        throw new Error("Legacy TCMSP 2.3 (old.tcmsp-e.com) is prohibited. Use the new TCMSP 9.0.1 URL (https://next.tcmsp-e.com).");
    }
    // www.tcmsp-e.com is the static portal page that links to https://next.tcmsp-e.com
    if (hostname === __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["TCMSP_PORTAL_HOST"] || hostname === "tcmsp-e.com") {
        return {
            baseUrl: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_TCMSP_NEW_BASE_URL"],
            redirectedFromPortal: true
        };
    }
    return {
        baseUrl: parsed.origin,
        redirectedFromPortal: false
    };
}
function buildTcmspHerbPageUrl(baseUrl, herbEnName) {
    const url = new URL("/herb", resolveTcmspNewBaseUrl(baseUrl).baseUrl);
    url.searchParams.set("herbEnName", herbEnName);
    return url.toString();
}
function parseHerbEnNameInput(input) {
    const trimmed = input.trim();
    if (!trimmed) return "";
    try {
        const url = new URL(trimmed);
        const fromQuery = url.searchParams.get("herbEnName");
        if (fromQuery?.trim()) return fromQuery.trim();
    } catch  {
    // Plain herb name, not a URL.
    }
    return trimmed;
}
}),"[project]/src/lib/integrations/tcmsp-new/index.ts [app-route] (ecmascript) <locals>",((__turbopack_context__) => {


__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$adapter$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/adapter.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/endpoints.ts [app-route] (ecmascript)");
;
;
;
;
}),"[project]/src/lib/integrations/tcmsp-new/types.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "DEFAULT_TCMSP_NEW_BASE_URL",
    ()=>DEFAULT_TCMSP_NEW_BASE_URL,
    "TCMSP_LEGACY_HOST",
    ()=>TCMSP_LEGACY_HOST,
    "TCMSP_PORTAL_HOST",
    ()=>TCMSP_PORTAL_HOST
]);
const DEFAULT_TCMSP_NEW_BASE_URL = "https://next.tcmsp-e.com";
const TCMSP_PORTAL_HOST = "www.tcmsp-e.com";
const TCMSP_LEGACY_HOST = "old.tcmsp-e.com";
}),"[project]/src/lib/server/session-cookie.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "clearServerSession",
    ()=>clearServerSession,
    "readServerSession",
    ()=>readServerSession,
    "sanitizeSessionForClient",
    ()=>sanitizeSessionForClient,
    "writeServerSession",
    ()=>writeServerSession
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/headers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$index$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/index.ts [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/tcmsp-new/types.ts [app-route] (ecmascript)");
;
;
;
const COOKIE_NAME = "tcmsp_new_session";
const MAX_COOKIE_PAYLOAD_BYTES = 3000;
const g = globalThis;
function getEncryptionKey() {
    const envSecret = process.env.TCMSP_SESSION_SECRET;
    if (envSecret && envSecret.length >= 16) {
        return __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHash("sha256").update(envSecret).digest();
    }
    if (!g.__tcmspSessionSecret) {
        g.__tcmspSessionSecret = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(32);
    }
    return g.__tcmspSessionSecret;
}
function getSessionMap() {
    if (!g.__tcmspSessionMap) {
        g.__tcmspSessionMap = new Map();
    }
    return g.__tcmspSessionMap;
}
function encryptJson(obj) {
    const key = getEncryptionKey();
    const iv = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(12);
    const cipher = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createCipheriv("aes-256-gcm", key, iv);
    const json = Buffer.from(JSON.stringify(obj), "utf8");
    const encrypted = Buffer.concat([
        cipher.update(json),
        cipher.final()
    ]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([
        iv,
        tag,
        encrypted
    ]).toString("base64url");
}
function decryptJson(token) {
    try {
        const raw = Buffer.from(token, "base64url");
        if (raw.length < 28) return null;
        const iv = raw.subarray(0, 12);
        const tag = raw.subarray(12, 28);
        const ciphertext = raw.subarray(28);
        const key = getEncryptionKey();
        const decipher = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createDecipheriv("aes-256-gcm", key, iv);
        decipher.setAuthTag(tag);
        const decrypted = Buffer.concat([
            decipher.update(ciphertext),
            decipher.final()
        ]);
        return JSON.parse(decrypted.toString("utf8"));
    } catch  {
        return null;
    }
}
function sanitizeSessionForClient(session) {
    if (!session) {
        return {
            hasSession: false,
            authenticated: false,
            baseUrl: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$tcmsp$2d$new$2f$types$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_TCMSP_NEW_BASE_URL"],
            authMode: "none",
            user: null,
            authenticatedAt: null
        };
    }
    return {
        hasSession: true,
        authenticated: session.authMode !== "none" && Boolean(session.accessToken || session.sessionCookies),
        baseUrl: session.baseUrl,
        authMode: session.authMode,
        user: session.user ?? null,
        authenticatedAt: session.authenticatedAt ?? null
    };
}
async function readServerSession() {
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    const rawCookie = cookieStore.get(COOKIE_NAME)?.value;
    if (!rawCookie) return null;
    const envelope = decryptJson(rawCookie);
    if (!envelope?.sid) return null;
    const memSession = getSessionMap().get(envelope.sid);
    if (memSession) return memSession;
    if (envelope.session) {
        getSessionMap().set(envelope.sid, envelope.session);
        return envelope.session;
    }
    return null;
}
async function writeServerSession(session) {
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    const sid = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomUUID();
    getSessionMap().set(sid, session);
    let payload = encryptJson({
        sid,
        session
    });
    if (Buffer.byteLength(payload, "utf8") > MAX_COOKIE_PAYLOAD_BYTES) {
        payload = encryptJson({
            sid
        });
    }
    cookieStore.set(COOKIE_NAME, payload, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: ("TURBOPACK compile-time value", "development") === "production",
        maxAge: 60 * 60 * 24
    });
}
async function clearServerSession() {
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    const rawCookie = cookieStore.get(COOKIE_NAME)?.value;
    if (rawCookie) {
        const envelope = decryptJson(rawCookie);
        if (envelope?.sid) {
            getSessionMap().delete(envelope.sid);
        }
    }
    cookieStore.delete(COOKIE_NAME);
}
})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:crypto [external] (node:crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__06muv1xeiezav._.js.map