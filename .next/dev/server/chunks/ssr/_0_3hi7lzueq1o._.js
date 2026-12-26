(()=>{"use strict";module.exports=["[project]/app/components/TcmspCrawlerApp.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>TcmspCrawlerApp
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/adme.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/admetlab.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/biotransformer.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pathway$2d$analysis$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/pathway-analysis.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/pharmacology.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/string-db.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/swisstargetprediction.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
;
function formatMetric(value, digits = 2) {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return "—";
    }
    return Number.isInteger(value) ? String(value) : value.toFixed(digits);
}
/** Full enrichment pipeline finished for one compound. */ function isPipelineComplete(row) {
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(row.metabolism).length > 0) return false;
    if (!row.admet || !row.swissTarget) return false;
    // STP finished but no qualifying UniProt → STRING/Disease/Pharm not applicable.
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(row).length === 0) return true;
    return Boolean(row.stringMapping && row.diseaseTargets && row.pathwayAnalysis);
}
/** Default TCMSP Bearer JWT for local use (expires; paste a fresh token when needed). */ const DEFAULT_TCMSP_ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJ0Y21zcC11bXMiLCJzdWIiOiI1YTFkYjMyNC0yMzVhLTQwM2UtODNlMC0yYjQ4MjQ0ZDgyMTEiLCJ1aWQiOiI2Yjk3MzhhNy0zYWRhLTRlNzAtOTI2MS0xNTNmODAyY2RiZmMiLCJqdGkiOiJhYWQyODdlZWYzZDEyZjBlOGVkZjMwZWE1YzAwODQ1NCIsImlhdCI6MTc5NzA2MzgxMywiZXhwIjoxNzk3NjY4NjEzLCJyb2xlcyI6WyJ0Y21zcC11c2VyIl0sImNsaWVudF90eXBlIjoid2ViLWZyb250ZW5kIn0.2AvXyHy5nKeCFFkK6HItfTSydYRuOR9nWbiDDa0ZVxI";
function TcmspCrawlerApp() {
    const [baseUrl, setBaseUrl] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("https://next.tcmsp-e.com");
    const [username, setUsername] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [password, setPassword] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [accessToken, setAccessToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(DEFAULT_TCMSP_ACCESS_TOKEN);
    const [session, setSession] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        hasSession: false,
        authenticated: false,
        baseUrl: "https://next.tcmsp-e.com",
        authMode: "none",
        user: null,
        authenticatedAt: null
    });
    const [testResult, setTestResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authLoading, setAuthLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [testLoading, setTestLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [authError, setAuthError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [herbQuery, setHerbQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [herbIdInput, setHerbIdInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [enrichMoleculeDetails, setEnrichMoleculeDetails] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [includePubChem, setIncludePubChem] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(true);
    const [crawlLoading, setCrawlLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [crawlStep, setCrawlStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [crawlError, setCrawlError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [crawlResult, setCrawlResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [candidateHerbs, setCandidateHerbs] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [tableFilter, setTableFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [admeFilterOnly, setAdmeFilterOnly] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [selectedRecord, setSelectedRecord] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [exportLoading, setExportLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [importLoading, setImportLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const importInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [metabolismLoading, setMetabolismLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [metabolismStep, setMetabolismStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [admetLoading, setAdmetLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [admetStep, setAdmetStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [stpLoading, setStpLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [stpStep, setStpStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [stringLoading, setStringLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [stringStep, setStringStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [diseaseLoading, setDiseaseLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [diseaseStep, setDiseaseStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [pharmLoading, setPharmLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [pharmStep, setPharmStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [pipelineLoading, setPipelineLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [pipelineStep, setPipelineStep] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const pipelineAbortRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(false);
    const [infoToast, setInfoToast] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let active = true;
        fetch("/api/tcmsp/session", {
            cache: "no-store"
        }).then((res)=>res.json()).then((data)=>{
            if (!active || !data.session) return;
            setSession(data.session);
            if (data.session.baseUrl) {
                setBaseUrl(data.session.baseUrl);
            }
        }).catch(()=>{
        // Ignore initial session check failure
        });
        return ()=>{
            active = false;
        };
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const message = pipelineStep || pharmStep || diseaseStep || stringStep || stpStep || admetStep || metabolismStep || crawlStep;
        if (!message) return;
        setInfoToast(message);
        const timer = window.setTimeout(()=>setInfoToast(null), 4000);
        return ()=>window.clearTimeout(timer);
    }, [
        crawlStep,
        metabolismStep,
        admetStep,
        stpStep,
        stringStep,
        diseaseStep,
        pharmStep,
        pipelineStep
    ]);
    async function handleConnect(e) {
        e.preventDefault();
        setAuthLoading(true);
        setAuthError(null);
        try {
            const response = await fetch("/api/tcmsp/connect", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    baseUrl,
                    username: username.trim() || undefined,
                    password: password || undefined,
                    accessToken: accessToken.trim() || undefined
                })
            });
            const data = await response.json();
            if (!response.ok) {
                setAuthError(data.error || "Failed to connect to TCMSP 9.0.1.");
                return;
            }
            if (data.session) {
                setSession(data.session);
            }
            if (data.testResult) {
                setTestResult(data.testResult);
            }
            // Clear password; restore default JWT for the next reconnect.
            setPassword("");
            setAccessToken(DEFAULT_TCMSP_ACCESS_TOKEN);
        } catch  {
            setAuthError("Network error while connecting to server.");
        } finally{
            setAuthLoading(false);
        }
    }
    async function handleTestConnection() {
        setTestLoading(true);
        setAuthError(null);
        try {
            const response = await fetch("/api/tcmsp/test", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    baseUrl,
                    username: username.trim() || undefined,
                    password: password || undefined,
                    accessToken: accessToken.trim() || undefined,
                    useStoredSession: true
                })
            });
            const data = await response.json();
            if (!response.ok) {
                setAuthError(data.error || "Connection test failed.");
                return;
            }
            if (data.testResult) {
                setTestResult(data.testResult);
            }
        } catch  {
            setAuthError("Failed to run connection test.");
        } finally{
            setTestLoading(false);
        }
    }
    async function handleDisconnect() {
        setAuthLoading(true);
        setAuthError(null);
        try {
            const res = await fetch("/api/tcmsp/session", {
                method: "DELETE"
            });
            const data = await res.json();
            if (data.session) {
                setSession(data.session);
            }
            setTestResult(null);
        } catch  {
            setAuthError("Failed to disconnect session.");
        } finally{
            setAuthLoading(false);
        }
    }
    async function runCrawl(options) {
        const searchMode = options?.searchMode ?? "english";
        const trimmed = (options?.overrideHerbName ?? herbQuery).trim();
        const resolvedHerbId = (options?.overrideHerbId ?? herbIdInput).trim();
        if (!trimmed && !resolvedHerbId) {
            setCrawlError("Please enter a herb English or Chinese name (e.g. A. Dahurica..., 白芷) or a Herb ID.");
            return;
        }
        setCrawlLoading(true);
        setCrawlError(null);
        if (!options?.overrideHerbId && !options?.overrideHerbName) {
            setCandidateHerbs([]);
        }
        setCrawlStep(searchMode === "chinese" ? includePubChem ? "Chinese search: herb_list → herbEnName → molecules + PubChem..." : "Chinese search: herb_list → herbEnName → molecules..." : includePubChem ? "English search: herbEnName → molecules + PubChem..." : "English search: herbEnName → molecules...");
        try {
            const response = await fetch("/api/tcmsp/crawl", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    herbName: trimmed,
                    herbId: resolvedHerbId || undefined,
                    baseUrl,
                    includePubChem,
                    enrichMoleculeDetails,
                    searchMode
                })
            });
            const data = await response.json();
            if (!response.ok) {
                if (response.status === 409 && data.code === "HERB_SELECTION_REQUIRED" && data.candidateHerbs) {
                    setCandidateHerbs(data.candidateHerbs);
                    setCrawlResult(null);
                }
                setCrawlError(data.error || `Crawl failed with status ${response.status}.`);
                return;
            }
            setCrawlResult(data);
            setCandidateHerbs([]);
            setSelectedRecord(null);
            if (data.herb?.herbEnName && searchMode === "chinese") {
                setHerbQuery(data.herb.herbEnName);
            }
        } catch  {
            setCrawlError("Network error while executing herb crawl pipeline.");
        } finally{
            setCrawlLoading(false);
            setCrawlStep(null);
        }
    }
    const filteredRecords = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!crawlResult) return [];
        const q = tableFilter.trim().toLowerCase();
        return crawlResult.records.filter(({ tcmsp, pubchem })=>{
            if (admeFilterOnly && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesFilter"])(tcmsp.ob, tcmsp.dl)) {
                return false;
            }
            if (!q) return true;
            const haystack = [
                tcmsp.moleculeId,
                tcmsp.molId,
                tcmsp.moleculeName,
                tcmsp.displayName,
                tcmsp.synonyms.join(" "),
                tcmsp.inchikey,
                tcmsp.cas,
                pubchem.cid ? String(pubchem.cid) : "",
                pubchem.smiles,
                pubchem.inchikey
            ].filter(Boolean).join(" ").toLowerCase();
            return haystack.includes(q);
        });
    }, [
        crawlResult,
        tableFilter,
        admeFilterOnly
    ]);
    const admePassedRecords = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (!crawlResult) return [];
        return crawlResult.records.filter((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesFilter"])(row.tcmsp.ob, row.tcmsp.dl));
    }, [
        crawlResult
    ]);
    const bioTransformerCandidates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return admePassedRecords.filter((row)=>Boolean(row.pubchem.smiles || row.tcmsp.smiles || row.pubchem.connectivitySmiles));
    }, [
        admePassedRecords
    ]);
    const bioTransformerPending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return bioTransformerCandidates.filter((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(row.metabolism).length > 0);
    }, [
        bioTransformerCandidates
    ]);
    const admetCandidates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return filteredRecords.filter((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectAdmetMoleculesFromRecord"])(row).length > 0);
    }, [
        filteredRecords
    ]);
    const admetPending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return admetCandidates.filter((row)=>!row.admet);
    }, [
        admetCandidates
    ]);
    const stpCandidates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return filteredRecords.filter((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectSwissTargetMoleculesFromRecord"])(row).length > 0);
    }, [
        filteredRecords
    ]);
    const stpPending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return stpCandidates.filter((row)=>!row.swissTarget);
    }, [
        stpCandidates
    ]);
    const stringCandidates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return filteredRecords.filter((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(row).length > 0);
    }, [
        filteredRecords
    ]);
    const stringPending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return stringCandidates.filter((row)=>!row.stringMapping);
    }, [
        stringCandidates
    ]);
    const diseaseCandidates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return filteredRecords.filter((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(row).length > 0);
    }, [
        filteredRecords
    ]);
    const diseasePending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return diseaseCandidates.filter((row)=>!row.diseaseTargets);
    }, [
        diseaseCandidates
    ]);
    const pharmCandidates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return filteredRecords.filter((row)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pathway$2d$analysis$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canRunPathwayAnalysis"])(row));
    }, [
        filteredRecords
    ]);
    const pharmPending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return pharmCandidates.filter((row)=>!row.pathwayAnalysis);
    }, [
        pharmCandidates
    ]);
    const pipelineCandidates = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return bioTransformerCandidates;
    }, [
        bioTransformerCandidates
    ]);
    const pipelinePending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        return pipelineCandidates.filter((row)=>!isPipelineComplete(row));
    }, [
        pipelineCandidates
    ]);
    const anyEnrichmentLoading = metabolismLoading || admetLoading || stpLoading || stringLoading || diseaseLoading || pharmLoading || pipelineLoading || crawlLoading;
    const recordKey = (row)=>`${row.tcmsp.moleculeId}:${row.tcmsp.molId ?? ""}`;
    function bioTransformerActionLabel(row) {
        const pending = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(row.metabolism);
        if (!row.metabolism) return "BioTransformer";
        if (pending.length > 0) return "Continue";
        return "Done";
    }
    function updatedRecordLookup(row) {
        if (!crawlResult) return row;
        const key = recordKey(row);
        return crawlResult.records.find((item)=>recordKey(item) === key) ?? row;
    }
    /** Merge enrichment fields so parallel streams (ADMET ∥ STP) do not clobber each other. */ function mergeEnrichmentFields(current, incoming) {
        return {
            ...current,
            tcmsp: incoming.tcmsp ?? current.tcmsp,
            pubchem: incoming.pubchem ?? current.pubchem,
            metabolism: incoming.metabolism ?? current.metabolism,
            admet: incoming.admet ?? current.admet,
            swissTarget: incoming.swissTarget ?? current.swissTarget,
            stringMapping: incoming.stringMapping ?? current.stringMapping,
            diseaseTargets: incoming.diseaseTargets ?? current.diseaseTargets,
            pathwayAnalysis: incoming.pathwayAnalysis ?? current.pathwayAnalysis
        };
    }
    function applyRecordUpdates(updatedByKey) {
        setCrawlResult((prev)=>{
            if (!prev) return prev;
            return {
                ...prev,
                records: prev.records.map((row)=>{
                    const next = updatedByKey.get(recordKey(row));
                    return next ? mergeEnrichmentFields(row, next) : row;
                })
            };
        });
        setSelectedRecord((prev)=>{
            if (!prev) return prev;
            const next = updatedByKey.get(recordKey(prev));
            return next ? mergeEnrichmentFields(prev, next) : prev;
        });
    }
    const applyMetabolismUpdates = applyRecordUpdates;
    async function runBioTransformerRecords(targets, options) {
        if (!crawlResult || targets.length === 0) return;
        const queued = targets.map((row)=>{
            const latest = updatedRecordLookup(row);
            const modes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(latest.metabolism);
            return {
                row: latest,
                modes
            };
        }).filter((item)=>item.modes.length > 0);
        if (queued.length === 0) {
            setCrawlError("Nothing left to run — finished compounds are kept, only unfinished modes continue.");
            return;
        }
        if (!options?.skipConfirm) {
            const confirmed = window.confirm(options?.single ? `Continue BioTransformer on 1 compound after FILTER (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()})?\n\n` + `Pending modes: ${queued[0].modes.join(" → ")}` : `Resume BioTransformer after FILTER (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()})\n` + `Finished kept · continuing ${queued.length} compound(s)\n\n` + "Only unfinished / failed modes are run.");
            if (!confirmed) return;
        }
        setMetabolismLoading(true);
        setCrawlError(null);
        const updatedByKey = new Map();
        try {
            setMetabolismStep(options?.single ? `Continue BioTransformer: ${queued[0].row.tcmsp.molId || queued[0].row.tcmsp.moleculeName}...` : `Resuming BioTransformer for ${queued.length} compound(s); finished results are kept...`);
            for(let index = 0; index < queued.length; index++){
                const current = updatedByKey.get(recordKey(queued[index].row)) ?? queued[index].row;
                const modes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(current.metabolism);
                if (modes.length === 0) continue;
                const label = current.tcmsp.molId || current.tcmsp.moleculeName || current.tcmsp.moleculeId;
                setMetabolismStep(`BioTransformer ${index + 1}/${queued.length}: ${label} (${modes.join(" → ")})...`);
                try {
                    const response = await fetch("/api/biotransformer/run", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            record: current,
                            modes
                        })
                    });
                    const data = await response.json();
                    if (!response.ok || !data.record) {
                        // Keep prior metabolites; do not mark the whole compound finished.
                        setCrawlError(data.error || `BioTransformer HTTP ${response.status} on ${label} — click again to continue remaining compounds.`);
                        continue;
                    }
                    updatedByKey.set(recordKey(current), data.record);
                    applyMetabolismUpdates(updatedByKey);
                } catch  {
                    setCrawlError(`Network error on ${label} — finished compounds are kept. Click BioTransformer again to continue.`);
                    break;
                }
            }
        } finally{
            setMetabolismLoading(false);
            setMetabolismStep(null);
        }
    }
    async function handleRunBioTransformer() {
        if (!crawlResult) return;
        // Resume unfinished compounds only — never restart finished ones.
        const runTargets = bioTransformerPending;
        if (runTargets.length === 0) {
            setCrawlError(admePassedRecords.length === 0 ? `No compounds passed FILTER (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()}).` : bioTransformerCandidates.length === 0 ? `FILTER passed ${admePassedRecords.length} compound(s), but none have SMILES yet.` : "All FILTER-passed compounds with SMILES already have BioTransformer results.");
            return;
        }
        await runBioTransformerRecords(runTargets);
    }
    async function handleRunBioTransformerOne(row) {
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesFilter"])(row.tcmsp.ob, row.tcmsp.dl)) {
            setCrawlError(`${row.tcmsp.molId || row.tcmsp.moleculeName} failed FILTER (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()}).`);
            return;
        }
        const hasSmiles = Boolean(row.pubchem.smiles || row.tcmsp.smiles || row.pubchem.connectivitySmiles);
        if (!hasSmiles) {
            setCrawlError(`${row.tcmsp.molId || row.tcmsp.moleculeName} has no SMILES for BioTransformer.`);
            return;
        }
        const latest = updatedRecordLookup(row);
        const pendingModes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(latest.metabolism);
        if (pendingModes.length === 0) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} already finished BioTransformer.`);
            return;
        }
        await runBioTransformerRecords([
            latest
        ], {
            single: true
        });
    }
    async function runAdmetRecord(row, options) {
        const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
        const molecules = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectAdmetMoleculesFromRecord"])(latest);
        if (molecules.length === 0) {
            return {
                ok: false,
                errorCount: 0,
                error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for ADMETlab.`
            };
        }
        setAdmetStep(`ADMETlab: ${latest.tcmsp.molId || latest.tcmsp.moleculeName} (${molecules.length} structure(s))...`);
        try {
            const response = await fetch("/api/admetlab/run", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    record: latest
                })
            });
            const data = await response.json();
            if (!response.ok || !data.record) {
                return {
                    ok: false,
                    errorCount: 0,
                    error: data.error || `ADMETlab HTTP ${response.status}`
                };
            }
            applyRecordUpdates(new Map([
                [
                    recordKey(latest),
                    data.record
                ]
            ]));
            const errorCount = data.stats?.errorCount ?? 0;
            if (errorCount > 0 && !options?.quiet) {
                setCrawlError(`ADMETlab finished with ${errorCount} error(s) — other structures were saved.`);
            }
            return {
                ok: true,
                errorCount,
                record: data.record
            };
        } catch  {
            return {
                ok: false,
                errorCount: 0,
                error: "Network error while running ADMETlab."
            };
        }
    }
    async function handleRunAdmetOne(row) {
        const latest = updatedRecordLookup(row);
        const molecules = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectAdmetMoleculesFromRecord"])(latest);
        if (molecules.length === 0) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for ADMETlab.`);
            return;
        }
        const confirmed = window.confirm(`Run ADMETlab 3.0 on ${molecules.length} structure(s)?\n` + `• Parent SMILES: ${molecules.filter((m)=>m.role === "parent").length}\n` + `• Metabolites: ${molecules.filter((m)=>m.role === "metabolite").length}\n\n` + "Fields: LogS, LogD7.4, HIA, F(20%), F(30%), PPB, BBB, CL, t1/2, hERG, H-HT, DILI, Ames, CYPsub/CYPinh.");
        if (!confirmed) return;
        setAdmetLoading(true);
        setCrawlError(null);
        try {
            const result = await runAdmetRecord(latest);
            if (!result.ok && result.error) {
                setCrawlError(result.error);
            }
        } finally{
            setAdmetLoading(false);
            setAdmetStep(null);
        }
    }
    async function runStpRecord(row, options) {
        const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
        const molecules = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectSwissTargetMoleculesFromRecord"])(latest);
        if (molecules.length === 0) {
            return {
                ok: false,
                errorCount: 0,
                error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for SwissTargetPrediction.`
            };
        }
        setStpStep(`STP: ${latest.tcmsp.molId || latest.tcmsp.moleculeName} (${molecules.length} structure(s), ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STP_ORGANISM"]})...`);
        try {
            const response = await fetch("/api/stp/run", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    record: latest
                })
            });
            const data = await response.json();
            if (!response.ok || !data.record) {
                return {
                    ok: false,
                    errorCount: 0,
                    error: data.error || `STP HTTP ${response.status}`
                };
            }
            applyRecordUpdates(new Map([
                [
                    recordKey(latest),
                    data.record
                ]
            ]));
            const errorCount = data.stats?.errorCount ?? 0;
            if (errorCount > 0 && !options?.quiet) {
                setCrawlError(`STP finished with ${errorCount} error(s) — other structures were saved.`);
            }
            return {
                ok: true,
                errorCount,
                record: data.record
            };
        } catch  {
            return {
                ok: false,
                errorCount: 0,
                error: "Network error while running SwissTargetPrediction."
            };
        }
    }
    async function handleRunStpOne(row) {
        const latest = updatedRecordLookup(row);
        const molecules = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectSwissTargetMoleculesFromRecord"])(latest);
        if (molecules.length === 0) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for SwissTargetPrediction.`);
            return;
        }
        const confirmed = window.confirm(`Run SwissTargetPrediction on ${molecules.length} structure(s)?\n` + `• Organism: ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STP_ORGANISM"].replace("_", " ")}\n` + `• Probability filter: ≥ ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STP_MIN_PROBABILITY"]} (lower hits discarded)\n` + `• Parent: ${molecules.filter((m)=>m.role === "parent").length}\n` + `• Metabolites: ${molecules.filter((m)=>m.role === "metabolite").length}\n\n` + "Each structure can take up to ~1 minute (website scrape, no official API).");
        if (!confirmed) return;
        setStpLoading(true);
        setCrawlError(null);
        try {
            const result = await runStpRecord(latest);
            if (!result.ok && result.error) {
                setCrawlError(result.error);
            }
        } finally{
            setStpLoading(false);
            setStpStep(null);
        }
    }
    async function handleRunStpBatch() {
        if (!crawlResult) return;
        const targets = stpPending;
        if (targets.length === 0) {
            setCrawlError(stpCandidates.length === 0 ? "No compounds with SMILES available for SwissTargetPrediction." : "All visible compounds with SMILES already have STP results.");
            return;
        }
        const structureCount = targets.reduce((sum, row)=>sum + (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectSwissTargetMoleculesFromRecord"])(row).length, 0);
        const confirmed = window.confirm(`Run SwissTargetPrediction for ${targets.length} compound(s)\n` + `(${structureCount} structure(s): parent + metabolites if any)?\n\n` + `Organism: ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STP_ORGANISM"].replace("_", " ")} · Probability ≥ ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STP_MIN_PROBABILITY"]}\n` + "Finished STP rows are kept; only missing ones will run.\n" + "This can take a long time (~1 min per structure).");
        if (!confirmed) return;
        setStpLoading(true);
        setCrawlError(null);
        let failed = 0;
        let structureErrors = 0;
        const doneKeys = new Set();
        try {
            for(let index = 0; index < targets.length; index++){
                const key = recordKey(targets[index]);
                if (doneKeys.has(key)) continue;
                const target = updatedRecordLookup(targets[index]);
                if (target.swissTarget) {
                    doneKeys.add(key);
                    continue;
                }
                setStpStep(`STP batch ${index + 1}/${targets.length}: ${target.tcmsp.molId || target.tcmsp.moleculeName}...`);
                const result = await runStpRecord(target, {
                    quiet: true
                });
                if (!result.ok) {
                    failed += 1;
                    if (result.error) {
                        setCrawlError(`${result.error} — click STP again to continue remaining compounds.`);
                        break;
                    }
                } else {
                    doneKeys.add(key);
                    structureErrors += result.errorCount;
                }
            }
            if (failed === 0 && structureErrors > 0) {
                setCrawlError(`STP batch finished with ${structureErrors} structure error(s); other results were saved.`);
            }
        } finally{
            setStpLoading(false);
            setStpStep(null);
        }
    }
    async function runStringRecord(row, options) {
        const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
        const uniprotIds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(latest);
        if (uniprotIds.length === 0) {
            return {
                ok: false,
                errorCount: 0,
                error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no UniProt IDs. Run STP first.`
            };
        }
        setStringStep(`STRING: ${latest.tcmsp.molId || latest.tcmsp.moleculeName} (${uniprotIds.length} UniProt)...`);
        try {
            const response = await fetch("/api/string/run", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    record: latest
                })
            });
            const data = await response.json();
            if (!response.ok || !data.record) {
                return {
                    ok: false,
                    errorCount: 0,
                    error: data.error || `STRING HTTP ${response.status}`
                };
            }
            applyRecordUpdates(new Map([
                [
                    recordKey(latest),
                    data.record
                ]
            ]));
            const errorCount = data.stats?.errorCount ?? 0;
            if (errorCount > 0 && !options?.quiet) {
                setCrawlError(`STRING finished with ${errorCount} unmapped ID(s); other mappings were saved.`);
            }
            return {
                ok: true,
                errorCount,
                record: data.record
            };
        } catch  {
            return {
                ok: false,
                errorCount: 0,
                error: "Network error while running STRING mapping."
            };
        }
    }
    async function handleRunStringOne(row) {
        const latest = updatedRecordLookup(row);
        const uniprotIds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(latest);
        if (uniprotIds.length === 0) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no UniProt IDs. Run STP first.`);
            return;
        }
        const confirmed = window.confirm(`Map ${uniprotIds.length} unique UniProt ID(s) via STRING (D7.1)?\n` + "• Source: string-db.org get_string_ids (MAPPING)\n" + "• Species: Homo sapiens (9606)\n" + "• Output: preferredName for herb target proteins");
        if (!confirmed) return;
        setStringLoading(true);
        setCrawlError(null);
        try {
            const result = await runStringRecord(latest);
            if (!result.ok && result.error) setCrawlError(result.error);
        } finally{
            setStringLoading(false);
            setStringStep(null);
        }
    }
    async function handleRunStringBatch() {
        if (!crawlResult) return;
        const targets = stringPending;
        if (targets.length === 0) {
            setCrawlError(stringCandidates.length === 0 ? "No compounds with STP UniProt IDs available for STRING mapping." : "All visible compounds with UniProt IDs already have STRING mappings.");
            return;
        }
        const uniprotCount = targets.reduce((sum, row)=>sum + (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(row).length, 0);
        const confirmed = window.confirm(`Run STRING preferredName mapping (D7.1) for ${targets.length} compound(s)\n` + `(${uniprotCount} UniProt ID(s) across rows)?\n\n` + "Finished STRING rows are kept; only missing ones will run.");
        if (!confirmed) return;
        setStringLoading(true);
        setCrawlError(null);
        let failed = 0;
        let mappingErrors = 0;
        const doneKeys = new Set();
        try {
            for(let index = 0; index < targets.length; index++){
                const key = recordKey(targets[index]);
                if (doneKeys.has(key)) continue;
                const target = updatedRecordLookup(targets[index]);
                if (target.stringMapping) {
                    doneKeys.add(key);
                    continue;
                }
                setStringStep(`STRING batch ${index + 1}/${targets.length}: ${target.tcmsp.molId || target.tcmsp.moleculeName}...`);
                const result = await runStringRecord(target, {
                    quiet: true
                });
                if (!result.ok) {
                    failed += 1;
                    if (result.error) {
                        setCrawlError(`${result.error} — click STRING again to continue remaining compounds.`);
                        break;
                    }
                } else {
                    doneKeys.add(key);
                    mappingErrors += result.errorCount;
                }
            }
            if (failed === 0 && mappingErrors > 0) {
                setCrawlError(`STRING batch finished with ${mappingErrors} unmapped ID(s); other results were saved.`);
            }
        } finally{
            setStringLoading(false);
            setStringStep(null);
        }
    }
    async function runDiseaseRecord(row, options) {
        const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
        const uniprotIds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(latest);
        if (uniprotIds.length === 0) {
            return {
                ok: false,
                errorCount: 0,
                error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no UniProt IDs. Run STP first.`
            };
        }
        setDiseaseStep(`Disease: ${latest.tcmsp.molId || latest.tcmsp.moleculeName} (${uniprotIds.length} UniProt)...`);
        try {
            const response = await fetch("/api/disease-targets/run", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    record: latest
                })
            });
            const data = await response.json();
            if (!response.ok || !data.record) {
                return {
                    ok: false,
                    errorCount: 0,
                    error: data.error || `Disease targets HTTP ${response.status}`
                };
            }
            applyRecordUpdates(new Map([
                [
                    recordKey(latest),
                    data.record
                ]
            ]));
            const errorCount = data.stats?.errorCount ?? 0;
            if (errorCount > 0 && !options?.quiet) {
                setCrawlError(`Disease lookup finished with ${errorCount} unmatched ID(s); other results were saved.`);
            }
            return {
                ok: true,
                errorCount,
                record: data.record
            };
        } catch  {
            return {
                ok: false,
                errorCount: 0,
                error: "Network error while looking up disease targets."
            };
        }
    }
    async function handleRunDiseaseOne(row) {
        const latest = updatedRecordLookup(row);
        const uniprotIds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(latest);
        if (uniprotIds.length === 0) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no UniProt IDs. Run STP first.`);
            return;
        }
        const confirmed = window.confirm(`Look up disease targets (B8.1) for ${uniprotIds.length} unique UniProt ID(s)?\n` + "• Open Targets 26.12 mapIds → associatedDiseases\n" + "• TTD (optional enrichment by entry name / gene)\n\n" + "Saves UniProt · Ensembl · Gene · Disease ID/Name · Score.");
        if (!confirmed) return;
        setDiseaseLoading(true);
        setCrawlError(null);
        try {
            const result = await runDiseaseRecord(latest);
            if (!result.ok && result.error) setCrawlError(result.error);
        } finally{
            setDiseaseLoading(false);
            setDiseaseStep(null);
        }
    }
    async function handleRunDiseaseBatch() {
        if (!crawlResult) return;
        const targets = diseasePending;
        if (targets.length === 0) {
            setCrawlError(diseaseCandidates.length === 0 ? "No compounds with STP UniProt IDs available for disease target lookup." : "All visible compounds with UniProt IDs already have disease target results.");
            return;
        }
        const uniprotCount = targets.reduce((sum, row)=>sum + (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(row).length, 0);
        const confirmed = window.confirm(`Run disease target lookup (B8.1) for ${targets.length} compound(s)\n` + `(${uniprotCount} UniProt ID(s) via Open Targets mapIds → diseases)?\n\n` + "Finished disease rows are kept; only missing ones will run.");
        if (!confirmed) return;
        setDiseaseLoading(true);
        setCrawlError(null);
        let failed = 0;
        let lookupErrors = 0;
        const doneKeys = new Set();
        try {
            for(let index = 0; index < targets.length; index++){
                const key = recordKey(targets[index]);
                if (doneKeys.has(key)) continue;
                const target = updatedRecordLookup(targets[index]);
                if (target.diseaseTargets) {
                    doneKeys.add(key);
                    continue;
                }
                setDiseaseStep(`Disease batch ${index + 1}/${targets.length}: ${target.tcmsp.molId || target.tcmsp.moleculeName}...`);
                const result = await runDiseaseRecord(target, {
                    quiet: true
                });
                if (!result.ok) {
                    failed += 1;
                    if (result.error) {
                        setCrawlError(`${result.error} — click Disease again to continue remaining compounds.`);
                        break;
                    }
                } else {
                    doneKeys.add(key);
                    lookupErrors += result.errorCount;
                }
            }
            if (failed === 0 && lookupErrors > 0) {
                setCrawlError(`Disease batch finished with ${lookupErrors} unmatched ID(s); other results were saved.`);
            }
        } finally{
            setDiseaseLoading(false);
            setDiseaseStep(null);
        }
    }
    async function runPharmRecord(row, options) {
        const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pathway$2d$analysis$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canRunPathwayAnalysis"])(latest)) {
            return {
                ok: false,
                error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} needs STP + Disease (B8.1) before Pharm (B9–B11).`
            };
        }
        setPharmStep(`Pharm B9–B11: ${latest.tcmsp.molId || latest.tcmsp.moleculeName}...`);
        try {
            const response = await fetch("/api/pathway/run", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    record: latest
                })
            });
            const data = await response.json();
            if (!response.ok || !data.record) {
                return {
                    ok: false,
                    error: data.error || `Pharm HTTP ${response.status}`
                };
            }
            applyRecordUpdates(new Map([
                [
                    recordKey(latest),
                    data.record
                ]
            ]));
            if (!options?.quiet) {
                setInfoToast(`B9.1 shared ${data.stats?.sharedCount ?? 0} · B10 terms ${data.stats?.enrichmentTerms ?? 0} · B11.1 effects ${data.stats?.pharmacologyEffects ?? 0}`);
            }
            return {
                ok: true,
                record: data.record
            };
        } catch  {
            return {
                ok: false,
                error: "Network error while running pathway / pharmacology analysis."
            };
        }
    }
    async function handleRunPharmOne(row) {
        const latest = updatedRecordLookup(row);
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pathway$2d$analysis$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canRunPathwayAnalysis"])(latest)) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} needs STP + Disease (B8.1) first.`);
            return;
        }
        const confirmed = window.confirm(`Run Pharm analysis (B9.1 → B10 → B11.1)?\n` + "• B9.1: herb STP ∩ disease-linked UniProt (Venny-equivalent)\n" + "• B10: STRING enrichment (KEGG, DISEASES, GO Process/Function/Component)\n" + "• B11.1: flatten STRING enrichment terms (raw FDR / p-value / genes — no invented scores)\n\n" + "Requires STP + Disease results on this compound.");
        if (!confirmed) return;
        setPharmLoading(true);
        setCrawlError(null);
        try {
            const result = await runPharmRecord(latest);
            if (!result.ok && result.error) setCrawlError(result.error);
        } finally{
            setPharmLoading(false);
            setPharmStep(null);
        }
    }
    async function handleRunPharmBatch() {
        if (!crawlResult) return;
        const targets = pharmPending;
        if (targets.length === 0) {
            setCrawlError(pharmCandidates.length === 0 ? "No compounds ready for Pharm. Run STP + Disease first." : "All visible eligible compounds already have Pharm (B9–B11) results.");
            return;
        }
        const confirmed = window.confirm(`Run Pharm (B9.1 → B10 → B11.1) for ${targets.length} compound(s)?\n\n` + "Finished Pharm rows are kept; only missing ones will run.\n" + "Uses STRING enrichment API (not the Venny website).");
        if (!confirmed) return;
        setPharmLoading(true);
        setCrawlError(null);
        let failed = 0;
        const doneKeys = new Set();
        try {
            for(let index = 0; index < targets.length; index++){
                const key = recordKey(targets[index]);
                if (doneKeys.has(key)) continue;
                const target = updatedRecordLookup(targets[index]);
                if (target.pathwayAnalysis) {
                    doneKeys.add(key);
                    continue;
                }
                setPharmStep(`Pharm batch ${index + 1}/${targets.length}: ${target.tcmsp.molId || target.tcmsp.moleculeName}...`);
                const result = await runPharmRecord(target, {
                    quiet: true
                });
                if (!result.ok) {
                    failed += 1;
                    if (result.error) {
                        setCrawlError(`${result.error} — click Pharm again to continue remaining compounds.`);
                        break;
                    }
                } else {
                    doneKeys.add(key);
                }
            }
            if (failed === 0) {
                setInfoToast(`Pharm batch finished (${doneKeys.size} compound(s)).`);
            }
        } finally{
            setPharmLoading(false);
            setPharmStep(null);
        }
    }
    async function runBioTransformerForPipeline(row) {
        const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
        const modes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(latest.metabolism);
        if (modes.length === 0) {
            return {
                ok: true,
                ran: false,
                record: latest
            };
        }
        const label = latest.tcmsp.molId || latest.tcmsp.moleculeName || latest.tcmsp.moleculeId;
        setPipelineStep(`Pipeline · BioTransformer: ${label} (${modes.join(" → ")})...`);
        try {
            const response = await fetch("/api/biotransformer/run", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    record: latest,
                    modes
                })
            });
            const data = await response.json();
            if (!response.ok || !data.record) {
                return {
                    ok: false,
                    ran: true,
                    error: data.error || `BioTransformer HTTP ${response.status} on ${label}`
                };
            }
            applyRecordUpdates(new Map([
                [
                    recordKey(latest),
                    data.record
                ]
            ]));
            return {
                ok: true,
                ran: true,
                record: data.record
            };
        } catch  {
            return {
                ok: false,
                ran: true,
                error: `Network error on BioTransformer for ${label}`
            };
        }
    }
    function isPipelineAborted() {
        return pipelineAbortRef.current;
    }
    function handleStopPipeline() {
        if (!pipelineLoading) return;
        pipelineAbortRef.current = true;
        setPipelineStep("Stopping pipeline after current step…");
    }
    /**
   * Full per-compound pipeline:
   * 1) BioTransformer
   * 2) parallel:
   *    · ADMETlab (raw)
   *    · STP → unique UniProt → STRING ∥ Disease → Pharm (STRING enrichment)
   * Soft-skip: failed / empty steps do not hard-stop the other branch or batch.
   */ async function runFullPipelineRecord(row) {
        const label = row.tcmsp.molId || row.tcmsp.moleculeName || row.tcmsp.moleculeId;
        const warnings = [];
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesFilter"])(row.tcmsp.ob, row.tcmsp.dl)) {
            return {
                ok: false,
                error: `${label} failed FILTER (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()}).`
            };
        }
        const hasSmiles = Boolean(row.pubchem.smiles || row.tcmsp.smiles || row.pubchem.connectivitySmiles);
        if (!hasSmiles) {
            return {
                ok: false,
                error: `${label} has no SMILES for the pipeline.`
            };
        }
        if (isPipelineAborted()) {
            return {
                ok: false,
                aborted: true,
                error: "Pipeline stopped."
            };
        }
        const bio = await runBioTransformerForPipeline(row);
        if (isPipelineAborted()) {
            return {
                ok: false,
                aborted: true,
                error: "Pipeline stopped.",
                bioTransformerRan: bio.ran
            };
        }
        if (!bio.ok) {
            // Soft-continue: metabolites optional; parent SMILES still allows ADMET/STP.
            warnings.push(bio.error || `BioTransformer failed on ${label} — continuing.`);
        }
        const afterBio = bio.record ?? mergeEnrichmentFields(updatedRecordLookup(row), row);
        setPipelineStep(`Pipeline · parallel ADMET ∥ STP: ${label}...`);
        const streamAdmet = async ()=>{
            if (isPipelineAborted()) {
                return {
                    ok: false,
                    error: "Pipeline stopped."
                };
            }
            let working = afterBio;
            if (!working.admet) {
                setPipelineStep(`Pipeline · ADMETlab: ${label}...`);
                const admetResult = await runAdmetRecord(working, {
                    quiet: true
                });
                if (!admetResult.ok || !admetResult.record) {
                    return {
                        ok: false,
                        ran: true,
                        error: admetResult.error || `ADMETlab failed on ${label}`
                    };
                }
                working = mergeEnrichmentFields(working, admetResult.record);
                return {
                    ok: true,
                    ran: true
                };
            }
            return {
                ok: true,
                ran: false
            };
        };
        const streamStpPharm = async ()=>{
            if (isPipelineAborted()) {
                return {
                    ok: false,
                    error: "Pipeline stopped."
                };
            }
            let working = afterBio;
            if (!working.swissTarget) {
                setPipelineStep(`Pipeline · STP: ${label}...`);
                const stpResult = await runStpRecord(working, {
                    quiet: true
                });
                if (isPipelineAborted()) {
                    return {
                        ok: false,
                        error: "Pipeline stopped."
                    };
                }
                if (!stpResult.ok || !stpResult.record) {
                    return {
                        ok: true,
                        skipped: stpResult.error || `STP failed on ${label} — skipped STRING/Disease/Pharm.`
                    };
                }
                working = mergeEnrichmentFields(working, stpResult.record);
            }
            const uniprotIds = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(working);
            if (uniprotIds.length === 0) {
                return {
                    ok: true,
                    skipped: `${label}: no UniProt ≥ ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STP_MIN_PROBABILITY"]} after STP — skipped STRING/Disease/Pharm.`
                };
            }
            if (isPipelineAborted()) {
                return {
                    ok: false,
                    error: "Pipeline stopped."
                };
            }
            setPipelineStep(`Pipeline · Unique UniProt (${uniprotIds.length}) · STRING ∥ Disease: ${label}...`);
            const needString = !working.stringMapping;
            const needDisease = !working.diseaseTargets;
            const [stringResult, diseaseResult] = await Promise.all([
                needString ? runStringRecord(working, {
                    quiet: true
                }) : Promise.resolve({
                    ok: true,
                    errorCount: 0,
                    record: working
                }),
                needDisease ? runDiseaseRecord(working, {
                    quiet: true
                }) : Promise.resolve({
                    ok: true,
                    errorCount: 0,
                    record: working
                })
            ]);
            if (isPipelineAborted()) {
                return {
                    ok: false,
                    error: "Pipeline stopped."
                };
            }
            const stepNotes = [];
            if (!stringResult.ok) {
                stepNotes.push(stringResult.error || `STRING failed on ${label}`);
            } else if (stringResult.record) {
                working = mergeEnrichmentFields(working, stringResult.record);
            }
            if (!diseaseResult.ok) {
                stepNotes.push(diseaseResult.error || `Disease failed on ${label}`);
            } else if (diseaseResult.record) {
                working = mergeEnrichmentFields(working, diseaseResult.record);
            }
            if (!working.pathwayAnalysis) {
                if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pathway$2d$analysis$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canRunPathwayAnalysis"])(working)) {
                    stepNotes.push(`${label}: Pharm skipped (needs STP + Disease).`);
                    return {
                        ok: true,
                        skipped: stepNotes.join(" · ") || undefined
                    };
                }
                if (isPipelineAborted()) {
                    return {
                        ok: false,
                        error: "Pipeline stopped."
                    };
                }
                setPipelineStep(`Pipeline · Pharm (STRING enrichment B10 → B11.1): ${label}...`);
                const pharmResult = await runPharmRecord(working, {
                    quiet: true
                });
                if (!pharmResult.ok) {
                    stepNotes.push(pharmResult.error || `Pharm failed on ${label}`);
                }
            }
            return {
                ok: true,
                skipped: stepNotes.length ? stepNotes.join(" · ") : undefined
            };
        };
        const [admetSide, stpSide] = await Promise.all([
            streamAdmet(),
            streamStpPharm()
        ]);
        if (isPipelineAborted()) {
            return {
                ok: false,
                aborted: true,
                error: "Pipeline stopped.",
                warnings,
                bioTransformerRan: bio.ran,
                admetRan: Boolean(admetSide.ran)
            };
        }
        if (!admetSide.ok && admetSide.error) {
            warnings.push(admetSide.error);
        }
        if (stpSide.skipped) {
            warnings.push(stpSide.skipped);
        }
        if (!stpSide.ok && stpSide.error) {
            warnings.push(stpSide.error);
        }
        // Soft success: at least one side progressed, or both soft-skipped.
        const hardFail = !admetSide.ok && !stpSide.ok && !stpSide.skipped && Boolean(admetSide.error);
        if (hardFail) {
            return {
                ok: false,
                error: warnings.join(" · ") || `Pipeline failed on ${label}`,
                warnings,
                bioTransformerRan: bio.ran,
                admetRan: Boolean(admetSide.ran)
            };
        }
        setPipelineStep(warnings.length ? `Pipeline done with skips: ${label}` : `Pipeline done: ${label}`);
        return {
            ok: true,
            warnings: warnings.length ? warnings : undefined,
            admetRan: Boolean(admetSide.ran),
            bioTransformerRan: bio.ran
        };
    }
    async function handleRunPipelineOne(row) {
        const latest = updatedRecordLookup(row);
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesFilter"])(latest.tcmsp.ob, latest.tcmsp.dl)) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} failed FILTER (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()}).`);
            return;
        }
        const hasSmiles = Boolean(latest.pubchem.smiles || latest.tcmsp.smiles || latest.pubchem.connectivitySmiles);
        if (!hasSmiles) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for the pipeline.`);
            return;
        }
        if (isPipelineComplete(latest)) {
            setCrawlError(`${latest.tcmsp.molId || latest.tcmsp.moleculeName} already finished the full pipeline.`);
            return;
        }
        const confirmed = window.confirm(`Chạy / tiếp tục pipeline tổng cho ${latest.tcmsp.molId || latest.tcmsp.moleculeName}?\n\n` + "1) BioTransformer\n" + "2) Song song:\n" + "   · ADMETlab (raw)\n" + "   · STP → Unique UniProt → STRING ∥ Disease → Pharm\n\n" + "Bước đã xong được bỏ qua (resume).\n" + "Bước lỗi / không có UniProt sẽ skip và chạy tiếp.");
        if (!confirmed) return;
        pipelineAbortRef.current = false;
        setPipelineLoading(true);
        setCrawlError(null);
        try {
            const result = await runFullPipelineRecord(latest);
            if (result.aborted) {
                setInfoToast("Pipeline stopped.");
            } else if (!result.ok && result.error) {
                setCrawlError(result.error);
            } else {
                if (result.warnings?.length) {
                    setCrawlError(result.warnings.join(" · "));
                }
                setInfoToast(`Pipeline xong: ${latest.tcmsp.molId || latest.tcmsp.moleculeName}`);
            }
        } finally{
            setPipelineLoading(false);
            setPipelineStep(null);
            pipelineAbortRef.current = false;
        }
    }
    async function handleRunPipelineBatch() {
        if (!crawlResult) return;
        const targets = pipelinePending;
        if (targets.length === 0) {
            setCrawlError(pipelineCandidates.length === 0 ? `No FILTER-passed compounds with SMILES for the pipeline (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()}).` : "All visible pipeline candidates are already complete.");
            return;
        }
        const confirmed = window.confirm(`Chạy / tiếp tục pipeline tổng cho ${targets.length} hoạt chất?\n\n` + "Mỗi dòng: BioTransformer → ADMETlab ∥ (STP→UniProt→STRING∥Disease→Pharm)\n" + "Bước đã xong được bỏ qua. Lỗi / không UniProt → skip bước phụ thuộc rồi chạy tiếp.\n" + "ADMETlab: nghỉ ~10s sau mỗi 10 lần chạy. Dùng nút Dừng để dừng an toàn.");
        if (!confirmed) return;
        pipelineAbortRef.current = false;
        setPipelineLoading(true);
        setCrawlError(null);
        let admetRanCount = 0;
        const batchWarnings = [];
        try {
            for(let index = 0; index < targets.length; index++){
                if (isPipelineAborted()) {
                    setInfoToast(`Pipeline stopped at ${index}/${targets.length}. Click Tổng to continue.`);
                    break;
                }
                const target = updatedRecordLookup(targets[index]);
                if (isPipelineComplete(target)) continue;
                if (admetRanCount > 0 && admetRanCount % 10 === 0) {
                    setPipelineStep(`ADMETlab pause 10s after ${admetRanCount} run(s) (${index + 1}/${targets.length})...`);
                    const waitUntil = Date.now() + 10_000;
                    while(Date.now() < waitUntil){
                        if (isPipelineAborted()) break;
                        await new Promise((resolve)=>setTimeout(resolve, Math.min(500, waitUntil - Date.now())));
                    }
                    if (isPipelineAborted()) {
                        setInfoToast(`Pipeline stopped at ${index}/${targets.length}. Click Tổng to continue.`);
                        break;
                    }
                }
                setPipelineStep(`Pipeline batch ${index + 1}/${targets.length}: ${target.tcmsp.molId || target.tcmsp.moleculeName}...`);
                const result = await runFullPipelineRecord(target);
                if (result.admetRan) {
                    admetRanCount += 1;
                }
                if (result.aborted) {
                    setInfoToast(`Pipeline stopped at ${index + 1}/${targets.length}. Click Tổng to continue.`);
                    break;
                }
                if (result.warnings?.length) {
                    batchWarnings.push(`${target.tcmsp.molId || target.tcmsp.moleculeName}: ${result.warnings.join(" · ")}`);
                }
                // Soft-fail: continue remaining compounds; do not hard-break.
                if (!result.ok && result.error) {
                    batchWarnings.push(`${target.tcmsp.molId || target.tcmsp.moleculeName}: ${result.error}`);
                }
            }
            if (batchWarnings.length > 0) {
                setCrawlError(batchWarnings.slice(0, 5).join(" | ") + (batchWarnings.length > 5 ? ` …(+${batchWarnings.length - 5} more)` : ""));
            } else if (!isPipelineAborted()) {
                setInfoToast(`Pipeline batch finished (${targets.length} compound(s)).`);
            }
        } finally{
            setPipelineLoading(false);
            setPipelineStep(null);
            pipelineAbortRef.current = false;
        }
    }
    async function handleRunAdmetBatch() {
        if (!crawlResult) return;
        // Resume unfinished only — keep rows that already have ADMET.
        const targets = admetPending;
        if (targets.length === 0) {
            setCrawlError(admetCandidates.length === 0 ? "No compounds with SMILES available for ADMETlab." : "All visible compounds with SMILES already have ADMETlab results.");
            return;
        }
        const structureCount = targets.reduce((sum, row)=>sum + (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectAdmetMoleculesFromRecord"])(row).length, 0);
        const confirmed = window.confirm(`Run ADMETlab 3.0 for ${targets.length} compound(s)\n` + `(${structureCount} structure(s): parent SMILES + metabolites if any)?\n\n` + "Finished ADMET rows are kept; only missing ones will run.\n" + "Paces requests: ~10s pause after every 10 compounds.");
        if (!confirmed) return;
        setAdmetLoading(true);
        setCrawlError(null);
        let failed = 0;
        let structureErrors = 0;
        let ranCount = 0;
        const doneKeys = new Set();
        try {
            for(let index = 0; index < targets.length; index++){
                const key = recordKey(targets[index]);
                if (doneKeys.has(key)) continue;
                const target = updatedRecordLookup(targets[index]);
                if (target.admet) {
                    doneKeys.add(key);
                    continue;
                }
                if (ranCount > 0 && ranCount % 10 === 0) {
                    setAdmetStep(`ADMETlab pause 10s after ${ranCount} compound(s)…`);
                    await new Promise((resolve)=>setTimeout(resolve, 10_000));
                }
                setAdmetStep(`ADMETlab batch ${index + 1}/${targets.length}: ${target.tcmsp.molId || target.tcmsp.moleculeName}...`);
                const result = await runAdmetRecord(target, {
                    quiet: true
                });
                ranCount += 1;
                if (!result.ok) {
                    failed += 1;
                    if (result.error) {
                        setCrawlError(`${result.error} — click ADMET again to continue remaining compounds.`);
                        break;
                    }
                } else {
                    doneKeys.add(key);
                    structureErrors += result.errorCount;
                }
            }
            if (failed === 0 && structureErrors > 0) {
                setCrawlError(`ADMETlab batch finished with ${structureErrors} structure error(s); other results were saved.`);
            }
        } finally{
            setAdmetLoading(false);
            setAdmetStep(null);
        }
    }
    async function handleImportExcel(file) {
        setImportLoading(true);
        setCrawlError(null);
        setAdmetStep(null);
        setMetabolismStep(null);
        setStpStep(null);
        setCrawlStep(`Importing ${file.name}...`);
        try {
            const form = new FormData();
            form.append("file", file);
            const response = await fetch("/api/import/xlsx", {
                method: "POST",
                body: form
            });
            const data = await response.json();
            if (!response.ok) {
                setCrawlError(data.error || `Import failed (HTTP ${response.status})`);
                return;
            }
            setCrawlResult({
                baseUrl: data.baseUrl,
                herb: data.herb,
                candidateHerbs: data.candidateHerbs ?? [],
                herbPageUrl: data.herbPageUrl ?? null,
                records: data.records,
                stats: data.stats
            });
            setSelectedRecord(null);
            setCandidateHerbs([]);
            setTableFilter("");
            setAdmeFilterOnly(false);
            if (data.searchQuery) {
                setHerbQuery(data.searchQuery);
            }
            if (data.herb?.herbId) {
                setHerbIdInput(data.herb.herbId);
            }
            if (data.baseUrl) {
                setBaseUrl(data.baseUrl);
            }
            const warningText = data.warnings && data.warnings.length > 0 ? ` · ${data.warnings.join(" ")}` : "";
            setCrawlStep(`Imported ${data.stats.totalIngredients} compound(s) from Excel${warningText}`);
        } catch  {
            setCrawlError("Network error while importing Excel workbook.");
            setCrawlStep(null);
        } finally{
            setImportLoading(false);
            if (importInputRef.current) {
                importInputRef.current.value = "";
            }
        }
    }
    async function handleExportExcel() {
        if (!crawlResult) return;
        setExportLoading(true);
        try {
            const response = await fetch("/api/export/xlsx", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    baseUrl: crawlResult.baseUrl,
                    searchQuery: herbQuery.trim() || crawlResult.herb.herbName,
                    herb: crawlResult.herb,
                    records: filteredRecords
                })
            });
            if (!response.ok) {
                setCrawlError("Failed to generate Excel workbook.");
                return;
            }
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            const disposition = response.headers.get("Content-Disposition") || "";
            const match = disposition.match(/filename="([^"]+)"/);
            anchor.href = url;
            anchor.download = match?.[1] || "tcmsp9-pubchem-export.xlsx";
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(url);
        } catch  {
            setCrawlError("Error downloading Excel workbook.");
        } finally{
            setExportLoading(false);
        }
    }
    const connectionBadge = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>{
        if (testResult) {
            if (testResult.authenticated && testResult.checkedEndpoints.herbEndpoint?.ok) {
                return {
                    text: "Authenticated & Ready",
                    cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                };
            }
            if (testResult.requiresAuth) {
                return {
                    text: "Login Required",
                    cls: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800"
                };
            }
            if (testResult.requiresSubscription) {
                return {
                    text: "Permission / Subscription Required",
                    cls: "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800"
                };
            }
            if (testResult.connected) {
                return {
                    text: "Connected",
                    cls: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800"
                };
            }
            return {
                text: "Connection Failed",
                cls: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800"
            };
        }
        if (session.authenticated) {
            return {
                text: `Connected (${session.authMode})`,
                cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
            };
        }
        return {
            text: "Not Authenticated",
            cls: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700"
        };
    }, [
        session,
        testResult
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100",
        children: [
            infoToast && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "pointer-events-none fixed top-4 right-4 z-50 max-w-sm",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 shadow-lg dark:border-amber-700 dark:bg-amber-950/90 dark:text-amber-100",
                    children: infoToast
                }, void 0, false, {
                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                    lineNumber: 2130,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                lineNumber: 2129,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "text-lg font-semibold tracking-tight",
                                children: "Herbal Analyse"
                            }, void 0, false, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2138,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                            lineNumber: 2137,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: `inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${connectionBadge.cls}`,
                            children: connectionBadge.text
                        }, void 0, false, {
                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                            lineNumber: 2142,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                    lineNumber: 2136,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                lineNumber: 2135,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: `mx-auto flex w-full flex-col gap-6 px-6 py-6 ${session.authenticated ? "max-w-7xl" : "min-h-[calc(100vh-4.5rem)] max-w-3xl items-center justify-center"}`,
                children: [
                    !session.authenticated ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        className: "w-full rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mb-5 text-center",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                        className: "text-lg font-semibold",
                                        children: "TCMSP 9.0.1 Login"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2160,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "mt-1 text-xs text-slate-500 dark:text-slate-400",
                                        children: "Credentials & tokens are encrypted in a server-only HttpOnly cookie."
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2161,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2159,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                                onSubmit: handleConnect,
                                className: "space-y-3.5",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300",
                                                children: "TCMSP Base URL"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2169,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "url",
                                                value: baseUrl,
                                                onChange: (e)=>setBaseUrl(e.target.value),
                                                placeholder: "https://next.tcmsp-e.com",
                                                className: "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2172,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "mt-1 text-[11px] text-slate-500 dark:text-slate-400",
                                                children: [
                                                    "Portal ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: "www.tcmsp-e.com"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2180,
                                                        columnNumber: 26
                                                    }, this),
                                                    " routes to",
                                                    " ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: "https://next.tcmsp-e.com"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2181,
                                                        columnNumber: 19
                                                    }, this),
                                                    ". Legacy",
                                                    " ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: "old.tcmsp-e.com"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2182,
                                                        columnNumber: 19
                                                    }, this),
                                                    " is blocked."
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2179,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2168,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                        className: "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300",
                                                        children: "Username (if required)"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2188,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                        type: "text",
                                                        autoComplete: "username",
                                                        value: username,
                                                        onChange: (e)=>setUsername(e.target.value),
                                                        placeholder: "TCMSP username / phone / email",
                                                        className: "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2191,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2187,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                        className: "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300",
                                                        children: "Password (if required)"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2201,
                                                        columnNumber: 19
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                        type: "password",
                                                        autoComplete: "current-password",
                                                        value: password,
                                                        onChange: (e)=>setPassword(e.target.value),
                                                        placeholder: "RSA-OAEP encrypted on server",
                                                        className: "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2204,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2200,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2186,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300",
                                                children: "Access Token (optional Bearer JWT)"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2216,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "password",
                                                autoComplete: "off",
                                                value: accessToken,
                                                onChange: (e)=>setAccessToken(e.target.value),
                                                placeholder: "Paste Bearer token if logging in via token",
                                                className: "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2219,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2215,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-col gap-2.5 pt-2 sm:flex-row",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: handleTestConnection,
                                                disabled: testLoading,
                                                className: "flex-1 rounded-lg border border-teal-500 bg-transparent px-4 py-2.5 text-sm font-medium text-teal-600 hover:bg-teal-50 disabled:opacity-50 dark:border-teal-400 dark:text-teal-300 dark:hover:bg-teal-950/40",
                                                children: "Test Connection"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2230,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "submit",
                                                disabled: authLoading,
                                                className: "flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50",
                                                children: "Login / Connect"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2238,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2229,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2167,
                                columnNumber: 13
                            }, this),
                            authError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300",
                                children: authError
                            }, void 0, false, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2249,
                                columnNumber: 15
                            }, this),
                            testResult && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "font-medium text-slate-800 dark:text-slate-200",
                                        children: testResult.message
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2256,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "mt-1.5 space-y-1 text-[11px] text-slate-500 dark:text-slate-400",
                                        children: [
                                            testResult.checkedEndpoints.userProfile && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    "• ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: "/api/tcmsp-ums/users/me"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2262,
                                                        columnNumber: 25
                                                    }, this),
                                                    ":",
                                                    " ",
                                                    testResult.checkedEndpoints.userProfile.ok ? "OK" : `${testResult.checkedEndpoints.userProfile.status ?? "Err"} (${testResult.checkedEndpoints.userProfile.message})`
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2261,
                                                columnNumber: 21
                                            }, this),
                                            testResult.checkedEndpoints.herbEndpoint && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    "• ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: "/api/v1/tcmsp/herbs/herb_list"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2270,
                                                        columnNumber: 25
                                                    }, this),
                                                    ":",
                                                    " ",
                                                    testResult.checkedEndpoints.herbEndpoint.ok ? "Accessible" : `${testResult.checkedEndpoints.herbEndpoint.status ?? "Err"} (${testResult.checkedEndpoints.herbEndpoint.message})`
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2269,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2259,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2255,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                        lineNumber: 2158,
                        columnNumber: 11
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        className: "grid grid-cols-1 gap-6 lg:grid-cols-12",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-12",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-col gap-2 sm:flex-row sm:items-center",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "text",
                                                    value: herbQuery,
                                                    onChange: (e)=>setHerbQuery(e.target.value),
                                                    onKeyDown: (e)=>{
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            void runCrawl({
                                                                searchMode: "english"
                                                            });
                                                        }
                                                    },
                                                    placeholder: "English or Chinese herb name (e.g. A. Dahurica..., 白芷)",
                                                    className: "w-full flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2286,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "text",
                                                    value: herbIdInput,
                                                    onChange: (e)=>setHerbIdInput(e.target.value),
                                                    onKeyDown: (e)=>{
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            void runCrawl({
                                                                searchMode: "english"
                                                            });
                                                        }
                                                    },
                                                    placeholder: "Herb ID",
                                                    className: "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 sm:w-36"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2299,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>void runCrawl({
                                                            searchMode: "english"
                                                        }),
                                                    disabled: crawlLoading || importLoading,
                                                    className: "shrink-0 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50",
                                                    children: "English Search"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2312,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>void runCrawl({
                                                            searchMode: "chinese"
                                                        }),
                                                    disabled: crawlLoading || importLoading,
                                                    className: "shrink-0 rounded-lg border border-teal-500 bg-transparent px-4 py-2.5 text-sm font-medium text-teal-600 hover:bg-teal-50 disabled:opacity-50 dark:border-teal-400 dark:text-teal-300 dark:hover:bg-teal-950/40",
                                                    children: "Chinese Search"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2320,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    ref: importInputRef,
                                                    type: "file",
                                                    accept: ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                                    className: "hidden",
                                                    onChange: (e)=>{
                                                        const file = e.target.files?.[0];
                                                        if (file) void handleImportExcel(file);
                                                    }
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2328,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    title: "Import an Excel workbook previously exported by this app (keeps BioTransformer + ADMET results)",
                                                    onClick: ()=>importInputRef.current?.click(),
                                                    disabled: crawlLoading || importLoading || anyEnrichmentLoading,
                                                    className: "shrink-0 rounded-lg border border-slate-400 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-500 dark:text-slate-200 dark:hover:bg-slate-800",
                                                    children: "Import Excel"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2338,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2285,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mt-3 flex flex-wrap items-center gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    title: "Fetch full molecule details & synonyms from TCMSP 9.0.1",
                                                    "aria-pressed": enrichMoleculeDetails,
                                                    onClick: ()=>setEnrichMoleculeDetails((prev)=>!prev),
                                                    className: `inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition ${enrichMoleculeDetails ? "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-300" : "border-slate-300 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400"}`,
                                                    children: "TCMSP 9.0.1"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2354,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    title: "Search & validate on PubChem PUG REST",
                                                    "aria-pressed": includePubChem,
                                                    onClick: ()=>setIncludePubChem((prev)=>!prev),
                                                    className: `inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition ${includePubChem ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" : "border-slate-300 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400"}`,
                                                    children: "PubChem PUG REST"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2367,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2353,
                                            columnNumber: 15
                                        }, this),
                                        crawlError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300",
                                            children: crawlError
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2383,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                    lineNumber: 2284,
                                    columnNumber: 13
                                }, this),
                                candidateHerbs.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-5 border-t border-slate-200 pt-4 dark:border-slate-800",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "mb-2 text-xs font-medium text-slate-600 dark:text-slate-400",
                                            children: [
                                                "Confirm herb record (",
                                                candidateHerbs.length,
                                                ") — click to crawl by herbEnName:"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2392,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap gap-2",
                                            children: candidateHerbs.map((h, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>void runCrawl({
                                                            searchMode: "english",
                                                            overrideHerbName: h.herbEnName || h.herbName || undefined,
                                                            overrideHerbId: h.herbId || undefined
                                                        }),
                                                    disabled: crawlLoading,
                                                    className: "rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300",
                                                    children: [
                                                        h.herbCnName ? `${h.herbCnName} / ` : "",
                                                        h.herbEnName || h.herbName,
                                                        h.pinyinName ? ` · ${h.pinyinName}` : "",
                                                        h.herbId ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "opacity-60",
                                                            children: [
                                                                " #",
                                                                h.herbId
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2416,
                                                            columnNumber: 25
                                                        }, this) : null
                                                    ]
                                                }, `${h.herbId || h.herbEnName || h.herbName}-${idx}`, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2398,
                                                    columnNumber: 21
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2396,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                    lineNumber: 2391,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                            lineNumber: 2283,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                        lineNumber: 2281,
                        columnNumber: 9
                    }, this),
                    session.authenticated && crawlResult && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        className: "rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                className: "text-base font-semibold",
                                                children: [
                                                    "2. Ingredients & PubChem Mapping —",
                                                    " ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-teal-700 dark:text-teal-400",
                                                        children: crawlResult.herb.herbName
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2434,
                                                        columnNumber: 19
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2432,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "mt-0.5 text-xs text-slate-500 dark:text-slate-400",
                                                children: [
                                                    "Herb ID: ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                        children: crawlResult.herb.herbId
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2439,
                                                        columnNumber: 28
                                                    }, this),
                                                    crawlResult.herb.latinName ? ` · Latin: ${crawlResult.herb.latinName}` : "",
                                                    crawlResult.herb.herbCnName ? ` · CN: ${crawlResult.herb.herbCnName}` : ""
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2438,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2431,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>void handleRunPipelineBatch(),
                                                disabled: anyEnrichmentLoading || pipelinePending.length === 0,
                                                title: "BioTransformer → ADMETlab ∥ (STP→UniProt→STRING∥Disease→Pharm). Resume skips finished steps; failed/empty steps are skipped.",
                                                className: "shrink-0 rounded-lg border border-indigo-600 bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 dark:border-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-500",
                                                children: pipelineLoading ? "Tổng…" : `Tổng (${pipelineCandidates.length - pipelinePending.length}/${pipelineCandidates.length})`
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2450,
                                                columnNumber: 17
                                            }, this),
                                            pipelineLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: handleStopPipeline,
                                                title: "Stop after the current pipeline step; click Tổng again to resume",
                                                className: "shrink-0 rounded-lg border border-rose-600 bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-700",
                                                children: "Dừng"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2466,
                                                columnNumber: 19
                                            }, this) : null,
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>void handleRunBioTransformer(),
                                                disabled: anyEnrichmentLoading || bioTransformerPending.length === 0,
                                                className: "shrink-0 rounded-lg border border-teal-500 bg-transparent px-4 py-2.5 text-sm font-medium text-teal-600 hover:bg-teal-50 disabled:opacity-50 dark:border-teal-400 dark:text-teal-300 dark:hover:bg-teal-950/40",
                                                children: [
                                                    "BioTransformer (",
                                                    bioTransformerCandidates.length - bioTransformerPending.length,
                                                    "/",
                                                    bioTransformerCandidates.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2475,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>void handleRunAdmetBatch(),
                                                disabled: anyEnrichmentLoading || admetPending.length === 0,
                                                className: "shrink-0 rounded-lg border border-amber-500 bg-transparent px-4 py-2.5 text-sm font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50 dark:border-amber-400 dark:text-amber-300 dark:hover:bg-amber-950/40",
                                                children: [
                                                    "ADMET (",
                                                    admetCandidates.length - admetPending.length,
                                                    "/",
                                                    admetCandidates.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2489,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>void handleRunStpBatch(),
                                                disabled: anyEnrichmentLoading || stpPending.length === 0,
                                                className: "shrink-0 rounded-lg border border-violet-500 bg-transparent px-4 py-2.5 text-sm font-medium text-violet-700 hover:bg-violet-50 disabled:opacity-50 dark:border-violet-400 dark:text-violet-300 dark:hover:bg-violet-950/40",
                                                children: [
                                                    "STP (",
                                                    stpCandidates.length - stpPending.length,
                                                    "/",
                                                    stpCandidates.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2499,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>void handleRunStringBatch(),
                                                disabled: anyEnrichmentLoading || stringPending.length === 0,
                                                title: "STRING D7.1: map unique UniProt → preferredName",
                                                className: "shrink-0 rounded-lg border border-sky-500 bg-transparent px-4 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50 disabled:opacity-50 dark:border-sky-400 dark:text-sky-300 dark:hover:bg-sky-950/40",
                                                children: [
                                                    "STRING (",
                                                    stringCandidates.length - stringPending.length,
                                                    "/",
                                                    stringCandidates.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2509,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>void handleRunDiseaseBatch(),
                                                disabled: anyEnrichmentLoading || diseasePending.length === 0,
                                                title: "B8.1: Open Targets + TTD disease targets from UniProt",
                                                className: "shrink-0 rounded-lg border border-rose-500 bg-transparent px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-400 dark:text-rose-300 dark:hover:bg-rose-950/40",
                                                children: [
                                                    "Disease (",
                                                    diseaseCandidates.length - diseasePending.length,
                                                    "/",
                                                    diseaseCandidates.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2520,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>void handleRunPharmBatch(),
                                                disabled: anyEnrichmentLoading || pharmPending.length === 0,
                                                title: "B9.1 ∩ → B10 STRING enrichment → B11.1 pharmacology",
                                                className: "shrink-0 rounded-lg border border-fuchsia-500 bg-transparent px-4 py-2.5 text-sm font-medium text-fuchsia-700 hover:bg-fuchsia-50 disabled:opacity-50 dark:border-fuchsia-400 dark:text-fuchsia-300 dark:hover:bg-fuchsia-950/40",
                                                children: [
                                                    "Pharm (",
                                                    pharmCandidates.length - pharmPending.length,
                                                    "/",
                                                    pharmCandidates.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2531,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: handleExportExcel,
                                                disabled: exportLoading || filteredRecords.length === 0,
                                                className: "shrink-0 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50",
                                                children: [
                                                    "Export to Excel (",
                                                    filteredRecords.length,
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2542,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2449,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2430,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-slate-500",
                                                children: "Total Ingredients"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2556,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-1 text-xl font-semibold",
                                                children: crawlResult.stats.totalIngredients
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2557,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2555,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-slate-500",
                                                children: [
                                                    "FILTER (OB≥",
                                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FILTER_OB_MIN"],
                                                    "%, DL≥",
                                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FILTER_DL_MIN"],
                                                    ")"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2562,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-1 text-xl font-semibold text-indigo-600 dark:text-indigo-400",
                                                children: admePassedRecords.length
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2565,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2561,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-slate-500",
                                                children: "PubChem Matched"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2570,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-1 text-xl font-semibold text-emerald-600",
                                                children: crawlResult.stats.pubchemMatched
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2571,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2569,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-slate-500",
                                                children: "With SMILES"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2576,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-1 text-xl font-semibold text-teal-600",
                                                children: crawlResult.stats.withSmiles
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2577,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2575,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-slate-500",
                                                children: "Ambiguous CIDs"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2582,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-1 text-xl font-semibold text-amber-600",
                                                children: crawlResult.stats.ambiguousMatches
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2583,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2581,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-slate-500",
                                                children: "Not Found"
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2588,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-1 text-xl font-semibold text-slate-600 dark:text-slate-400",
                                                children: crawlResult.stats.notFound
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2589,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2587,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2554,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-4 flex flex-wrap items-center gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        value: tableFilter,
                                        onChange: (e)=>setTableFilter(e.target.value),
                                        placeholder: "Filter by molecule name, MOL_ID, synonym, PubChem CID, InChIKey...",
                                        className: "min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                                    }, void 0, false, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2597,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        "aria-pressed": admeFilterOnly,
                                        title: admeFilterOnly ? `FILTER on (${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()}) — click to show all` : `FILTER off — click to show only ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["describeFilter"])()}`,
                                        onClick: ()=>setAdmeFilterOnly((prev)=>!prev),
                                        className: `inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium disabled:opacity-50 ${admeFilterOnly ? "bg-emerald-600 text-white hover:bg-emerald-700" : "border border-slate-300 bg-transparent text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"}`,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                "aria-hidden": "true",
                                                viewBox: "0 0 20 20",
                                                fill: "currentColor",
                                                className: "h-4 w-4",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                    d: "M3 4a1 1 0 0 1 1-1h12a1 1 0 0 1 .8 1.6l-4.3 5.73V15a1 1 0 0 1-.4.8l-3 2A1 1 0 0 1 8 17v-5.67L3.2 4.6A1 1 0 0 1 3 4Z"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2625,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2619,
                                                columnNumber: 17
                                            }, this),
                                            "FILTER (OB≥",
                                            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FILTER_OB_MIN"],
                                            "%, DL≥",
                                            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FILTER_DL_MIN"],
                                            ")"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                        lineNumber: 2604,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2596,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                    className: "w-max min-w-full table-auto divide-y divide-slate-200 text-left text-xs dark:divide-slate-800",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                            className: "bg-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-950 dark:text-slate-400",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5",
                                                        children: "Molecule ID / MOL_ID"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2636,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5",
                                                        children: "Molecule Name & Synonyms"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2637,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5 text-right",
                                                        children: "OB (%)"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2638,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5 text-right",
                                                        children: "DL"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2639,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5 text-right",
                                                        children: "MW"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2640,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5",
                                                        children: "PubChem CID"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2641,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5",
                                                        children: "SMILES"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2642,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5",
                                                        children: "InChIKey"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2643,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                        className: "whitespace-nowrap px-3 py-2.5 text-center",
                                                        children: "Action"
                                                    }, void 0, false, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 2644,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2635,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2634,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                            className: "divide-y divide-slate-200 dark:divide-slate-800",
                                            children: filteredRecords.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    colSpan: 9,
                                                    className: "px-4 py-8 text-center text-slate-500",
                                                    children: "No ingredient records match the current filters."
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2650,
                                                    columnNumber: 23
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                lineNumber: 2649,
                                                columnNumber: 21
                                            }, this) : filteredRecords.map((row, idx)=>{
                                                const { tcmsp, pubchem, metabolism, admet, swissTarget, stringMapping, diseaseTargets, pathwayAnalysis } = row;
                                                const displaySmiles = pubchem.smiles || tcmsp.smiles || pubchem.connectivitySmiles;
                                                const displayInchiKey = pubchem.inchikey || tcmsp.inchikey;
                                                const admeOk = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesFilter"])(tcmsp.ob, tcmsp.dl);
                                                const smilesOk = Boolean(displaySmiles);
                                                const pendingModes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(metabolism);
                                                const canRunOne = admeOk && smilesOk && !anyEnrichmentLoading && pendingModes.length > 0;
                                                const metaboliteCount = metabolism?.metabolites.length ?? 0;
                                                const actionLabel = bioTransformerActionLabel(row);
                                                const admetMoleculeCount = admet?.molecules.length ?? 0;
                                                const stpMoleculeCount = swissTarget?.molecules.length ?? 0;
                                                const stpHitCount = swissTarget?.molecules.reduce((sum, item)=>sum + item.targets.length, 0) ?? 0;
                                                const uniprotCount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(row).length;
                                                const canRunAdmet = smilesOk && !anyEnrichmentLoading;
                                                const canRunStp = smilesOk && !anyEnrichmentLoading;
                                                const canRunString = uniprotCount > 0 && !anyEnrichmentLoading;
                                                const canRunDisease = uniprotCount > 0 && !anyEnrichmentLoading;
                                                const canRunPharm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pathway$2d$analysis$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canRunPathwayAnalysis"])(row) && !anyEnrichmentLoading;
                                                const pipelineDone = isPipelineComplete(row);
                                                const canRunPipeline = admeOk && smilesOk && !anyEnrichmentLoading && !pipelineDone;
                                                const actionCentered = admeOk || smilesOk || uniprotCount > 0;
                                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                    onClick: ()=>setSelectedRecord(row),
                                                    className: "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "whitespace-nowrap px-3 py-2.5 font-mono text-[11px]",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "font-semibold text-slate-800 dark:text-slate-200",
                                                                    children: tcmsp.molId || tcmsp.moleculeId || "—"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 2715,
                                                                    columnNumber: 29
                                                                }, this),
                                                                tcmsp.molId && tcmsp.moleculeId && tcmsp.molId !== tcmsp.moleculeId && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "text-[10px] text-slate-400",
                                                                    children: [
                                                                        "ID: ",
                                                                        tcmsp.moleculeId
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 2721,
                                                                    columnNumber: 33
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2714,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "px-3 py-2.5",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "whitespace-nowrap font-medium text-slate-900 dark:text-slate-100",
                                                                    children: tcmsp.moleculeName
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 2727,
                                                                    columnNumber: 29
                                                                }, this),
                                                                tcmsp.synonyms.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "max-w-60 truncate text-[11px] text-slate-500",
                                                                    title: tcmsp.synonyms.join(" | "),
                                                                    children: tcmsp.synonyms.slice(0, 3).join(" | ")
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 2731,
                                                                    columnNumber: 31
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2726,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "whitespace-nowrap px-3 py-2.5 text-right font-mono",
                                                            children: formatMetric(tcmsp.ob)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2739,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "whitespace-nowrap px-3 py-2.5 text-right font-mono",
                                                            children: formatMetric(tcmsp.dl)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2742,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "whitespace-nowrap px-3 py-2.5 text-right font-mono",
                                                            children: formatMetric(tcmsp.mw)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2745,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "whitespace-nowrap px-3 py-2.5 font-mono",
                                                            children: pubchem.cid ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                                href: `https://pubchem.ncbi.nlm.nih.gov/compound/${pubchem.cid}`,
                                                                target: "_blank",
                                                                rel: "noopener noreferrer",
                                                                onClick: (e)=>e.stopPropagation(),
                                                                className: "font-semibold text-teal-700 underline decoration-teal-400/50 hover:text-teal-900 dark:text-teal-400",
                                                                children: pubchem.cid
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                lineNumber: 2750,
                                                                columnNumber: 31
                                                            }, this) : "—"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2748,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "max-w-50 truncate px-3 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300",
                                                            children: displaySmiles || "—"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2763,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: "whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300",
                                                            children: displayInchiKey || "—"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2766,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            className: `whitespace-nowrap px-3 py-2.5 ${actionCentered ? "text-center" : "text-left"}`,
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: `inline-flex items-center gap-1.5 ${actionCentered ? "justify-center" : "justify-start"}`,
                                                                children: [
                                                                    admeOk && smilesOk ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        disabled: !canRunPipeline,
                                                                        title: pipelineDone ? "Pipeline done (BioTF → ADMETlab ∥ STP→…→Pharm)" : "Pipeline: BioTransformer → ADMETlab ∥ (STP→UniProt→STRING∥Disease→Pharm)",
                                                                        onClick: (e)=>{
                                                                            e.stopPropagation();
                                                                            void handleRunPipelineOne(row);
                                                                        },
                                                                        className: "rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40",
                                                                        children: pipelineDone ? "Tổng ✓" : "Tổng"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 2780,
                                                                        columnNumber: 33
                                                                    }, this) : null,
                                                                    admeOk ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        disabled: !canRunOne,
                                                                        title: !smilesOk ? "Missing SMILES" : pendingModes.length === 0 ? `${metaboliteCount} metabolites · finished` : metabolism ? `Continue pending: ${pendingModes.join(", ")}` : "Run BioTransformer for this compound only",
                                                                        onClick: (e)=>{
                                                                            e.stopPropagation();
                                                                            void handleRunBioTransformerOne(row);
                                                                        },
                                                                        className: "rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40",
                                                                        children: actionLabel
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 2798,
                                                                        columnNumber: 33
                                                                    }, this) : null,
                                                                    smilesOk ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        disabled: !canRunAdmet,
                                                                        title: admet ? `ADMETlab done (${admetMoleculeCount} structure(s)). Click to re-run parent + metabolites.` : "ADMETlab 3.0: parent SMILES + metabolites (if any)",
                                                                        onClick: (e)=>{
                                                                            e.stopPropagation();
                                                                            void handleRunAdmetOne(row);
                                                                        },
                                                                        className: "rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40",
                                                                        children: admet ? "ADMET ✓" : "ADMET"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 2820,
                                                                        columnNumber: 33
                                                                    }, this) : null,
                                                                    smilesOk ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        disabled: !canRunStp,
                                                                        title: swissTarget ? `STP done (${stpMoleculeCount} structure(s), ${stpHitCount} targets). Click to re-run.` : `SwissTargetPrediction (${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STP_ORGANISM"].replace("_", " ")}, probability ≥ ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STP_MIN_PROBABILITY"]}): parent + metabolites`,
                                                                        onClick: (e)=>{
                                                                            e.stopPropagation();
                                                                            void handleRunStpOne(row);
                                                                        },
                                                                        className: "rounded bg-violet-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40",
                                                                        children: swissTarget ? "STP ✓" : "STP"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 2838,
                                                                        columnNumber: 33
                                                                    }, this) : null,
                                                                    uniprotCount > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        disabled: !canRunString,
                                                                        title: stringMapping ? `STRING done (${stringMapping.mappings.length} UniProt → preferredName). Click to re-run.` : `STRING D7.1: map ${uniprotCount} UniProt ID(s) → preferredName`,
                                                                        onClick: (e)=>{
                                                                            e.stopPropagation();
                                                                            void handleRunStringOne(row);
                                                                        },
                                                                        className: "rounded bg-sky-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40",
                                                                        children: stringMapping ? "STRING ✓" : "STRING"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 2856,
                                                                        columnNumber: 33
                                                                    }, this) : null,
                                                                    uniprotCount > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        disabled: !canRunDisease,
                                                                        title: diseaseTargets ? `Disease targets done (${diseaseTargets.targets.length} UniProt). Click to re-run.` : `B8.1: Open Targets + TTD for ${uniprotCount} UniProt ID(s)`,
                                                                        onClick: (e)=>{
                                                                            e.stopPropagation();
                                                                            void handleRunDiseaseOne(row);
                                                                        },
                                                                        className: "rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40",
                                                                        children: diseaseTargets ? "Disease ✓" : "Disease"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 2874,
                                                                        columnNumber: 33
                                                                    }, this) : null,
                                                                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pathway$2d$analysis$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canRunPathwayAnalysis"])(row) ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                        type: "button",
                                                                        disabled: !canRunPharm,
                                                                        title: pathwayAnalysis ? `Pharm done: B9.1 ${pathwayAnalysis.sharedTargets.sharedCount} shared · B11.1 ${pathwayAnalysis.pharmacology.effects.length} effects. Click to re-run.` : "B9.1 ∩ → B10 STRING enrichment → B11.1 pharmacology",
                                                                        onClick: (e)=>{
                                                                            e.stopPropagation();
                                                                            void handleRunPharmOne(row);
                                                                        },
                                                                        className: "rounded bg-fuchsia-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-fuchsia-700 disabled:cursor-not-allowed disabled:opacity-40",
                                                                        children: pathwayAnalysis ? "Pharm ✓" : "Pharm"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 2892,
                                                                        columnNumber: 33
                                                                    }, this) : null
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                lineNumber: 2774,
                                                                columnNumber: 29
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2769,
                                                            columnNumber: 27
                                                        }, this)
                                                    ]
                                                }, `${tcmsp.moleculeId}-${idx}`, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2709,
                                                    columnNumber: 25
                                                }, this);
                                            })
                                        }, void 0, false, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2647,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                    lineNumber: 2633,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                lineNumber: 2632,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                        lineNumber: 2429,
                        columnNumber: 11
                    }, this),
                    selectedRecord && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4",
                        onClick: ()=>setSelectedRecord(null),
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900",
                            onClick: (e)=>e.stopPropagation(),
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-start justify-between gap-4 border-b border-slate-200 pb-3 dark:border-slate-800",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                    className: "text-base font-semibold",
                                                    children: selectedRecord.tcmsp.moleculeName
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2933,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-slate-500",
                                                    children: [
                                                        "Herb: ",
                                                        selectedRecord.tcmsp.herbName,
                                                        " · Molecule ID:",
                                                        " ",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                                            children: selectedRecord.tcmsp.moleculeId
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 2938,
                                                            columnNumber: 21
                                                        }, this),
                                                        selectedRecord.tcmsp.molId ? ` · MOL_ID: ${selectedRecord.tcmsp.molId}` : ""
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2936,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2932,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap items-center gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: anyEnrichmentLoading || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$adme$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesFilter"])(selectedRecord.tcmsp.ob, selectedRecord.tcmsp.dl) || !(selectedRecord.pubchem.smiles || selectedRecord.tcmsp.smiles || selectedRecord.pubchem.connectivitySmiles) || isPipelineComplete(selectedRecord),
                                                    onClick: ()=>void handleRunPipelineOne(selectedRecord),
                                                    title: "BioTransformer → ADMETlab ∥ (STP→UniProt→STRING∥Disease→Pharm)",
                                                    className: "rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50",
                                                    children: isPipelineComplete(selectedRecord) ? "Pipeline Done" : "Run Tổng"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2945,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: anyEnrichmentLoading || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$biotransformer$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getPendingBioTransformerModes"])(selectedRecord.metabolism).length === 0,
                                                    onClick: ()=>void handleRunBioTransformerOne(selectedRecord),
                                                    className: "rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50",
                                                    children: (()=>{
                                                        const label = bioTransformerActionLabel(selectedRecord);
                                                        if (label === "Done") return "BioTransformer Done";
                                                        if (label === "Continue") return "Continue BioTransformer";
                                                        return "Run BioTransformer";
                                                    })()
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2968,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: anyEnrichmentLoading || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectAdmetMoleculesFromRecord"])(selectedRecord).length === 0,
                                                    onClick: ()=>void handleRunAdmetOne(selectedRecord),
                                                    className: "rounded-md bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-600 disabled:opacity-50",
                                                    children: selectedRecord.admet ? "Re-run ADMET" : "Run ADMET"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2985,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: anyEnrichmentLoading || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectSwissTargetMoleculesFromRecord"])(selectedRecord).length === 0,
                                                    onClick: ()=>void handleRunStpOne(selectedRecord),
                                                    className: "rounded-md bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-50",
                                                    children: selectedRecord.swissTarget ? "Re-run STP" : "Run STP"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 2997,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: anyEnrichmentLoading || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(selectedRecord).length === 0,
                                                    onClick: ()=>void handleRunStringOne(selectedRecord),
                                                    className: "rounded-md bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50",
                                                    children: selectedRecord.stringMapping ? "Re-run STRING" : "Run STRING"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3009,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: anyEnrichmentLoading || (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(selectedRecord).length === 0,
                                                    onClick: ()=>void handleRunDiseaseOne(selectedRecord),
                                                    className: "rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50",
                                                    children: selectedRecord.diseaseTargets ? "Re-run Disease" : "Run Disease"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3023,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    disabled: anyEnrichmentLoading || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pathway$2d$analysis$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canRunPathwayAnalysis"])(selectedRecord),
                                                    onClick: ()=>void handleRunPharmOne(selectedRecord),
                                                    className: "rounded-md bg-fuchsia-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-fuchsia-700 disabled:opacity-50",
                                                    children: selectedRecord.pathwayAnalysis ? "Re-run Pharm" : "Run Pharm"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3037,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    type: "button",
                                                    onClick: ()=>setSelectedRecord(null),
                                                    className: "rounded-md border border-slate-300 px-2.5 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800",
                                                    children: "Close"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3050,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 2944,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                    lineNumber: 2931,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-4 grid grid-cols-1 gap-4 md:grid-cols-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                    className: "mb-2 font-semibold text-slate-800 dark:text-slate-200",
                                                    children: "TCMSP 9.0.1 Properties"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3062,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                                                    className: "grid grid-cols-2 gap-y-1.5",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                            className: "text-slate-500",
                                                            children: "OB (%)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3066,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                            className: "font-mono",
                                                            children: formatMetric(selectedRecord.tcmsp.ob)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3067,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                            className: "text-slate-500",
                                                            children: "DL"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3068,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                            className: "font-mono",
                                                            children: formatMetric(selectedRecord.tcmsp.dl)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3069,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                            className: "text-slate-500",
                                                            children: "MW"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3070,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                            className: "font-mono",
                                                            children: formatMetric(selectedRecord.tcmsp.mw)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3071,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                            className: "text-slate-500",
                                                            children: "AlogP"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3072,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                            className: "font-mono",
                                                            children: formatMetric(selectedRecord.tcmsp.alogp)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3073,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                            className: "text-slate-500",
                                                            children: "Hdon / Hacc"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3074,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                            className: "font-mono",
                                                            children: [
                                                                formatMetric(selectedRecord.tcmsp.hdon, 0),
                                                                " /",
                                                                " ",
                                                                formatMetric(selectedRecord.tcmsp.hacc, 0)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3075,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                            className: "text-slate-500",
                                                            children: "Caco-2 / BBB"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3079,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                            className: "font-mono",
                                                            children: [
                                                                formatMetric(selectedRecord.tcmsp.caco2),
                                                                " /",
                                                                " ",
                                                                formatMetric(selectedRecord.tcmsp.bbb)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3080,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                            className: "text-slate-500",
                                                            children: "TPSA / RBN / HL"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3084,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                            className: "font-mono",
                                                            children: [
                                                                formatMetric(selectedRecord.tcmsp.tpsa),
                                                                " /",
                                                                " ",
                                                                formatMetric(selectedRecord.tcmsp.rbn, 0),
                                                                " /",
                                                                " ",
                                                                formatMetric(selectedRecord.tcmsp.halflife)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3085,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                            className: "text-slate-500",
                                                            children: "CAS"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3090,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                            className: "font-mono",
                                                            children: selectedRecord.tcmsp.cas || "—"
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3091,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3065,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3061,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                    className: "mb-2 font-semibold text-slate-800 dark:text-slate-200",
                                                    children: "PubChem PUG REST Verification"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3096,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                                                    className: "space-y-1.5",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                    className: "text-slate-500",
                                                                    children: "CID & Query"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3101,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                    className: "font-mono",
                                                                    children: [
                                                                        selectedRecord.pubchem.cid ?? "—",
                                                                        " (via",
                                                                        " ",
                                                                        selectedRecord.pubchem.queryMethod,
                                                                        selectedRecord.pubchem.queryValue ? `: ${selectedRecord.pubchem.queryValue}` : "",
                                                                        ")"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3102,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3100,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                    className: "text-slate-500",
                                                                    children: "Validation"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3112,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                    children: selectedRecord.pubchem.validationNotes
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3113,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3111,
                                                            columnNumber: 21
                                                        }, this),
                                                        selectedRecord.pubchem.candidateCids.length > 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                    className: "text-slate-500",
                                                                    children: "Candidate CIDs"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3117,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                    className: "font-mono",
                                                                    children: selectedRecord.pubchem.candidateCids.join(", ")
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3118,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3116,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                    className: "text-slate-500",
                                                                    children: "Formula / PubChem MW"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3124,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                    className: "font-mono",
                                                                    children: [
                                                                        selectedRecord.pubchem.molecularFormula || "—",
                                                                        " /",
                                                                        " ",
                                                                        formatMetric(selectedRecord.pubchem.molecularWeight)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3125,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3123,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3099,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3095,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                    lineNumber: 3060,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-4 space-y-2.5 rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: "SMILES"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3136,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "break-all font-mono text-[11px]",
                                                    children: selectedRecord.pubchem.smiles || selectedRecord.tcmsp.smiles || "—"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3137,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3135,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: "ConnectivitySMILES"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3144,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "break-all font-mono text-[11px]",
                                                    children: selectedRecord.pubchem.connectivitySmiles || "—"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3145,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3143,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: "InChIKey"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3150,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "break-all font-mono text-[11px]",
                                                    children: selectedRecord.pubchem.inchikey || selectedRecord.tcmsp.inchikey || "—"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3151,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3149,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: "InChI"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3158,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "break-all font-mono text-[11px]",
                                                    children: selectedRecord.pubchem.inchi || "—"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3159,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3157,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: [
                                                        "Synonyms (",
                                                        selectedRecord.tcmsp.synonyms.length,
                                                        ")"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3164,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-[11px] text-slate-700 dark:text-slate-300",
                                                    children: selectedRecord.tcmsp.synonyms.length > 0 ? selectedRecord.tcmsp.synonyms.join(" | ") : "—"
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3167,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3163,
                                            columnNumber: 17
                                        }, this),
                                        selectedRecord.metabolism && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: [
                                                        "BioTransformer metabolites (",
                                                        selectedRecord.metabolism.metabolites.length,
                                                        ")"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3175,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "mt-1 space-y-2 whitespace-pre-wrap break-all font-mono text-[11px] text-slate-700 dark:text-slate-300",
                                                    children: [
                                                        [
                                                            "CYP450",
                                                            "PHASEII",
                                                            "HGUT"
                                                        ].map((mode)=>{
                                                            const smiles = selectedRecord.metabolism?.metabolites.filter((m)=>m.source === mode).map((m)=>m.metaboliteSmiles).filter(Boolean);
                                                            if (!smiles || smiles.length === 0) return null;
                                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                        className: "font-sans font-semibold text-slate-500",
                                                                        children: mode
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 3188,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    smiles.join("\n")
                                                                ]
                                                            }, mode, true, {
                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                lineNumber: 3187,
                                                                columnNumber: 27
                                                            }, this);
                                                        }),
                                                        selectedRecord.metabolism.errors.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "font-sans text-rose-600 dark:text-rose-400",
                                                            children: selectedRecord.metabolism.errors.map((err)=>`${err.mode}: ${err.message}`).join("\n")
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3196,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3179,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3174,
                                            columnNumber: 19
                                        }, this),
                                        selectedRecord.admet && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: [
                                                        "ADMETlab 3.0 (",
                                                        selectedRecord.admet.molecules.length,
                                                        " ",
                                                        "structure(s))"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3207,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "mt-2 space-y-3",
                                                    children: selectedRecord.admet.molecules.map((molecule, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "rounded border border-slate-200 p-2 dark:border-slate-700",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "font-sans text-[11px] font-semibold text-slate-700 dark:text-slate-200",
                                                                    children: [
                                                                        molecule.role === "parent" ? "Parent" : "Metabolite",
                                                                        molecule.source ? ` · ${molecule.source}` : "",
                                                                        " · ",
                                                                        molecule.label
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3217,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-1 break-all font-mono text-[10px] text-slate-500",
                                                                    children: molecule.smiles
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3223,
                                                                    columnNumber: 27
                                                                }, this),
                                                                molecule.error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-1 font-sans text-rose-600 dark:text-rose-400",
                                                                    children: molecule.error
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3227,
                                                                    columnNumber: 29
                                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-2 overflow-x-auto",
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                                                        className: "w-full text-left text-[10px]",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                                    className: "text-slate-500",
                                                                                    children: [
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            className: "pr-2",
                                                                                            children: "Field"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3235,
                                                                                            columnNumber: 37
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            className: "pr-2",
                                                                                            children: "Value"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3236,
                                                                                            columnNumber: 37
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            children: "Decision"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3237,
                                                                                            columnNumber: 37
                                                                                        }, this)
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                    lineNumber: 3234,
                                                                                    columnNumber: 35
                                                                                }, this)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3233,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                                                children: [
                                                                                    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ADMET_SELECTED_FIELDS"].map((field)=>{
                                                                                        const endpoint = molecule.selected[field.id];
                                                                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                    className: "pr-2 font-sans",
                                                                                                    children: field.id
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3245,
                                                                                                    columnNumber: 41
                                                                                                }, this),
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                    className: "pr-2 font-mono",
                                                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatAdmetValue"])(endpoint?.value ?? null) || "—"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3248,
                                                                                                    columnNumber: 41
                                                                                                }, this),
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                    className: "font-sans",
                                                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatAdmetDecision"])(endpoint?.decision ?? null) || "—"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3253,
                                                                                                    columnNumber: 41
                                                                                                }, this)
                                                                                            ]
                                                                                        }, field.id, true, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3244,
                                                                                            columnNumber: 39
                                                                                        }, this);
                                                                                    }),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-sans",
                                                                                                children: "CYPinh"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3262,
                                                                                                columnNumber: 37
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-mono",
                                                                                                colSpan: 2,
                                                                                                children: molecule.cypInhibitors.length > 0 ? molecule.cypInhibitors.map((item)=>`${item.name}=${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatAdmetValue"])(item.value)}(${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatAdmetDecision"])(item.decision) || "-"})`).join("; ") : "—"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3263,
                                                                                                columnNumber: 37
                                                                                            }, this)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                        lineNumber: 3261,
                                                                                        columnNumber: 35
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-sans",
                                                                                                children: "CYPsub"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3275,
                                                                                                columnNumber: 37
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-mono",
                                                                                                colSpan: 2,
                                                                                                children: molecule.cypSubstrates.length > 0 ? molecule.cypSubstrates.map((item)=>`${item.name}=${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatAdmetValue"])(item.value)}(${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatAdmetDecision"])(item.decision) || "-"})`).join("; ") : "—"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3276,
                                                                                                columnNumber: 37
                                                                                            }, this)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                        lineNumber: 3274,
                                                                                        columnNumber: 35
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3240,
                                                                                columnNumber: 33
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 3232,
                                                                        columnNumber: 31
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3231,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, `${molecule.role}-${molecule.smiles}-${idx}`, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3213,
                                                            columnNumber: 25
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3211,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3206,
                                            columnNumber: 19
                                        }, this),
                                        selectedRecord.swissTarget && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: [
                                                        "SwissTargetPrediction (",
                                                        selectedRecord.swissTarget.organism.replace("_", " "),
                                                        ",",
                                                        " ",
                                                        selectedRecord.swissTarget.molecules.length,
                                                        " structure(s))"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3298,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "mt-2 space-y-3",
                                                    children: selectedRecord.swissTarget.molecules.map((molecule, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "rounded border border-slate-200 p-2 dark:border-slate-700",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "font-sans text-[11px] font-semibold text-slate-700 dark:text-slate-200",
                                                                    children: [
                                                                        molecule.role === "parent" ? "Parent" : "Metabolite",
                                                                        molecule.source ? ` · ${molecule.source}` : "",
                                                                        " · ",
                                                                        molecule.label,
                                                                        molecule.jobId ? ` · job ${molecule.jobId}` : ""
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3310,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-1 break-all font-mono text-[10px] text-slate-500",
                                                                    children: molecule.smiles
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3319,
                                                                    columnNumber: 29
                                                                }, this),
                                                                molecule.error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-1 font-sans text-rose-600 dark:text-rose-400",
                                                                    children: molecule.error
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3323,
                                                                    columnNumber: 31
                                                                }, this) : molecule.targets.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-1 font-sans text-slate-500",
                                                                    children: "No targets returned"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3327,
                                                                    columnNumber: 31
                                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-2 overflow-x-auto",
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                                                        className: "w-full text-left text-[10px]",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                                    className: "text-slate-500",
                                                                                    children: [
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            className: "pr-2",
                                                                                            children: "Target"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3335,
                                                                                            columnNumber: 39
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            className: "pr-2",
                                                                                            children: "Common name"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3336,
                                                                                            columnNumber: 39
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            className: "pr-2",
                                                                                            children: "Uniprot ID"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3337,
                                                                                            columnNumber: 39
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            className: "pr-2",
                                                                                            children: "ChEMBL ID"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3338,
                                                                                            columnNumber: 39
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            className: "pr-2",
                                                                                            children: "Target Class"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3339,
                                                                                            columnNumber: 39
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            className: "pr-2",
                                                                                            children: "Probability"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3340,
                                                                                            columnNumber: 39
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                            children: "Known actives (3D/2D)"
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3341,
                                                                                            columnNumber: 39
                                                                                        }, this)
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                    lineNumber: 3334,
                                                                                    columnNumber: 37
                                                                                }, this)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3333,
                                                                                columnNumber: 35
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                                                children: molecule.targets.map((hit, hitIdx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                                        children: [
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-sans",
                                                                                                children: hit.proteinName || "—"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3347,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-mono",
                                                                                                children: hit.geneName || "—"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3350,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-mono",
                                                                                                children: hit.uniprotId || "—"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3353,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-mono",
                                                                                                children: hit.chemblId || "—"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3356,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-sans",
                                                                                                children: hit.targetClass || "—"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3359,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "pr-2 font-mono",
                                                                                                children: hit.probability.toFixed(3)
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3362,
                                                                                                columnNumber: 41
                                                                                            }, this),
                                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                                className: "font-mono",
                                                                                                children: hit.knownActives || "—"
                                                                                            }, void 0, false, {
                                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                lineNumber: 3365,
                                                                                                columnNumber: 41
                                                                                            }, this)
                                                                                        ]
                                                                                    }, `${hit.uniprotId}-${hitIdx}`, true, {
                                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                        lineNumber: 3346,
                                                                                        columnNumber: 39
                                                                                    }, this))
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3344,
                                                                                columnNumber: 35
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 3332,
                                                                        columnNumber: 33
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3331,
                                                                    columnNumber: 31
                                                                }, this)
                                                            ]
                                                        }, `stp-${molecule.role}-${molecule.smiles}-${idx}`, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3306,
                                                            columnNumber: 27
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3303,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3297,
                                            columnNumber: 19
                                        }, this),
                                        selectedRecord.stringMapping && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: [
                                                        "STRING Mapping D7.1 (",
                                                        selectedRecord.stringMapping.mappings.length,
                                                        " UniProt → preferredName)"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3382,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "mt-2 overflow-x-auto",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                                        className: "w-full text-left text-[10px]",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                    className: "text-slate-500",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            className: "pr-2",
                                                                            children: "UniProt ID"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                            lineNumber: 3391,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            className: "pr-2",
                                                                            children: "preferredName"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                            lineNumber: 3392,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            className: "pr-2",
                                                                            children: "STRING ID"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                            lineNumber: 3393,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                            children: "Annotation / Error"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                            lineNumber: 3394,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3390,
                                                                    columnNumber: 27
                                                                }, this)
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                lineNumber: 3389,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                                children: selectedRecord.stringMapping.mappings.map((hit, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                className: "pr-2 font-mono",
                                                                                children: hit.uniprotId
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3401,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                className: "pr-2 font-mono font-semibold text-sky-700 dark:text-sky-300",
                                                                                children: hit.preferredName || "—"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3404,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                className: "pr-2 font-mono",
                                                                                children: hit.stringId || "—"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3407,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                className: "font-sans text-slate-600 dark:text-slate-300",
                                                                                children: hit.error || (hit.annotation ? `${hit.annotation.slice(0, 120)}${hit.annotation.length > 120 ? "…" : ""}` : "—")
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3410,
                                                                                columnNumber: 33
                                                                            }, this)
                                                                        ]
                                                                    }, `string-${hit.uniprotId}-${idx}`, true, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 3400,
                                                                        columnNumber: 31
                                                                    }, this))
                                                            }, void 0, false, {
                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                lineNumber: 3397,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                        lineNumber: 3388,
                                                        columnNumber: 23
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3387,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3381,
                                            columnNumber: 19
                                        }, this),
                                        selectedRecord.diseaseTargets && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "text-slate-500",
                                                    children: [
                                                        "Disease Targets B8.1 (",
                                                        selectedRecord.diseaseTargets.targets.length,
                                                        " UniProt via Open Targets + TTD)"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3430,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "mt-2 space-y-3",
                                                    children: selectedRecord.diseaseTargets.targets.map((hit, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "rounded border border-slate-200 p-2 dark:border-slate-700",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "font-mono text-[11px] font-semibold",
                                                                    children: [
                                                                        hit.uniprotId,
                                                                        hit.uniprotEntryName ? ` · ${hit.uniprotEntryName}` : "",
                                                                        hit.openTargets?.approvedSymbol ? ` · OT ${hit.openTargets.approvedSymbol}` : ""
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3442,
                                                                    columnNumber: 29
                                                                }, this),
                                                                hit.error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-1 font-sans text-rose-600 dark:text-rose-400",
                                                                    children: hit.error
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3452,
                                                                    columnNumber: 31
                                                                }, this) : null,
                                                                hit.openTargets ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-1 font-sans text-[10px] text-slate-600 dark:text-slate-300",
                                                                    children: [
                                                                        "Open Targets: ",
                                                                        hit.openTargets.diseaseCount,
                                                                        " ",
                                                                        "disease(s). Top:",
                                                                        " ",
                                                                        hit.openTargets.diseases.slice(0, 5).map((d)=>`${d.name} (${d.score.toFixed(2)})`).join("; ") || "—"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3457,
                                                                    columnNumber: 31
                                                                }, this) : null,
                                                                hit.ttd.length > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-1 font-sans text-[10px] text-slate-600 dark:text-slate-300",
                                                                    children: [
                                                                        "TTD:",
                                                                        " ",
                                                                        hit.ttd.map((t)=>`${t.targetId}${t.targetName ? ` ${t.targetName}` : ""}${t.targetType ? ` [${t.targetType}]` : ""}${t.diseases.length ? ` — ${t.diseases.slice(0, 3).map((d)=>d.name).join(", ")}` : ""}`).join("; ")
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3470,
                                                                    columnNumber: 31
                                                                }, this) : null
                                                            ]
                                                        }, `disease-${hit.uniprotId}-${idx}`, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3438,
                                                            columnNumber: 27
                                                        }, this))
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3435,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3429,
                                            columnNumber: 19
                                        }, this),
                                        selectedRecord.pathwayAnalysis && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-4",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-slate-500",
                                                            children: [
                                                                "B9.1 Shared Targets (",
                                                                selectedRecord.pathwayAnalysis.sharedTargets.sharedCount,
                                                                " ",
                                                                "/ herb",
                                                                " ",
                                                                selectedRecord.pathwayAnalysis.sharedTargets.herbUniprotCount,
                                                                " ",
                                                                "∩ disease",
                                                                " ",
                                                                selectedRecord.pathwayAnalysis.sharedTargets.diseaseUniprotCount,
                                                                ")"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3504,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "mt-2 overflow-x-auto",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                                                className: "w-full text-left text-[10px]",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                            className: "text-slate-500",
                                                                            children: [
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                    className: "pr-2",
                                                                                    children: "UniProt"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                    lineNumber: 3523,
                                                                                    columnNumber: 31
                                                                                }, this),
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                    className: "pr-2",
                                                                                    children: "preferredName"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                    lineNumber: 3524,
                                                                                    columnNumber: 31
                                                                                }, this),
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                    className: "pr-2",
                                                                                    children: "STP p"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                    lineNumber: 3525,
                                                                                    columnNumber: 31
                                                                                }, this),
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                                    children: "Diseases"
                                                                                }, void 0, false, {
                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                    lineNumber: 3526,
                                                                                    columnNumber: 31
                                                                                }, this)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                            lineNumber: 3522,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 3521,
                                                                        columnNumber: 27
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                                        children: selectedRecord.pathwayAnalysis.sharedTargets.proteins.slice(0, 30).map((p)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                                                children: [
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                        className: "pr-2 font-mono",
                                                                                        children: p.uniprotId
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                        lineNumber: 3534,
                                                                                        columnNumber: 35
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                        className: "pr-2 font-mono",
                                                                                        children: p.preferredName || "—"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                        lineNumber: 3537,
                                                                                        columnNumber: 35
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                        className: "pr-2 font-mono",
                                                                                        children: p.maxStpProbability?.toFixed(3) ?? "—"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                        lineNumber: 3540,
                                                                                        columnNumber: 35
                                                                                    }, this),
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                                        className: "font-sans text-slate-600 dark:text-slate-300",
                                                                                        children: p.diseaseNames.slice(0, 3).join("; ") || "—"
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                        lineNumber: 3543,
                                                                                        columnNumber: 35
                                                                                    }, this)
                                                                                ]
                                                                            }, `shared-${p.uniprotId}`, true, {
                                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                lineNumber: 3533,
                                                                                columnNumber: 33
                                                                            }, this))
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                        lineNumber: 3529,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                lineNumber: 3520,
                                                                columnNumber: 25
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3519,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3503,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "text-slate-500",
                                                            children: [
                                                                "B10 STRING Enrichment (mapped",
                                                                " ",
                                                                selectedRecord.pathwayAnalysis.enrichment.mappedCount,
                                                                "/",
                                                                selectedRecord.pathwayAnalysis.enrichment.inputUniprotIds.length,
                                                                ")"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3555,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "mt-2 space-y-2",
                                                            children: selectedRecord.pathwayAnalysis.enrichment.categories.map((cat)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "rounded border border-slate-200 p-2 dark:border-slate-700",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "font-sans text-[11px] font-semibold",
                                                                            children: [
                                                                                cat.label,
                                                                                ": ",
                                                                                cat.termCount,
                                                                                " term(s)"
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                            lineNumber: 3571,
                                                                            columnNumber: 31
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                            className: "mt-1 font-sans text-[10px] text-slate-600 dark:text-slate-300",
                                                                            children: [
                                                                                cat.terms.slice(0, 5).map((t)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                        children: [
                                                                                            t.term,
                                                                                            " — ",
                                                                                            t.description,
                                                                                            " (FDR",
                                                                                            " ",
                                                                                            t.fdr.toExponential(2),
                                                                                            ", n=",
                                                                                            t.numberOfGenes,
                                                                                            ")"
                                                                                        ]
                                                                                    }, `${cat.category}-${t.term}`, true, {
                                                                                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                        lineNumber: 3576,
                                                                                        columnNumber: 35
                                                                                    }, this)),
                                                                                cat.termCount === 0 ? "No significant terms" : null
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                            lineNumber: 3574,
                                                                            columnNumber: 31
                                                                        }, this)
                                                                    ]
                                                                }, cat.category, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3567,
                                                                    columnNumber: 29
                                                                }, this))
                                                        }, void 0, false, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3564,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3554,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: (()=>{
                                                        const pa = selectedRecord.pathwayAnalysis;
                                                        const pharmacology = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolvePharmacologyFromEvidence"])({
                                                            shared: pa.sharedTargets,
                                                            enrichment: pa.enrichment,
                                                            swissTarget: selectedRecord.swissTarget,
                                                            moleculeLabel: selectedRecord.tcmsp.molId || selectedRecord.tcmsp.moleculeName || "compound",
                                                            stored: pa.pharmacology
                                                        });
                                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "text-slate-500",
                                                                    children: [
                                                                        "STRING enrichment terms (raw API) —",
                                                                        " ",
                                                                        pharmacology.effects.length,
                                                                        " term(s)"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3605,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-2 rounded border border-fuchsia-200 bg-fuchsia-50 p-2 text-[11px] text-slate-700 dark:border-fuchsia-900 dark:bg-fuchsia-950/30 dark:text-slate-200",
                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["summarizePharmacologyEffects"])(pharmacology)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3609,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "mt-3 space-y-3",
                                                                    children: pharmacology.effects.slice(0, 12).map((effect, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                                                            className: "rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-700 dark:bg-slate-950/40",
                                                                            children: [
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                    className: "flex flex-wrap items-baseline justify-between gap-2",
                                                                                    children: [
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                            className: "text-[10px] font-semibold uppercase tracking-wide text-fuchsia-700 dark:text-fuchsia-300",
                                                                                            children: effect.effectGroup
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3619,
                                                                                            columnNumber: 37
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                            className: "font-mono text-[10px] text-slate-500",
                                                                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPharmacologyMetricsLine"])(effect)
                                                                                        }, void 0, false, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3622,
                                                                                            columnNumber: 37
                                                                                        }, this)
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                    lineNumber: 3618,
                                                                                    columnNumber: 35
                                                                                }, this),
                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dl", {
                                                                                    className: "mt-3 space-y-2.5 text-[12px]",
                                                                                    children: [
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                                                    className: "text-[10px] font-semibold uppercase tracking-wide text-slate-500",
                                                                                                    children: "Compound"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3629,
                                                                                                    columnNumber: 39
                                                                                                }, this),
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                                                    className: "mt-0.5 font-medium text-slate-900 dark:text-slate-100",
                                                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPharmacologyCompoundLine"])(effect, selectedRecord.tcmsp.moleculeName)
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3632,
                                                                                                    columnNumber: 39
                                                                                                }, this)
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3628,
                                                                                            columnNumber: 37
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                                                    className: "text-[10px] font-semibold uppercase tracking-wide text-slate-500",
                                                                                                    children: "Predicted target proteins"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3640,
                                                                                                    columnNumber: 39
                                                                                                }, this),
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                                                    className: "mt-0.5 font-mono text-[11px] text-slate-800 dark:text-slate-200",
                                                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPharmacologyTargetLine"])(effect)
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3643,
                                                                                                    columnNumber: 39
                                                                                                }, this)
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3639,
                                                                                            columnNumber: 37
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                                                    className: "text-[10px] font-semibold uppercase tracking-wide text-slate-500",
                                                                                                    children: "Pathway / Biological Process"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3648,
                                                                                                    columnNumber: 39
                                                                                                }, this),
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                                                    className: "mt-0.5 text-slate-800 dark:text-slate-200",
                                                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPharmacologyPathwayLine"])(effect)
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3651,
                                                                                                    columnNumber: 39
                                                                                                }, this)
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3647,
                                                                                            columnNumber: 37
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                                                    className: "text-[10px] font-semibold uppercase tracking-wide text-slate-500",
                                                                                                    children: "Enrichment term"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3656,
                                                                                                    columnNumber: 39
                                                                                                }, this),
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                                                    className: "mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-50",
                                                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPharmacologyHypothesisLine"])(effect)
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3659,
                                                                                                    columnNumber: 39
                                                                                                }, this)
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3655,
                                                                                            columnNumber: 37
                                                                                        }, this),
                                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                                            children: [
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dt", {
                                                                                                    className: "text-[10px] font-semibold uppercase tracking-wide text-slate-500",
                                                                                                    children: "STRING metrics"
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3666,
                                                                                                    columnNumber: 39
                                                                                                }, this),
                                                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("dd", {
                                                                                                    className: "mt-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300",
                                                                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPharmacologyMetricsLine"])(effect)
                                                                                                }, void 0, false, {
                                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                                    lineNumber: 3669,
                                                                                                    columnNumber: 39
                                                                                                }, this)
                                                                                            ]
                                                                                        }, void 0, true, {
                                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                            lineNumber: 3665,
                                                                                            columnNumber: 37
                                                                                        }, this)
                                                                                    ]
                                                                                }, void 0, true, {
                                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                                    lineNumber: 3627,
                                                                                    columnNumber: 35
                                                                                }, this)
                                                                            ]
                                                                        }, `pharm-card-${idx}-${effect.termId || effect.effectName}`, true, {
                                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                            lineNumber: 3614,
                                                                            columnNumber: 33
                                                                        }, this))
                                                                }, void 0, false, {
                                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                                    lineNumber: 3612,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                            lineNumber: 3604,
                                                            columnNumber: 27
                                                        }, this);
                                                    })()
                                                }, void 0, false, {
                                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                                    lineNumber: 3590,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                            lineNumber: 3502,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                                    lineNumber: 3134,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                            lineNumber: 2927,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                        lineNumber: 2923,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
                lineNumber: 2150,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/TcmspCrawlerApp.tsx",
        lineNumber: 2127,
        columnNumber: 5
    }, this);
}
}),"[project]/src/lib/integrations/adme.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


/** TCMSP oral bioavailability / drug-likeness screening thresholds. */ __turbopack_context__.s([
    "FILTER_DL_MIN",
    ()=>FILTER_DL_MIN,
    "FILTER_OB_MIN",
    ()=>FILTER_OB_MIN,
    "describeFilter",
    ()=>describeFilter,
    "passesFilter",
    ()=>passesFilter
]);
const FILTER_OB_MIN = 20;
const FILTER_DL_MIN = 0.1;
function passesFilter(ob, dl) {
    return (ob ?? Number.NEGATIVE_INFINITY) >= FILTER_OB_MIN && (dl ?? Number.NEGATIVE_INFINITY) >= FILTER_DL_MIN;
}
function describeFilter() {
    return `OB ≥ ${FILTER_OB_MIN}%, DL ≥ ${FILTER_DL_MIN}`;
}
}),"[project]/src/lib/integrations/admetlab.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ADMETLAB_SINGLE_URL",
    ()=>ADMETLAB_SINGLE_URL,
    "ADMET_SELECTED_FIELDS",
    ()=>ADMET_SELECTED_FIELDS,
    "collectAdmetMoleculesFromRecord",
    ()=>collectAdmetMoleculesFromRecord,
    "formatAdmetDecision",
    ()=>formatAdmetDecision,
    "formatAdmetValue",
    ()=>formatAdmetValue,
    "predictAdmetForMolecules",
    ()=>predictAdmetForMolecules,
    "predictAdmetForSmiles",
    ()=>predictAdmetForSmiles
]);
const BASE_URL = "https://admetlab3.scbdd.com";
const ADMETLAB_SINGLE_URL = `${BASE_URL}/api/single/admet`;
const ADMET_SELECTED_FIELDS = [
    {
        id: "LogS",
        names: [
            "logS"
        ]
    },
    {
        id: "LogD7.4",
        names: [
            "logD"
        ]
    },
    {
        id: "HIA",
        names: [
            "hia",
            "HIA"
        ]
    },
    {
        id: "F(20%)",
        names: [
            "f20",
            "F20%",
            "F(20%)"
        ]
    },
    {
        id: "F(30%)",
        names: [
            "f30",
            "F30%",
            "F(30%)"
        ]
    },
    {
        id: "PPB",
        names: [
            "PPB"
        ]
    },
    {
        id: "BBB",
        names: [
            "BBB"
        ]
    },
    {
        id: "CL",
        names: [
            "cl-plasma",
            "CL",
            "CLplasma"
        ]
    },
    {
        id: "t1/2",
        names: [
            "t0.5",
            "T1/2",
            "t1/2"
        ]
    },
    {
        id: "hERG",
        names: [
            "hERG"
        ]
    },
    {
        id: "H-HT",
        names: [
            "H-HT",
            "HHT"
        ]
    },
    {
        id: "DILI",
        names: [
            "DILI"
        ]
    },
    {
        id: "Ames",
        names: [
            "Ames",
            "AMES"
        ]
    }
];
function asFiniteNumberOrString(value) {
    if (value === null || value === undefined || value === "") return null;
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }
    if (typeof value === "boolean") return value ? 1 : 0;
    const text = String(value).trim();
    if (!text || text.toLowerCase() === "invalid molecule") return null;
    const num = Number(text);
    return Number.isFinite(num) ? num : text;
}
function asDecision(value) {
    if (value === null || value === undefined || value === "") return null;
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return null;
        const num = Number(trimmed);
        return Number.isFinite(num) ? num : trimmed;
    }
    return null;
}
function normalizeEndpoint(raw) {
    const name = typeof raw.name === "string" ? raw.name.trim() : "";
    if (!name) return null;
    return {
        name,
        display: typeof raw.display === "string" && raw.display.trim() ? raw.display.trim() : name,
        value: asFiniteNumberOrString(raw.value),
        decision: asDecision(raw.decision),
        explanation: typeof raw.explanation === "string" ? raw.explanation : undefined
    };
}
function flattenEndpoints(data) {
    const out = [];
    for (const value of Object.values(data)){
        if (!Array.isArray(value)) continue;
        for (const item of value){
            if (!item || typeof item !== "object") continue;
            const endpoint = normalizeEndpoint(item);
            if (endpoint) out.push(endpoint);
        }
    }
    return out;
}
function pickSelected(endpoints) {
    const byName = new Map(endpoints.map((endpoint)=>[
            endpoint.name.toLowerCase(),
            endpoint
        ]));
    const selected = {};
    for (const field of ADMET_SELECTED_FIELDS){
        for (const alias of field.names){
            const hit = byName.get(alias.toLowerCase());
            if (hit) {
                selected[field.id] = hit;
                break;
            }
        }
    }
    return selected;
}
function formatAdmetValue(value) {
    if (value === null || value === undefined || value === "") return "";
    if (typeof value === "number") {
        if (!Number.isFinite(value)) return "";
        if (Math.abs(value) >= 1000 || Math.abs(value) > 0 && Math.abs(value) < 1e-3) {
            return value.toExponential(3);
        }
        return Number.isInteger(value) ? String(value) : value.toFixed(4);
    }
    return String(value);
}
function formatAdmetDecision(decision) {
    if (decision === null || decision === undefined || decision === "") return "";
    if (decision === 0 || decision === "0") return "pass";
    if (decision === -1 || decision === "-1") return "warning";
    if (decision === 1 || decision === "1") return "danger";
    return String(decision);
}
async function predictAdmetForSmiles(smiles, options) {
    const trimmed = smiles.trim();
    if (!trimmed) {
        throw new Error("Missing SMILES for ADMETlab.");
    }
    const response = await fetch(ADMETLAB_SINGLE_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
        },
        body: JSON.stringify({
            SMILES: trimmed,
            feature: options?.feature ?? false,
            uncertain: options?.uncertain ?? false
        }),
        cache: "no-store"
    });
    const rawText = await response.text();
    let payload = {};
    if (rawText) {
        try {
            payload = JSON.parse(rawText);
        } catch  {
            throw new Error(`ADMETlab returned non-JSON (${response.status}): ${rawText.slice(0, 200)}`);
        }
    }
    if (!response.ok) {
        throw new Error(payload.error || `ADMETlab HTTP ${response.status}: ${rawText.slice(0, 200)}`);
    }
    if (payload.status && payload.status !== "success") {
        throw new Error(payload.error || `ADMETlab status=${payload.status} code=${payload.code}`);
    }
    const categoryData = payload.data?.data;
    if (!categoryData || typeof categoryData !== "object") {
        throw new Error("ADMETlab response missing property data.");
    }
    const endpoints = flattenEndpoints(categoryData);
    const selected = pickSelected(endpoints);
    const cypInhibitors = endpoints.filter((item)=>/cyp.*-inh/i.test(item.name));
    const cypSubstrates = endpoints.filter((item)=>/cyp.*-sub/i.test(item.name));
    return {
        smiles: payload.data?.smiles || trimmed,
        endpoints,
        selected,
        cypInhibitors,
        cypSubstrates
    };
}
async function predictAdmetForMolecules(molecules) {
    const unique = [];
    const seen = new Set();
    for (const molecule of molecules){
        const smiles = molecule.smiles.trim();
        if (!smiles) continue;
        const key = `${molecule.role}:${smiles}`;
        if (seen.has(key)) continue;
        seen.add(key);
        unique.push({
            ...molecule,
            smiles
        });
    }
    const results = [];
    const completedAt = new Date().toISOString();
    for (const molecule of unique){
        try {
            const predicted = await predictAdmetForSmiles(molecule.smiles);
            results.push({
                role: molecule.role,
                smiles: predicted.smiles,
                label: molecule.label,
                source: molecule.source,
                selected: predicted.selected,
                cypInhibitors: predicted.cypInhibitors,
                cypSubstrates: predicted.cypSubstrates,
                completedAt
            });
        } catch (error) {
            results.push({
                role: molecule.role,
                smiles: molecule.smiles,
                label: molecule.label,
                source: molecule.source,
                selected: {},
                cypInhibitors: [],
                cypSubstrates: [],
                error: error instanceof Error ? error.message : String(error),
                completedAt
            });
        }
    }
    return {
        molecules: results,
        completedAt
    };
}
function collectAdmetMoleculesFromRecord(record) {
    const parentSmiles = record.pubchem.smiles?.trim() || record.tcmsp.smiles?.trim() || record.pubchem.connectivitySmiles?.trim() || "";
    const parentLabel = record.tcmsp.molId || record.tcmsp.moleculeName || record.tcmsp.moleculeId || (record.pubchem.cid ? `CID${record.pubchem.cid}` : "parent");
    const molecules = [];
    if (parentSmiles) {
        molecules.push({
            role: "parent",
            smiles: parentSmiles,
            label: String(parentLabel)
        });
    }
    for (const metabolite of record.metabolism?.metabolites ?? []){
        const smiles = metabolite.metaboliteSmiles?.trim();
        if (!smiles) continue;
        molecules.push({
            role: "metabolite",
            smiles,
            label: metabolite.metaboliteName?.trim() || `${parentLabel} metabolite`,
            source: metabolite.source || undefined
        });
    }
    return molecules;
}
}),"[project]/src/lib/integrations/biotransformer.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "BIO_TRANSFORMER_POST_GAP_MS",
    ()=>BIO_TRANSFORMER_POST_GAP_MS,
    "DEFAULT_BIO_TRANSFORMER_MODES",
    ()=>DEFAULT_BIO_TRANSFORMER_MODES,
    "countMetabolitesByMode",
    ()=>countMetabolitesByMode,
    "extractQueryIdFromRedirect",
    ()=>extractQueryIdFromRedirect,
    "getPendingBioTransformerModes",
    ()=>getPendingBioTransformerModes,
    "isRetryableBioTransformerError",
    ()=>isRetryableBioTransformerError,
    "joinMetaboliteField",
    ()=>joinMetaboliteField,
    "mergeMetabolismResults",
    ()=>mergeMetabolismResults,
    "predictAllMetabolism",
    ()=>predictAllMetabolism,
    "predictMetabolites",
    ()=>predictMetabolites
]);
const BASE_URL = "https://biotransformer.ca";
const DEFAULT_BIO_TRANSFORMER_MODES = [
    "CYP450",
    "PHASEII",
    "HGUT"
];
const BIO_TRANSFORMER_POST_GAP_MS = 0;
const sleep = (ms)=>new Promise((resolve)=>setTimeout(resolve, ms));
function getString(obj, keys) {
    for (const key of keys){
        const value = obj[key];
        if (typeof value === "string" && value.trim()) {
            return value.trim();
        }
    }
    return null;
}
/**
 * BioTransformer prediction trees can nest deeply.
 * Collect every object that looks like it carries a product SMILES.
 */ function extractMetaboliteObjects(value) {
    const results = [];
    function walk(node) {
        if (Array.isArray(node)) {
            for (const item of node)walk(item);
            return;
        }
        if (!node || typeof node !== "object") return;
        const obj = node;
        const smiles = getString(obj, [
            "smiles",
            "SMILES",
            "product_smiles",
            "productSmiles",
            "metabolite_smiles",
            "metaboliteSmiles",
            "canonical_smiles",
            "canonicalSmiles"
        ]);
        if (smiles) {
            results.push(obj);
        }
        for (const [key, child] of Object.entries(obj)){
            if (key !== "smiles" && key !== "SMILES" && typeof child === "object" && child !== null) {
                walk(child);
            }
        }
    }
    walk(value);
    return results;
}
function normalizePredictions(input, mode, response) {
    const objects = extractMetaboliteObjects(response.predictions ?? []);
    const unique = new Map();
    for (const obj of objects){
        const smiles = getString(obj, [
            "smiles",
            "SMILES",
            "product_smiles",
            "productSmiles",
            "metabolite_smiles",
            "metaboliteSmiles",
            "canonical_smiles",
            "canonicalSmiles"
        ]);
        if (!smiles || smiles === input.smiles) continue;
        const metabolite = {
            parentCompoundId: input.compoundId,
            parentCompoundName: input.compoundName,
            parentSmiles: input.smiles,
            metaboliteSmiles: smiles,
            metaboliteName: getString(obj, [
                "name",
                "product_name",
                "productName",
                "metabolite_name",
                "metaboliteName",
                "common_name"
            ]),
            transformationType: getString(obj, [
                "reaction",
                "reaction_type",
                "reactionType",
                "transformation",
                "transformation_type"
            ]),
            enzyme: getString(obj, [
                "enzyme",
                "enzyme_name",
                "enzymeName",
                "enzymes"
            ]),
            source: mode,
            raw: obj
        };
        unique.set(`${mode}:${smiles}`, metabolite);
    }
    return [
        ...unique.values()
    ];
}
function extractQueryIdFromRedirect(location) {
    if (!location) return null;
    const match = location.match(/\/queries\/([^/?#]+)(?:\/status)?/i);
    return match?.[1] ? String(match[1]) : null;
}
async function submitPrediction(input, mode) {
    const response = await fetch(`${BASE_URL}/queries.json`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
        },
        body: JSON.stringify({
            task_type: "PREDICTION",
            biotransformer_option: mode,
            number_of_steps: 1,
            query_label: `${input.compoundId}_${mode}`,
            query_input: `${input.compoundId}\t${input.smiles}`
        }),
        cache: "no-store",
        redirect: "manual"
    });
    const redirectId = extractQueryIdFromRedirect(response.headers.get("location"));
    if ((response.status === 301 || response.status === 302 || response.status === 303 || response.status === 307 || response.status === 308) && redirectId) {
        return redirectId;
    }
    const rawText = await response.text();
    let data = {};
    if (rawText) {
        try {
            data = JSON.parse(rawText);
        } catch  {
            throw new Error(`BioTransformer submit returned non-JSON (${response.status}): ${rawText.slice(0, 200)}`);
        }
    }
    if (!response.ok) {
        throw new Error(`BioTransformer submit failed (${response.status}): ${JSON.stringify(data)}`);
    }
    if (data.id === undefined || data.id === null || data.id === "") {
        throw new Error(`BioTransformer did not return a query ID: ${JSON.stringify(data)}`);
    }
    return String(data.id);
}
async function waitForPrediction(queryId, options) {
    const intervalMs = options?.intervalMs ?? 5000;
    const timeoutMs = options?.timeoutMs ?? 5 * 60 * 1000;
    const startedAt = Date.now();
    while(Date.now() - startedAt < timeoutMs){
        await sleep(intervalMs);
        const response = await fetch(`${BASE_URL}/queries/${encodeURIComponent(queryId)}.json`, {
            method: "GET",
            headers: {
                Accept: "application/json"
            },
            cache: "no-store"
        });
        if (!response.ok) {
            throw new Error(`BioTransformer polling failed (${response.status})`);
        }
        const data = await response.json();
        const status = data.status?.toLowerCase();
        if (status === "done") {
            return data;
        }
        if (status === "failed") {
            throw new Error(`BioTransformer prediction failed: ${JSON.stringify(data.prediction_errors ?? data)}`);
        }
    }
    throw new Error(`BioTransformer timeout. Query ID: ${queryId}`);
}
async function predictMetabolites(input, mode) {
    if (!input.smiles?.trim()) {
        throw new Error(`Compound ${input.compoundId} has no SMILES`);
    }
    const queryId = await submitPrediction(input, mode);
    const rawResponse = await waitForPrediction(queryId);
    const metabolites = normalizePredictions(input, mode, rawResponse);
    return {
        queryId,
        mode,
        metabolites,
        rawResponse
    };
}
async function predictAllMetabolism(input, options) {
    const modes = options?.modes ?? DEFAULT_BIO_TRANSFORMER_MODES;
    const postGapMs = options?.postGapMs ?? BIO_TRANSFORMER_POST_GAP_MS;
    const allMetabolites = [];
    const errors = [];
    for(let index = 0; index < modes.length; index++){
        const mode = modes[index];
        try {
            const result = await predictMetabolites(input, mode);
            allMetabolites.push(...result.metabolites);
        } catch (error) {
            errors.push({
                mode,
                message: error instanceof Error ? error.message : String(error)
            });
        }
        if (postGapMs > 0 && index < modes.length - 1) {
            await sleep(postGapMs);
        }
    }
    return {
        parent: input,
        metabolites: allMetabolites,
        errors,
        completedAt: new Date().toISOString()
    };
}
function joinMetaboliteField(metabolites, mode, field) {
    const filtered = mode === "ALL" ? metabolites : metabolites.filter((m)=>m.source === mode);
    const values = [];
    const seen = new Set();
    for (const metabolite of filtered){
        const value = metabolite[field];
        if (!value) continue;
        if (seen.has(value)) continue;
        seen.add(value);
        values.push(value);
    }
    return values.join("\n");
}
function countMetabolitesByMode(metabolites) {
    return {
        CYP450: metabolites.filter((m)=>m.source === "CYP450").length,
        PHASEII: metabolites.filter((m)=>m.source === "PHASEII").length,
        HGUT: metabolites.filter((m)=>m.source === "HGUT").length
    };
}
function isRetryableBioTransformerError(message) {
    return /network|timeout|timed out|fetch|aborted|econn|enotfound|502|503|504|failed to run|polling failed|submit failed/i.test(message);
}
function getPendingBioTransformerModes(metabolism, modes = DEFAULT_BIO_TRANSFORMER_MODES) {
    if (!metabolism) return [
        ...modes
    ];
    const finished = new Set(metabolism.completedModes ?? []);
    for (const metabolite of metabolism.metabolites){
        finished.add(metabolite.source);
    }
    for (const error of metabolism.errors){
        if (!isRetryableBioTransformerError(error.message)) {
            finished.add(error.mode);
        }
    }
    return modes.filter((mode)=>!finished.has(mode));
}
function mergeMetabolismResults(previous, next, ranModes) {
    const ran = new Set(ranModes);
    const keptMetabolites = (previous?.metabolites ?? []).filter((item)=>!ran.has(item.source));
    const keptErrors = (previous?.errors ?? []).filter((item)=>!ran.has(item.mode));
    const retryableFailed = new Set(next.errors.filter((item)=>isRetryableBioTransformerError(item.message)).map((item)=>item.mode));
    const newlyCompleted = ranModes.filter((mode)=>!retryableFailed.has(mode));
    const keptCompleted = (previous?.completedModes ?? []).filter((mode)=>!ran.has(mode));
    return {
        metabolites: [
            ...keptMetabolites,
            ...next.metabolites
        ],
        errors: [
            ...keptErrors,
            ...next.errors
        ],
        completedModes: [
            ...new Set([
                ...keptCompleted,
                ...newlyCompleted
            ])
        ],
        completedAt: next.completedAt
    };
}
}),"[project]/src/lib/integrations/pathway-analysis.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "canRunPathwayAnalysis",
    ()=>canRunPathwayAnalysis,
    "runPathwayAnalysisForRecord",
    ()=>runPathwayAnalysisForRecord
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/pharmacology.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$shared$2d$targets$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/shared-targets.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$enrichment$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/string-enrichment.ts [app-ssr] (ecmascript)");
;
;
;
function canRunPathwayAnalysis(record) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$shared$2d$targets$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["canRunSharedTargetAnalysis"])(record);
}
async function runPathwayAnalysisForRecord(record) {
    if (!canRunPathwayAnalysis(record)) {
        throw new Error("Need STP (herb UniProt) and Disease (B8.1) results with disease-linked proteins before Pharm (B9–B11).");
    }
    const sharedTargets = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$shared$2d$targets$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeSharedTargetsForRecord"])(record);
    if (sharedTargets.sharedCount === 0) {
        throw new Error("B9.1 intersection is empty: no UniProt shared between herb STP targets and disease-linked proteins.");
    }
    const enrichment = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$enrichment$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["enrichSharedTargetsWithString"])(sharedTargets);
    const moleculeLabel = record.tcmsp.molId || record.tcmsp.moleculeName || "compound";
    const pharmacology = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$pharmacology$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["synthesizePharmacology"])({
        shared: sharedTargets,
        enrichment,
        swissTarget: record.swissTarget,
        moleculeLabel
    });
    return {
        sharedTargets,
        enrichment,
        pharmacology,
        completedAt: new Date().toISOString()
    };
}
}),"[project]/src/lib/integrations/pharmacology.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "formatPharmacologyCompoundLine",
    ()=>formatPharmacologyCompoundLine,
    "formatPharmacologyHypothesisLine",
    ()=>formatPharmacologyHypothesisLine,
    "formatPharmacologyMetricsLine",
    ()=>formatPharmacologyMetricsLine,
    "formatPharmacologyPathwayLine",
    ()=>formatPharmacologyPathwayLine,
    "formatPharmacologyTargetLine",
    ()=>formatPharmacologyTargetLine,
    "resolvePharmacologyFromEvidence",
    ()=>resolvePharmacologyFromEvidence,
    "stripEnrichmentTermLabel",
    ()=>stripEnrichmentTermLabel,
    "summarizePharmacologyEffects",
    ()=>summarizePharmacologyEffects,
    "synthesizePharmacology",
    ()=>synthesizePharmacology
]);
const CATEGORY_LABEL = {
    KEGG: "KEGG",
    Process: "Biological Process",
    Function: "Molecular Function",
    Component: "Cellular Component",
    DISEASES: "DISEASES"
};
function compoundsForUniprots(uniprotIds, swissTarget, moleculeLabel) {
    if (!swissTarget) return moleculeLabel ? [
        moleculeLabel
    ] : [];
    const wanted = new Set(uniprotIds.map((id)=>id.toUpperCase()));
    const found = new Set();
    for (const molecule of swissTarget.molecules){
        const has = molecule.targets.some((t)=>wanted.has((t.uniprotId || "").trim().toUpperCase()));
        if (!has) continue;
        const label = molecule.label?.trim() || moleculeLabel || molecule.role;
        if (label) found.add(label);
    }
    if (found.size === 0 && moleculeLabel) found.add(moleculeLabel);
    return [
        ...found
    ];
}
function resolveTermUniprots(term, shared) {
    if (term.relatedUniprotIds.length > 0) {
        return term.relatedUniprotIds.map((id)=>id.toUpperCase());
    }
    return shared.proteins.filter((p)=>term.preferredNames.some((n)=>n.toUpperCase() === (p.preferredName || "").toUpperCase() || n.toUpperCase() === (p.herbGeneName || "").toUpperCase())).map((p)=>p.uniprotId.toUpperCase());
}
function synthesizePharmacology(params) {
    const { shared, enrichment, swissTarget, moleculeLabel } = params;
    const preferredByUniprot = new Map(shared.proteins.map((p)=>[
            p.uniprotId.toUpperCase(),
            p.preferredName || p.herbGeneName || p.uniprotId
        ]));
    const diseaseByUniprot = new Map(shared.proteins.map((p)=>[
            p.uniprotId.toUpperCase(),
            p.diseaseNames
        ]));
    const effects = [];
    for (const category of enrichment.categories){
        for (const term of category.terms){
            const exactName = (term.description || term.term).trim();
            if (!exactName) continue;
            const uniprotIds = resolveTermUniprots(term, shared);
            const label = `${term.term}: ${term.description}`;
            const preferredNames = uniprotIds.map((id)=>preferredByUniprot.get(id) || id);
            const relatedDiseases = [
                ...new Set(uniprotIds.flatMap((id)=>diseaseByUniprot.get(id) ?? []))
            ];
            if (category.category === "DISEASES" && term.description) {
                relatedDiseases.unshift(term.description);
            }
            effects.push({
                effectName: exactName,
                effectGroup: CATEGORY_LABEL[category.category] || category.category,
                relatedDiseases: [
                    ...new Set(relatedDiseases)
                ],
                pathways: category.category === "KEGG" ? [
                    label
                ] : [],
                biologicalProcesses: category.category === "Process" ? [
                    label
                ] : [],
                molecularFunctions: category.category === "Function" ? [
                    label
                ] : [],
                cellularComponents: category.category === "Component" ? [
                    label
                ] : [],
                targetUniprotIds: [
                    ...uniprotIds
                ].sort(),
                targetPreferredNames: preferredNames,
                stringPreferredNames: [
                    ...term.preferredNames
                ],
                stringInputGenes: [
                    ...term.inputGenes ?? []
                ],
                compounds: compoundsForUniprots(uniprotIds, swissTarget, moleculeLabel),
                dataSources: [
                    "STRING enrichment",
                    category.category
                ],
                termId: term.term || undefined,
                fdr: term.fdr,
                pValue: term.pValue,
                geneCount: term.numberOfGenes,
                backgroundGeneCount: term.numberOfGenesInBackground,
                evidenceLevel: undefined,
                evidenceScore: undefined,
                evidenceNotes: "",
                meanStpProbability: undefined
            });
        }
    }
    // Order by STRING FDR (API metric), then term id — no invented ranking score.
    effects.sort((a, b)=>{
        const fa = typeof a.fdr === "number" ? a.fdr : Number.POSITIVE_INFINITY;
        const fb = typeof b.fdr === "number" ? b.fdr : Number.POSITIVE_INFINITY;
        return fa - fb || (a.termId || "").localeCompare(b.termId || "");
    });
    return {
        effects,
        sharedProteinCount: shared.sharedCount,
        enrichmentTermCount: enrichment.categories.reduce((sum, c)=>sum + c.termCount, 0),
        completedAt: new Date().toISOString()
    };
}
function stripEnrichmentTermLabel(label) {
    const idx = label.indexOf(": ");
    if (idx < 0) return label.trim();
    const rest = label.slice(idx + 2).trim();
    return rest || label.trim();
}
function formatPharmacologyPathwayLine(effect, limit = 3) {
    const parts = [
        ...effect.pathways.map(stripEnrichmentTermLabel),
        ...effect.biologicalProcesses.map(stripEnrichmentTermLabel)
    ].filter(Boolean);
    if (parts.length === 0 && effect.effectName) {
        return effect.effectName;
    }
    const unique = [
        ...new Set(parts)
    ];
    if (unique.length === 0) return "—";
    return unique.slice(0, limit).join(" · ");
}
function formatPharmacologyTargetLine(effect, limit = 8) {
    const names = effect.targetPreferredNames.map((n)=>n.trim()).filter(Boolean);
    if (names.length === 0) {
        return effect.targetUniprotIds.slice(0, limit).join(" · ") || "—";
    }
    return [
        ...new Set(names)
    ].slice(0, limit).join(" · ");
}
function formatPharmacologyCompoundLine(effect, fallbackName) {
    const names = effect.compounds.map((c)=>c.trim()).filter(Boolean);
    if (names.length > 0) return [
        ...new Set(names)
    ].join(" · ");
    return fallbackName?.trim() || "—";
}
function formatPharmacologyHypothesisLine(effect) {
    return effect.effectName.trim() || "—";
}
function formatPharmacologyMetricsLine(effect) {
    const parts = [];
    if (effect.termId) parts.push(`term ${effect.termId}`);
    if (typeof effect.fdr === "number" && Number.isFinite(effect.fdr)) {
        parts.push(`FDR ${effect.fdr.toExponential(2)}`);
    }
    if (typeof effect.pValue === "number" && Number.isFinite(effect.pValue)) {
        parts.push(`p ${effect.pValue.toExponential(2)}`);
    }
    if (typeof effect.geneCount === "number") {
        const bg = typeof effect.backgroundGeneCount === "number" ? `/${effect.backgroundGeneCount}` : "";
        parts.push(`genes ${effect.geneCount}${bg}`);
    }
    return parts.length ? parts.join(" · ") : "—";
}
function summarizePharmacologyEffects(result) {
    const top = result.effects.slice(0, 5);
    if (top.length === 0) {
        return "No STRING enrichment terms returned.";
    }
    return top.map((e)=>{
        const fdr = typeof e.fdr === "number" ? ` (FDR ${e.fdr.toExponential(2)})` : "";
        return `${e.effectName}${fdr}`;
    }).join(" · ");
}
function resolvePharmacologyFromEvidence(params) {
    const termCount = params.enrichment.categories.reduce((sum, c)=>sum + c.terms.length, 0);
    if (termCount > 0) {
        return synthesizePharmacology({
            shared: params.shared,
            enrichment: params.enrichment,
            swissTarget: params.swissTarget,
            moleculeLabel: params.moleculeLabel
        });
    }
    return params.stored ?? {
        effects: [],
        sharedProteinCount: params.shared.sharedCount,
        enrichmentTermCount: 0,
        completedAt: new Date().toISOString()
    };
}
}),"[project]/src/lib/integrations/shared-targets.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "canRunSharedTargetAnalysis",
    ()=>canRunSharedTargetAnalysis,
    "collectDiseaseLinkedUniprotIds",
    ()=>collectDiseaseLinkedUniprotIds,
    "collectHerbTargetUniprotIds",
    ()=>collectHerbTargetUniprotIds,
    "computeSharedTargetsForRecord",
    ()=>computeSharedTargetsForRecord
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/string-db.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/swisstargetprediction.ts [app-ssr] (ecmascript)");
;
;
function collectHerbTargetUniprotIds(record) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromSwissTarget"])(record.swissTarget);
}
function collectDiseaseLinkedUniprotIds(record) {
    const ids = new Set();
    for (const hit of record.diseaseTargets?.targets ?? []){
        const otDiseases = hit.openTargets?.diseases?.length ?? 0;
        const ttdDiseases = hit.ttd.reduce((sum, t)=>sum + (t.diseases?.length ?? 0), 0);
        if (otDiseases > 0 || ttdDiseases > 0) {
            const id = (hit.uniprotId || "").trim();
            if (id) ids.add(id);
        }
    }
    return [
        ...ids
    ].sort((a, b)=>a.localeCompare(b));
}
function computeSharedTargetsForRecord(record) {
    const herbIds = collectHerbTargetUniprotIds(record);
    const diseaseIds = collectDiseaseLinkedUniprotIds(record);
    const diseaseSet = new Set(diseaseIds.map((id)=>id.toUpperCase()));
    const preferredByUniprot = new Map();
    for (const m of record.stringMapping?.mappings ?? []){
        preferredByUniprot.set(m.uniprotId.toUpperCase(), {
            preferredName: m.preferredName,
            stringId: m.stringId
        });
    }
    const stpMeta = new Map();
    for (const molecule of record.swissTarget?.molecules ?? []){
        for (const hit of molecule.targets){
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesStpProbability"])(hit.probability)) continue;
            const id = (hit.uniprotId || "").trim().toUpperCase();
            if (!id) continue;
            const prev = stpMeta.get(id);
            const prob = hit.probability;
            if (!prev) {
                stpMeta.set(id, {
                    proteinName: hit.proteinName || null,
                    geneName: hit.geneName || null,
                    maxProbability: prob
                });
            } else if (prob !== null && (prev.maxProbability === null || prob > prev.maxProbability)) {
                prev.maxProbability = prob;
            }
        }
    }
    const diseaseMeta = new Map();
    for (const hit of record.diseaseTargets?.targets ?? []){
        const id = (hit.uniprotId || "").trim().toUpperCase();
        if (!id) continue;
        const entry = diseaseMeta.get(id) ?? {
            names: [],
            sources: new Set()
        };
        for (const d of hit.openTargets?.diseases ?? []){
            if (d.name && !entry.names.includes(d.name)) entry.names.push(d.name);
            entry.sources.add("disease_opentargets");
        }
        for (const t of hit.ttd){
            for (const d of t.diseases ?? []){
                if (d.name && !entry.names.includes(d.name)) entry.names.push(d.name);
                entry.sources.add("disease_ttd");
            }
        }
        diseaseMeta.set(id, entry);
    }
    const proteins = [];
    for (const uniprotId of herbIds){
        const key = uniprotId.toUpperCase();
        if (!diseaseSet.has(key)) continue;
        const mapping = preferredByUniprot.get(key);
        const stp = stpMeta.get(key);
        const disease = diseaseMeta.get(key);
        const sources = [
            "herb_stp"
        ];
        if (disease?.sources.has("disease_opentargets")) {
            sources.push("disease_opentargets");
        }
        if (disease?.sources.has("disease_ttd")) {
            sources.push("disease_ttd");
        }
        proteins.push({
            uniprotId,
            preferredName: mapping?.preferredName ?? stp?.geneName ?? null,
            stringId: mapping?.stringId ?? null,
            herbProteinName: stp?.proteinName ?? null,
            herbGeneName: stp?.geneName ?? null,
            maxStpProbability: stp?.maxProbability ?? null,
            diseaseNames: (disease?.names ?? []).slice(0, 25),
            diseaseCount: disease?.names.length ?? 0,
            sources
        });
    }
    return {
        proteins,
        herbUniprotCount: herbIds.length,
        diseaseUniprotCount: diseaseIds.length,
        sharedCount: proteins.length,
        completedAt: new Date().toISOString()
    };
}
function canRunSharedTargetAnalysis(record) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectUniqueUniprotIdsFromRecord"])(record).length > 0 && collectDiseaseLinkedUniprotIds(record).length > 0;
}
}),"[project]/src/lib/integrations/string-db.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "STRING_BATCH_SIZE",
    ()=>STRING_BATCH_SIZE,
    "STRING_CALLER",
    ()=>STRING_CALLER,
    "STRING_SPECIES",
    ()=>STRING_SPECIES,
    "collectUniqueUniprotIdsFromRecord",
    ()=>collectUniqueUniprotIdsFromRecord,
    "collectUniqueUniprotIdsFromSwissTarget",
    ()=>collectUniqueUniprotIdsFromSwissTarget,
    "mapStringTargetsForRecord",
    ()=>mapStringTargetsForRecord,
    "mapUniprotIdsViaString",
    ()=>mapUniprotIdsViaString
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/swisstargetprediction.ts [app-ssr] (ecmascript)");
;
const STRING_API = "https://string-db.org/api/json/get_string_ids";
const STRING_SPECIES = 9606; // Homo sapiens
const STRING_CALLER = "herbal-data-crawler";
const STRING_BATCH_SIZE = 100;
function collectUniqueUniprotIdsFromSwissTarget(swissTarget) {
    if (!swissTarget?.molecules?.length) return [];
    const ids = new Set();
    for (const molecule of swissTarget.molecules){
        for (const hit of molecule.targets){
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$swisstargetprediction$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["passesStpProbability"])(hit.probability)) continue;
            const id = (hit.uniprotId || "").trim();
            if (id) ids.add(id);
        }
    }
    return [
        ...ids
    ].sort((a, b)=>a.localeCompare(b));
}
function collectUniqueUniprotIdsFromRecord(record) {
    return collectUniqueUniprotIdsFromSwissTarget(record.swissTarget);
}
async function mapStringBatch(identifiers) {
    const body = new URLSearchParams();
    body.set("identifiers", identifiers.join("\r"));
    body.set("species", String(STRING_SPECIES));
    body.set("echo_query", "1");
    body.set("limit", "1");
    body.set("caller_identity", STRING_CALLER);
    const response = await fetch(STRING_API, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json"
        },
        body
    });
    if (!response.ok) {
        throw new Error(`STRING API HTTP ${response.status}`);
    }
    const data = await response.json();
    return Array.isArray(data) ? data : [];
}
function truncateAnnotation(text) {
    if (!text) return null;
    const cleaned = text.replace(/\s+/g, " ").trim();
    if (cleaned.length <= 400) return cleaned;
    return `${cleaned.slice(0, 397)}...`;
}
async function mapUniprotIdsViaString(uniprotIds) {
    const ids = [
        ...new Set(uniprotIds.map((id)=>id.trim()).filter((id)=>Boolean(id)))
    ];
    if (ids.length === 0) return [];
    const byIndex = new Map();
    const byQuery = new Map();
    for(let offset = 0; offset < ids.length; offset += STRING_BATCH_SIZE){
        const batch = ids.slice(offset, offset + STRING_BATCH_SIZE);
        const rows = await mapStringBatch(batch);
        for (const row of rows){
            if (typeof row.queryIndex === "number") {
                byIndex.set(offset + row.queryIndex, row);
            }
            if (row.queryItem) {
                byQuery.set(String(row.queryItem).trim().toUpperCase(), row);
            }
        }
    }
    const results = [];
    for(let i = 0; i < ids.length; i++){
        const uniprotId = ids[i];
        let row = byIndex.get(i) || byQuery.get(uniprotId.toUpperCase()) || null;
        if (!row) {
            try {
                const alone = await mapStringBatch([
                    uniprotId
                ]);
                row = alone[0] ?? null;
            } catch (error) {
                results.push({
                    uniprotId,
                    queryItem: uniprotId,
                    stringId: null,
                    preferredName: null,
                    annotation: null,
                    ncbiTaxonId: null,
                    taxonName: null,
                    error: error instanceof Error ? error.message : String(error)
                });
                continue;
            }
        }
        if (!row) {
            results.push({
                uniprotId,
                queryItem: uniprotId,
                stringId: null,
                preferredName: null,
                annotation: null,
                ncbiTaxonId: null,
                taxonName: null,
                error: "Not found in STRING"
            });
            continue;
        }
        results.push({
            uniprotId,
            queryItem: row.queryItem || uniprotId,
            stringId: row.stringId ?? null,
            preferredName: row.preferredName ?? null,
            annotation: truncateAnnotation(row.annotation),
            ncbiTaxonId: typeof row.ncbiTaxonId === "number" ? row.ncbiTaxonId : null,
            taxonName: row.taxonName ?? null
        });
    }
    return results;
}
async function mapStringTargetsForRecord(record) {
    const uniprotIds = collectUniqueUniprotIdsFromRecord(record);
    if (uniprotIds.length === 0) {
        throw new Error("No UniProt IDs found. Run SwissTargetPrediction (STP) first.");
    }
    const mappings = await mapUniprotIdsViaString(uniprotIds);
    return {
        species: STRING_SPECIES,
        mappings,
        completedAt: new Date().toISOString()
    };
}
}),"[project]/src/lib/integrations/string-enrichment.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ENRICHMENT_CATEGORY_LABELS",
    ()=>ENRICHMENT_CATEGORY_LABELS,
    "STRING_ENRICHMENT_CATEGORIES",
    ()=>STRING_ENRICHMENT_CATEGORIES,
    "enrichSharedTargetsWithString",
    ()=>enrichSharedTargetsWithString
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/string-db.ts [app-ssr] (ecmascript)");
;
const STRING_ENRICHMENT_URL = "https://string-db.org/api/json/enrichment";
const STRING_ENRICHMENT_CATEGORIES = [
    "KEGG",
    "DISEASES",
    "Process",
    "Function",
    "Component"
];
const ENRICHMENT_CATEGORY_LABELS = {
    KEGG: "B10.1 KEGG Pathway",
    DISEASES: "B10.2 Disease-gene associations (DISEASES)",
    Process: "B10.3 Biological Process (GO)",
    Function: "B10.4 Molecular Function (GO)",
    Component: "B10.5 Cellular Component (GO)"
};
const sleep = (ms)=>new Promise((r)=>setTimeout(r, ms));
async function fetchWithRetry(url, init, attempts = 3) {
    let lastError;
    for(let i = 0; i < attempts; i++){
        try {
            const response = await fetch(url, init);
            if (response.status === 429 || response.status >= 500) {
                await sleep(500 * (i + 1));
                lastError = new Error(`STRING enrichment HTTP ${response.status}`);
                continue;
            }
            return response;
        } catch (error) {
            lastError = error;
            await sleep(500 * (i + 1));
        }
    }
    throw lastError instanceof Error ? lastError : new Error("STRING enrichment request failed");
}
function isTrackedCategory(category) {
    return STRING_ENRICHMENT_CATEGORIES.includes(category || "");
}
function resolveRelatedUniprots(preferredNames, inputGenes, preferredToUniprot, uniprotSet) {
    const related = new Set();
    for (const name of [
        ...preferredNames,
        ...inputGenes
    ]){
        const key = name.trim().toUpperCase();
        if (!key) continue;
        const fromMap = preferredToUniprot.get(key);
        if (fromMap) related.add(fromMap);
        if (uniprotSet.has(key)) related.add(key);
    }
    return [
        ...related
    ].sort();
}
async function enrichSharedTargetsWithString(shared) {
    const inputUniprotIds = shared.proteins.map((p)=>p.uniprotId);
    if (inputUniprotIds.length === 0) {
        throw new Error("No shared UniProt IDs (B9.1). Run STP + Disease first, then Pharm.");
    }
    // Prefer existing preferredName / stringId; remap missing via STRING.
    const preferredToUniprot = new Map();
    const uniprotSet = new Set(inputUniprotIds.map((id)=>id.toUpperCase()));
    const identifiers = [];
    const unmappedUniprotIds = [];
    const needRemap = [];
    for (const protein of shared.proteins){
        if (protein.preferredName) {
            identifiers.push(protein.preferredName);
            preferredToUniprot.set(protein.preferredName.toUpperCase(), protein.uniprotId);
        } else if (protein.stringId) {
            identifiers.push(protein.stringId);
        } else {
            needRemap.push(protein.uniprotId);
        }
    }
    if (needRemap.length > 0) {
        const mapped = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["mapUniprotIdsViaString"])(needRemap);
        for (const row of mapped){
            if (row.preferredName && !row.error) {
                identifiers.push(row.preferredName);
                preferredToUniprot.set(row.preferredName.toUpperCase(), row.uniprotId);
            } else if (row.stringId && !row.error) {
                identifiers.push(row.stringId);
            } else {
                unmappedUniprotIds.push(row.uniprotId);
            }
        }
    }
    const uniqueIdentifiers = [
        ...new Set(identifiers.filter(Boolean))
    ];
    if (uniqueIdentifiers.length === 0) {
        throw new Error("None of the shared UniProt IDs could be mapped to STRING identifiers.");
    }
    const body = new URLSearchParams();
    body.set("identifiers", uniqueIdentifiers.join("\r"));
    body.set("species", String(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STRING_SPECIES"]));
    body.set("caller_identity", __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STRING_CALLER"]);
    const response = await fetchWithRetry(STRING_ENRICHMENT_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json"
        },
        body
    });
    if (!response.ok) {
        throw new Error(`STRING enrichment HTTP ${response.status}`);
    }
    const rows = await response.json();
    if (!Array.isArray(rows)) {
        throw new Error("Unexpected STRING enrichment response.");
    }
    const byCategory = new Map();
    for (const cat of STRING_ENRICHMENT_CATEGORIES){
        byCategory.set(cat, []);
    }
    for (const row of rows){
        if (!isTrackedCategory(row.category)) continue;
        const preferredNames = Array.isArray(row.preferredNames) ? row.preferredNames.map(String) : [];
        const inputGenes = Array.isArray(row.inputGenes) ? row.inputGenes.map(String) : [];
        byCategory.get(row.category).push({
            category: row.category,
            term: String(row.term || ""),
            description: String(row.description || ""),
            numberOfGenes: typeof row.number_of_genes === "number" ? row.number_of_genes : 0,
            numberOfGenesInBackground: typeof row.number_of_genes_in_background === "number" ? row.number_of_genes_in_background : 0,
            pValue: typeof row.p_value === "number" ? row.p_value : 1,
            fdr: typeof row.fdr === "number" ? row.fdr : 1,
            inputGenes,
            preferredNames,
            relatedUniprotIds: resolveRelatedUniprots(preferredNames, inputGenes, preferredToUniprot, uniprotSet)
        });
    }
    for (const terms of byCategory.values()){
        terms.sort((a, b)=>a.fdr - b.fdr || a.pValue - b.pValue);
    }
    const categories = STRING_ENRICHMENT_CATEGORIES.map((category)=>{
        const terms = byCategory.get(category) ?? [];
        return {
            category,
            label: ENRICHMENT_CATEGORY_LABELS[category],
            terms,
            termCount: terms.length
        };
    });
    return {
        species: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$string$2d$db$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["STRING_SPECIES"],
        inputUniprotIds,
        mappedCount: uniqueIdentifiers.length,
        unmappedUniprotIds,
        identifiersUsed: uniqueIdentifiers,
        categories,
        completedAt: new Date().toISOString(),
        source: "STRING enrichment API"
    };
}
}),"[project]/src/lib/integrations/swisstargetprediction.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "STP_MIN_PROBABILITY",
    ()=>STP_MIN_PROBABILITY,
    "STP_ORGANISM",
    ()=>STP_ORGANISM,
    "STP_PREDICT_GAP_MS",
    ()=>STP_PREDICT_GAP_MS,
    "collectSwissTargetMoleculesFromRecord",
    ()=>collectSwissTargetMoleculesFromRecord,
    "filterSwissTargetHits",
    ()=>filterSwissTargetHits,
    "parseSwissTargetResultHtml",
    ()=>parseSwissTargetResultHtml,
    "passesStpProbability",
    ()=>passesStpProbability,
    "predictSwissTargetsForRecord",
    ()=>predictSwissTargetsForRecord,
    "predictSwissTargetsForSmiles",
    ()=>predictSwissTargetsForSmiles
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/integrations/admetlab.ts [app-ssr] (ecmascript)");
;
const BASE_URL = "https://www.swisstargetprediction.ch";
/** STP rejects bare Node/undici clients; send a normal browser UA. */ const BROWSER_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
const STP_ORGANISM = "Homo_sapiens";
const STP_PREDICT_GAP_MS = 2_000;
const STP_MIN_PROBABILITY = 0.75;
function passesStpProbability(probability, min = STP_MIN_PROBABILITY) {
    return Number.isFinite(probability) && probability >= min;
}
function filterSwissTargetHits(hits, min = STP_MIN_PROBABILITY) {
    return hits.filter((hit)=>passesStpProbability(hit.probability, min));
}
const sleep = (ms)=>new Promise((resolve)=>setTimeout(resolve, ms));
function stripTags(html) {
    return html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
}
function normalizeProbability(raw) {
    if (!Number.isFinite(raw)) return null;
    // STP sometimes encodes 0–1, sometimes 0–100 (bar width %).
    if (raw > 1 && raw <= 100) return raw / 100;
    if (raw < 0) return null;
    return raw;
}
function extractProbability(cellHtml) {
    const hidden = cellHtml.match(/<span[^>]*font-size\s*:\s*1px[^>]*>([\s\S]*?)<\/span>/i);
    if (hidden) {
        const n = normalizeProbability(Number(stripTags(hidden[1])));
        if (n !== null) return n;
    }
    const widthMatch = cellHtml.match(/(?:width|aria-valuenow)\s*[:=]\s*["']?(\d+(?:\.\d+)?)\s*%?/i);
    if (widthMatch) {
        const n = normalizeProbability(Number(widthMatch[1]));
        if (n !== null) return n;
    }
    const text = stripTags(cellHtml);
    const decimal = text.match(/\b0?\.\d+\b/);
    if (decimal) {
        const n = normalizeProbability(Number(decimal[0]));
        if (n !== null) return n;
    }
    const percent = text.match(/(\d+(?:\.\d+)?)\s*%/);
    if (percent) {
        const n = normalizeProbability(Number(percent[1]));
        if (n !== null) return n;
    }
    return normalizeProbability(Number(text));
}
function extractLinkText(cellHtml) {
    const link = cellHtml.match(/<a[^>]*>([\s\S]*?)<\/a>/i);
    if (link) return stripTags(link[1]);
    return stripTags(cellHtml);
}
function parseSwissTargetResultHtml(html) {
    const tableMatch = html.match(/<table[^>]*id=["']resultTable["'][\s\S]*?<\/table>/i);
    if (!tableMatch) {
        throw new Error("SwissTargetPrediction result table not found.");
    }
    const rows = [
        ...tableMatch[0].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)
    ];
    const hits = [];
    for (const rowMatch of rows.slice(1)){
        const cells = [
            ...rowMatch[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)
        ].map((m)=>m[1]);
        if (cells.length < 6) continue;
        const probability = extractProbability(cells[5]);
        if (probability === null) continue;
        if (!passesStpProbability(probability)) continue;
        const proteinName = stripTags(cells[0]);
        const geneName = extractLinkText(cells[1]);
        const uniprotId = extractLinkText(cells[2]);
        const chemblId = extractLinkText(cells[3]) || null;
        const targetClass = stripTags(cells[4]) || null;
        const knownActives = stripTags(cells[6] ?? "") || null;
        if (!proteinName && !uniprotId) continue;
        hits.push({
            proteinName,
            geneName,
            uniprotId,
            chemblId,
            targetClass,
            probability,
            knownActives,
            predictionSource: "SwissTargetPrediction",
            evidenceType: knownActives ? `Known actives ${knownActives}` : targetClass
        });
    }
    return hits;
}
function extractJobId(html) {
    const patterns = [
        /location\.replace\(\s*["'][^"']*result\.php\?job=(\d+)/i,
        /result\.php\?job=(\d+)/i,
        /[?&]job=(\d+)/i
    ];
    for (const pattern of patterns){
        const match = html.match(pattern);
        if (match?.[1]) return match[1];
    }
    return null;
}
function stpHeaders(extra) {
    return {
        "User-Agent": BROWSER_UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        ...extra
    };
}
async function predictSwissTargetsForSmiles(smiles, options) {
    const trimmed = smiles.trim();
    if (!trimmed) {
        throw new Error("Missing SMILES for SwissTargetPrediction.");
    }
    const organism = options?.organism ?? STP_ORGANISM;
    // Predict page streams until the job finishes (often 30–90s).
    const timeoutMs = options?.timeoutMs ?? 180_000;
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(), timeoutMs);
    try {
        // Warm up like a browser; STP sometimes rejects cold POSTs.
        await fetch(`${BASE_URL}/`, {
            method: "GET",
            headers: stpHeaders(),
            cache: "no-store",
            signal: controller.signal
        });
        const body = new URLSearchParams({
            organism,
            smiles: trimmed,
            ioi: "2"
        });
        const predictResponse = await fetch(`${BASE_URL}/predict.php`, {
            method: "POST",
            headers: stpHeaders({
                "Content-Type": "application/x-www-form-urlencoded",
                Origin: BASE_URL,
                Referer: `${BASE_URL}/`
            }),
            body,
            cache: "no-store",
            redirect: "follow",
            signal: controller.signal
        });
        const predictHtml = await predictResponse.text();
        if (!predictResponse.ok) {
            throw new Error(`SwissTargetPrediction predict HTTP ${predictResponse.status}`);
        }
        if (/will not submitted/i.test(predictHtml)) {
            throw new Error("SwissTargetPrediction rejected the submission (blocked client or rate limit). Retry in a minute.");
        }
        if (/error_page\.php\?error=/i.test(predictHtml)) {
            const err = predictHtml.match(/error_page\.php\?error=(\d+)/i)?.[1];
            throw new Error(`SwissTargetPrediction rejected the molecule (error=${err ?? "unknown"}).`);
        }
        const jobId = extractJobId(predictHtml);
        if (!jobId) {
            throw new Error("SwissTargetPrediction did not return a job id (still running or invalid response).");
        }
        const resultResponse = await fetch(`${BASE_URL}/result.php?job=${encodeURIComponent(jobId)}&organism=${encodeURIComponent(organism)}`, {
            method: "GET",
            headers: stpHeaders({
                Referer: `${BASE_URL}/predict.php`
            }),
            cache: "no-store",
            signal: controller.signal
        });
        const resultHtml = await resultResponse.text();
        if (!resultResponse.ok) {
            throw new Error(`SwissTargetPrediction result HTTP ${resultResponse.status}`);
        }
        const targets = parseSwissTargetResultHtml(resultHtml);
        return {
            smiles: trimmed,
            jobId,
            targets
        };
    } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            throw new Error("SwissTargetPrediction timed out.");
        }
        throw error;
    } finally{
        clearTimeout(timer);
    }
}
async function predictSwissTargetsForRecord(record) {
    const parentCompoundId = record.tcmsp.molId || record.tcmsp.moleculeId || (record.pubchem.cid ? `CID${record.pubchem.cid}` : "unknown");
    const molecules = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectAdmetMoleculesFromRecord"])(record);
    const existingByKey = new Map((record.swissTarget?.molecules ?? []).map((molecule)=>[
            `${molecule.role}:${molecule.smiles}`,
            molecule
        ]));
    const results = [];
    const completedAt = new Date().toISOString();
    let ran = 0;
    for (const molecule of molecules){
        const key = `${molecule.role}:${molecule.smiles}`;
        const existing = existingByKey.get(key);
        if (existing && !existing.error) {
            // Re-apply probability floor so older cached STP rows shrink without re-scrape.
            results.push({
                ...existing,
                targets: filterSwissTargetHits(existing.targets)
            });
            continue;
        }
        if (ran > 0) {
            await sleep(STP_PREDICT_GAP_MS);
        }
        try {
            const predicted = await predictSwissTargetsForSmiles(molecule.smiles);
            results.push({
                role: molecule.role,
                smiles: predicted.smiles,
                label: molecule.label,
                source: molecule.source,
                parentCompoundId: String(parentCompoundId),
                metaboliteId: molecule.role === "metabolite" ? molecule.label || predicted.smiles : null,
                jobId: predicted.jobId,
                targets: filterSwissTargetHits(predicted.targets),
                completedAt
            });
        } catch (error) {
            results.push({
                role: molecule.role,
                smiles: molecule.smiles,
                label: molecule.label,
                source: molecule.source,
                parentCompoundId: String(parentCompoundId),
                metaboliteId: molecule.role === "metabolite" ? molecule.label || molecule.smiles : null,
                targets: [],
                error: error instanceof Error ? error.message : String(error),
                completedAt
            });
        }
        ran += 1;
    }
    return {
        organism: STP_ORGANISM,
        molecules: results,
        completedAt
    };
}
function collectSwissTargetMoleculesFromRecord(record) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$integrations$2f$admetlab$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collectAdmetMoleculesFromRecord"])(record);
}
})];})()

//# sourceMappingURL=_0_3hi7lzueq1o._.js.map