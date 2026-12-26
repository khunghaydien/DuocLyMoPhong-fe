"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FILTER_DL_MIN,
  FILTER_OB_MIN,
  describeFilter,
  passesFilter,
} from "@/src/lib/integrations/adme";
import {
  ADMET_SELECTED_FIELDS,
  collectAdmetMoleculesFromRecord,
  formatAdmetDecision,
  formatAdmetValue,
} from "@/src/lib/integrations/admetlab";
import { getPendingBioTransformerModes } from "@/src/lib/integrations/biotransformer";
import { canRunPathwayAnalysis } from "@/src/lib/integrations/pathway-analysis";
import {
  formatPharmacologyCompoundLine,
  formatPharmacologyHypothesisLine,
  formatPharmacologyMetricsLine,
  formatPharmacologyPathwayLine,
  formatPharmacologyTargetLine,
  resolvePharmacologyFromEvidence,
  summarizePharmacologyEffects,
} from "@/src/lib/integrations/pharmacology";
import { collectUniqueUniprotIdsFromRecord } from "@/src/lib/integrations/string-db";
import {
  collectSwissTargetMoleculesFromRecord,
  STP_MIN_PROBABILITY,
  STP_ORGANISM,
} from "@/src/lib/integrations/swisstargetprediction";
import type { EnrichedHerbIngredient } from "@/src/lib/integrations/pubchem";
import type {
  TcmspConnectionTestResult,
  TcmspHerb,
} from "@/src/lib/integrations/tcmsp-new";
import type { SanitizedSessionView } from "@/src/lib/server/session-cookie";

interface CrawlStats {
  totalIngredients: number;
  pubchemMatched: number;
  ambiguousMatches: number;
  notFound: number;
  withSmiles: number;
}

interface CrawlResponse {
  baseUrl: string;
  herb: TcmspHerb;
  candidateHerbs: TcmspHerb[];
  herbPageUrl: string | null;
  records: EnrichedHerbIngredient[];
  stats: CrawlStats;
}

function formatMetric(value: number | null, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return Number.isInteger(value) ? String(value) : value.toFixed(digits);
}

/** Full enrichment pipeline finished for one compound. */
function isPipelineComplete(row: EnrichedHerbIngredient): boolean {
  if (getPendingBioTransformerModes(row.metabolism).length > 0) return false;
  if (!row.admet || !row.swissTarget) return false;
  // STP finished but no qualifying UniProt → STRING/Disease/Pharm not applicable.
  if (collectUniqueUniprotIdsFromRecord(row).length === 0) return true;
  return Boolean(
    row.stringMapping && row.diseaseTargets && row.pathwayAnalysis
  );
}

/** Default TCMSP Bearer JWT for local use (expires; paste a fresh token when needed). */
const DEFAULT_TCMSP_ACCESS_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJ0Y21zcC11bXMiLCJzdWIiOiI1YTFkYjMyNC0yMzVhLTQwM2UtODNlMC0yYjQ4MjQ0ZDgyMTEiLCJ1aWQiOiI2Yjk3MzhhNy0zYWRhLTRlNzAtOTI2MS0xNTNmODAyY2RiZmMiLCJqdGkiOiJhYWQyODdlZWYzZDEyZjBlOGVkZjMwZWE1YzAwODQ1NCIsImlhdCI6MTc5NzA2MzgxMywiZXhwIjoxNzk3NjY4NjEzLCJyb2xlcyI6WyJ0Y21zcC11c2VyIl0sImNsaWVudF90eXBlIjoid2ViLWZyb250ZW5kIn0.2AvXyHy5nKeCFFkK6HItfTSydYRuOR9nWbiDDa0ZVxI";

export default function TcmspCrawlerApp() {
  const [baseUrl, setBaseUrl] = useState("https://next.tcmsp-e.com");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [accessToken, setAccessToken] = useState(DEFAULT_TCMSP_ACCESS_TOKEN);

  const [session, setSession] = useState<SanitizedSessionView>({
    hasSession: false,
    authenticated: false,
    baseUrl: "https://next.tcmsp-e.com",
    authMode: "none",
    user: null,
    authenticatedAt: null,
  });
  const [testResult, setTestResult] =
    useState<TcmspConnectionTestResult | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [herbQuery, setHerbQuery] = useState("");
  const [herbIdInput, setHerbIdInput] = useState("");
  const [enrichMoleculeDetails, setEnrichMoleculeDetails] = useState(true);
  const [includePubChem, setIncludePubChem] = useState(true);
  const [crawlLoading, setCrawlLoading] = useState(false);
  const [crawlStep, setCrawlStep] = useState<string | null>(null);
  const [crawlError, setCrawlError] = useState<string | null>(null);
  const [crawlResult, setCrawlResult] = useState<CrawlResponse | null>(null);
  const [candidateHerbs, setCandidateHerbs] = useState<TcmspHerb[]>([]);

  const [tableFilter, setTableFilter] = useState("");
  const [admeFilterOnly, setAdmeFilterOnly] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<EnrichedHerbIngredient | null>(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [metabolismLoading, setMetabolismLoading] = useState(false);
  const [metabolismStep, setMetabolismStep] = useState<string | null>(null);
  const [admetLoading, setAdmetLoading] = useState(false);
  const [admetStep, setAdmetStep] = useState<string | null>(null);
  const [stpLoading, setStpLoading] = useState(false);
  const [stpStep, setStpStep] = useState<string | null>(null);
  const [stringLoading, setStringLoading] = useState(false);
  const [stringStep, setStringStep] = useState<string | null>(null);
  const [diseaseLoading, setDiseaseLoading] = useState(false);
  const [diseaseStep, setDiseaseStep] = useState<string | null>(null);
  const [pharmLoading, setPharmLoading] = useState(false);
  const [pharmStep, setPharmStep] = useState<string | null>(null);
  const [pipelineLoading, setPipelineLoading] = useState(false);
  const [pipelineStep, setPipelineStep] = useState<string | null>(null);
  const pipelineAbortRef = useRef(false);
  const [infoToast, setInfoToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/tcmsp/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { session?: SanitizedSessionView }) => {
        if (!active || !data.session) return;
        setSession(data.session);
        if (data.session.baseUrl) {
          setBaseUrl(data.session.baseUrl);
        }
      })
      .catch(() => {
        // Ignore initial session check failure
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const message =
      pipelineStep ||
      pharmStep ||
      diseaseStep ||
      stringStep ||
      stpStep ||
      admetStep ||
      metabolismStep ||
      crawlStep;
    if (!message) return;
    setInfoToast(message);
    const timer = window.setTimeout(() => setInfoToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [
    crawlStep,
    metabolismStep,
    admetStep,
    stpStep,
    stringStep,
    diseaseStep,
    pharmStep,
    pipelineStep,
  ]);

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const response = await fetch("/api/tcmsp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl,
          username: username.trim() || undefined,
          password: password || undefined,
          accessToken: accessToken.trim() || undefined,
        }),
      });

      const data = (await response.json()) as {
        session?: SanitizedSessionView;
        testResult?: TcmspConnectionTestResult;
        error?: string;
      };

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
    } catch {
      setAuthError("Network error while connecting to server.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleTestConnection() {
    setTestLoading(true);
    setAuthError(null);
    try {
      const response = await fetch("/api/tcmsp/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl,
          username: username.trim() || undefined,
          password: password || undefined,
          accessToken: accessToken.trim() || undefined,
          useStoredSession: true,
        }),
      });
      const data = (await response.json()) as {
        testResult?: TcmspConnectionTestResult;
        error?: string;
      };

      if (!response.ok) {
        setAuthError(data.error || "Connection test failed.");
        return;
      }
      if (data.testResult) {
        setTestResult(data.testResult);
      }
    } catch {
      setAuthError("Failed to run connection test.");
    } finally {
      setTestLoading(false);
    }
  }

  async function handleDisconnect() {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/tcmsp/session", { method: "DELETE" });
      const data = (await res.json()) as { session?: SanitizedSessionView };
      if (data.session) {
        setSession(data.session);
      }
      setTestResult(null);
    } catch {
      setAuthError("Failed to disconnect session.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function runCrawl(options?: {
    overrideHerbId?: string;
    overrideHerbName?: string;
    searchMode?: "english" | "chinese";
  }) {
    const searchMode = options?.searchMode ?? "english";
    const trimmed = (options?.overrideHerbName ?? herbQuery).trim();
    const resolvedHerbId = (options?.overrideHerbId ?? herbIdInput).trim();
    if (!trimmed && !resolvedHerbId) {
      setCrawlError(
        "Please enter a herb English or Chinese name (e.g. A. Dahurica..., 白芷) or a Herb ID."
      );
      return;
    }

    setCrawlLoading(true);
    setCrawlError(null);
    if (!options?.overrideHerbId && !options?.overrideHerbName) {
      setCandidateHerbs([]);
    }

    setCrawlStep(
      searchMode === "chinese"
        ? includePubChem
          ? "Chinese search: herb_list → herbEnName → molecules + PubChem..."
          : "Chinese search: herb_list → herbEnName → molecules..."
        : includePubChem
          ? "English search: herbEnName → molecules + PubChem..."
          : "English search: herbEnName → molecules..."
    );

    try {
      const response = await fetch("/api/tcmsp/crawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          herbName: trimmed,
          herbId: resolvedHerbId || undefined,
          baseUrl,
          includePubChem,
          enrichMoleculeDetails,
          searchMode,
        }),
      });

      const data = (await response.json()) as CrawlResponse & {
        error?: string;
        code?: string;
        candidateHerbs?: TcmspHerb[];
      };

      if (!response.ok) {
        if (
          response.status === 409 &&
          data.code === "HERB_SELECTION_REQUIRED" &&
          data.candidateHerbs
        ) {
          setCandidateHerbs(data.candidateHerbs);
          setCrawlResult(null);
        }
        setCrawlError(
          data.error || `Crawl failed with status ${response.status}.`
        );
        return;
      }

      setCrawlResult(data);
      setCandidateHerbs([]);
      setSelectedRecord(null);
      if (data.herb?.herbEnName && searchMode === "chinese") {
        setHerbQuery(data.herb.herbEnName);
      }
    } catch {
      setCrawlError("Network error while executing herb crawl pipeline.");
    } finally {
      setCrawlLoading(false);
      setCrawlStep(null);
    }
  }

  const filteredRecords = useMemo(() => {
    if (!crawlResult) return [];
    const q = tableFilter.trim().toLowerCase();

    return crawlResult.records.filter(({ tcmsp, pubchem }) => {
      if (admeFilterOnly && !passesFilter(tcmsp.ob, tcmsp.dl)) {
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
        pubchem.inchikey,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [crawlResult, tableFilter, admeFilterOnly]);

  const admePassedRecords = useMemo(() => {
    if (!crawlResult) return [];
    return crawlResult.records.filter((row) =>
      passesFilter(row.tcmsp.ob, row.tcmsp.dl)
    );
  }, [crawlResult]);

  const bioTransformerCandidates = useMemo(() => {
    return admePassedRecords.filter((row) =>
      Boolean(
        row.pubchem.smiles ||
          row.tcmsp.smiles ||
          row.pubchem.connectivitySmiles
      )
    );
  }, [admePassedRecords]);

  const bioTransformerPending = useMemo(() => {
    return bioTransformerCandidates.filter(
      (row) => getPendingBioTransformerModes(row.metabolism).length > 0
    );
  }, [bioTransformerCandidates]);

  const admetCandidates = useMemo(() => {
    return filteredRecords.filter(
      (row) => collectAdmetMoleculesFromRecord(row).length > 0
    );
  }, [filteredRecords]);

  const admetPending = useMemo(() => {
    return admetCandidates.filter((row) => !row.admet);
  }, [admetCandidates]);

  const stpCandidates = useMemo(() => {
    return filteredRecords.filter(
      (row) => collectSwissTargetMoleculesFromRecord(row).length > 0
    );
  }, [filteredRecords]);

  const stpPending = useMemo(() => {
    return stpCandidates.filter((row) => !row.swissTarget);
  }, [stpCandidates]);

  const stringCandidates = useMemo(() => {
    return filteredRecords.filter(
      (row) => collectUniqueUniprotIdsFromRecord(row).length > 0
    );
  }, [filteredRecords]);

  const stringPending = useMemo(() => {
    return stringCandidates.filter((row) => !row.stringMapping);
  }, [stringCandidates]);

  const diseaseCandidates = useMemo(() => {
    return filteredRecords.filter(
      (row) => collectUniqueUniprotIdsFromRecord(row).length > 0
    );
  }, [filteredRecords]);

  const diseasePending = useMemo(() => {
    return diseaseCandidates.filter((row) => !row.diseaseTargets);
  }, [diseaseCandidates]);

  const pharmCandidates = useMemo(() => {
    return filteredRecords.filter((row) => canRunPathwayAnalysis(row));
  }, [filteredRecords]);

  const pharmPending = useMemo(() => {
    return pharmCandidates.filter((row) => !row.pathwayAnalysis);
  }, [pharmCandidates]);

  const pipelineCandidates = useMemo(() => {
    return bioTransformerCandidates;
  }, [bioTransformerCandidates]);

  const pipelinePending = useMemo(() => {
    return pipelineCandidates.filter((row) => !isPipelineComplete(row));
  }, [pipelineCandidates]);

  const anyEnrichmentLoading =
    metabolismLoading ||
    admetLoading ||
    stpLoading ||
    stringLoading ||
    diseaseLoading ||
    pharmLoading ||
    pipelineLoading ||
    crawlLoading;

  const recordKey = (row: EnrichedHerbIngredient) =>
    `${row.tcmsp.moleculeId}:${row.tcmsp.molId ?? ""}`;

  function bioTransformerActionLabel(row: EnrichedHerbIngredient): string {
    const pending = getPendingBioTransformerModes(row.metabolism);
    if (!row.metabolism) return "BioTransformer";
    if (pending.length > 0) return "Continue";
    return "Done";
  }

  function updatedRecordLookup(row: EnrichedHerbIngredient): EnrichedHerbIngredient {
    if (!crawlResult) return row;
    const key = recordKey(row);
    return crawlResult.records.find((item) => recordKey(item) === key) ?? row;
  }

  /** Merge enrichment fields so parallel streams (ADMET ∥ STP) do not clobber each other. */
  function mergeEnrichmentFields(
    current: EnrichedHerbIngredient,
    incoming: EnrichedHerbIngredient
  ): EnrichedHerbIngredient {
    return {
      ...current,
      tcmsp: incoming.tcmsp ?? current.tcmsp,
      pubchem: incoming.pubchem ?? current.pubchem,
      metabolism: incoming.metabolism ?? current.metabolism,
      admet: incoming.admet ?? current.admet,
      swissTarget: incoming.swissTarget ?? current.swissTarget,
      stringMapping: incoming.stringMapping ?? current.stringMapping,
      diseaseTargets: incoming.diseaseTargets ?? current.diseaseTargets,
      pathwayAnalysis: incoming.pathwayAnalysis ?? current.pathwayAnalysis,
    };
  }

  function applyRecordUpdates(
    updatedByKey: Map<string, EnrichedHerbIngredient>
  ) {
    setCrawlResult((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        records: prev.records.map((row) => {
          const next = updatedByKey.get(recordKey(row));
          return next ? mergeEnrichmentFields(row, next) : row;
        }),
      };
    });
    setSelectedRecord((prev) => {
      if (!prev) return prev;
      const next = updatedByKey.get(recordKey(prev));
      return next ? mergeEnrichmentFields(prev, next) : prev;
    });
  }

  const applyMetabolismUpdates = applyRecordUpdates;

  async function runBioTransformerRecords(
    targets: EnrichedHerbIngredient[],
    options?: { skipConfirm?: boolean; single?: boolean }
  ) {
    if (!crawlResult || targets.length === 0) return;

    const queued = targets
      .map((row) => {
        const latest = updatedRecordLookup(row);
        const modes = getPendingBioTransformerModes(latest.metabolism);
        return { row: latest, modes };
      })
      .filter((item) => item.modes.length > 0);

    if (queued.length === 0) {
      setCrawlError(
        "Nothing left to run — finished compounds are kept, only unfinished modes continue."
      );
      return;
    }

    if (!options?.skipConfirm) {
      const confirmed = window.confirm(
        options?.single
          ? `Continue BioTransformer on 1 compound after FILTER (${describeFilter()})?\n\n` +
              `Pending modes: ${queued[0].modes.join(" → ")}`
          : `Resume BioTransformer after FILTER (${describeFilter()})\n` +
              `Finished kept · continuing ${queued.length} compound(s)\n\n` +
              "Only unfinished / failed modes are run."
      );
      if (!confirmed) return;
    }

    setMetabolismLoading(true);
    setCrawlError(null);

    const updatedByKey = new Map<string, EnrichedHerbIngredient>();

    try {
      setMetabolismStep(
        options?.single
          ? `Continue BioTransformer: ${queued[0].row.tcmsp.molId || queued[0].row.tcmsp.moleculeName}...`
          : `Resuming BioTransformer for ${queued.length} compound(s); finished results are kept...`
      );

      for (let index = 0; index < queued.length; index++) {
        const current = updatedByKey.get(recordKey(queued[index].row)) ?? queued[index].row;
        const modes = getPendingBioTransformerModes(current.metabolism);
        if (modes.length === 0) continue;

        const label =
          current.tcmsp.molId ||
          current.tcmsp.moleculeName ||
          current.tcmsp.moleculeId;

        setMetabolismStep(
          `BioTransformer ${index + 1}/${queued.length}: ${label} (${modes.join(" → ")})...`
        );

        try {
          const response = await fetch("/api/biotransformer/run", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              record: current,
              modes,
            }),
          });

          const data = (await response.json()) as {
            error?: string;
            record?: EnrichedHerbIngredient;
          };

          if (!response.ok || !data.record) {
            // Keep prior metabolites; do not mark the whole compound finished.
            setCrawlError(
              data.error ||
                `BioTransformer HTTP ${response.status} on ${label} — click again to continue remaining compounds.`
            );
            continue;
          }

          updatedByKey.set(recordKey(current), data.record);
          applyMetabolismUpdates(updatedByKey);
        } catch {
          setCrawlError(
            `Network error on ${label} — finished compounds are kept. Click BioTransformer again to continue.`
          );
          // Stop this pass but preserve progress; next click resumes pending.
          break;
        }
      }
    } finally {
      setMetabolismLoading(false);
      setMetabolismStep(null);
    }
  }

  async function handleRunBioTransformer() {
    if (!crawlResult) return;

    // Resume unfinished compounds only — never restart finished ones.
    const runTargets = bioTransformerPending;

    if (runTargets.length === 0) {
      setCrawlError(
        admePassedRecords.length === 0
          ? `No compounds passed FILTER (${describeFilter()}).`
          : bioTransformerCandidates.length === 0
            ? `FILTER passed ${admePassedRecords.length} compound(s), but none have SMILES yet.`
            : "All FILTER-passed compounds with SMILES already have BioTransformer results."
      );
      return;
    }

    await runBioTransformerRecords(runTargets);
  }

  async function handleRunBioTransformerOne(row: EnrichedHerbIngredient) {
    if (!passesFilter(row.tcmsp.ob, row.tcmsp.dl)) {
      setCrawlError(
        `${row.tcmsp.molId || row.tcmsp.moleculeName} failed FILTER (${describeFilter()}).`
      );
      return;
    }

    const hasSmiles = Boolean(
      row.pubchem.smiles || row.tcmsp.smiles || row.pubchem.connectivitySmiles
    );
    if (!hasSmiles) {
      setCrawlError(
        `${row.tcmsp.molId || row.tcmsp.moleculeName} has no SMILES for BioTransformer.`
      );
      return;
    }

    const latest = updatedRecordLookup(row);
    const pendingModes = getPendingBioTransformerModes(latest.metabolism);
    if (pendingModes.length === 0) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} already finished BioTransformer.`
      );
      return;
    }

    await runBioTransformerRecords([latest], { single: true });
  }

  async function runAdmetRecord(
    row: EnrichedHerbIngredient,
    options?: { quiet?: boolean }
  ): Promise<{
    ok: boolean;
    errorCount: number;
    error?: string;
    record?: EnrichedHerbIngredient;
  }> {
    const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
    const molecules = collectAdmetMoleculesFromRecord(latest);
    if (molecules.length === 0) {
      return {
        ok: false,
        errorCount: 0,
        error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for ADMETlab.`,
      };
    }

    setAdmetStep(
      `ADMETlab: ${latest.tcmsp.molId || latest.tcmsp.moleculeName} (${molecules.length} structure(s))...`
    );

    try {
      const response = await fetch("/api/admetlab/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ record: latest }),
      });
      const data = (await response.json()) as {
        error?: string;
        record?: EnrichedHerbIngredient;
        stats?: { moleculeCount?: number; errorCount?: number };
      };

      if (!response.ok || !data.record) {
        return {
          ok: false,
          errorCount: 0,
          error: data.error || `ADMETlab HTTP ${response.status}`,
        };
      }

      applyRecordUpdates(new Map([[recordKey(latest), data.record]]));
      const errorCount = data.stats?.errorCount ?? 0;
      if (errorCount > 0 && !options?.quiet) {
        setCrawlError(
          `ADMETlab finished with ${errorCount} error(s) — other structures were saved.`
        );
      }
      return { ok: true, errorCount, record: data.record };
    } catch {
      return {
        ok: false,
        errorCount: 0,
        error: "Network error while running ADMETlab.",
      };
    }
  }

  async function handleRunAdmetOne(row: EnrichedHerbIngredient) {
    const latest = updatedRecordLookup(row);
    const molecules = collectAdmetMoleculesFromRecord(latest);
    if (molecules.length === 0) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for ADMETlab.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Run ADMETlab 3.0 on ${molecules.length} structure(s)?\n` +
        `• Parent SMILES: ${molecules.filter((m) => m.role === "parent").length}\n` +
        `• Metabolites: ${molecules.filter((m) => m.role === "metabolite").length}\n\n` +
        "Fields: LogS, LogD7.4, HIA, F(20%), F(30%), PPB, BBB, CL, t1/2, hERG, H-HT, DILI, Ames, CYPsub/CYPinh."
    );
    if (!confirmed) return;

    setAdmetLoading(true);
    setCrawlError(null);
    try {
      const result = await runAdmetRecord(latest);
      if (!result.ok && result.error) {
        setCrawlError(result.error);
      }
    } finally {
      setAdmetLoading(false);
      setAdmetStep(null);
    }
  }

  async function runStpRecord(
    row: EnrichedHerbIngredient,
    options?: { quiet?: boolean }
  ): Promise<{
    ok: boolean;
    errorCount: number;
    error?: string;
    record?: EnrichedHerbIngredient;
  }> {
    const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
    const molecules = collectSwissTargetMoleculesFromRecord(latest);
    if (molecules.length === 0) {
      return {
        ok: false,
        errorCount: 0,
        error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for SwissTargetPrediction.`,
      };
    }

    setStpStep(
      `STP: ${latest.tcmsp.molId || latest.tcmsp.moleculeName} (${molecules.length} structure(s), ${STP_ORGANISM})...`
    );

    try {
      const response = await fetch("/api/stp/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ record: latest }),
      });
      const data = (await response.json()) as {
        error?: string;
        record?: EnrichedHerbIngredient;
        stats?: { errorCount?: number; hitCount?: number };
      };

      if (!response.ok || !data.record) {
        return {
          ok: false,
          errorCount: 0,
          error: data.error || `STP HTTP ${response.status}`,
        };
      }

      applyRecordUpdates(new Map([[recordKey(latest), data.record]]));
      const errorCount = data.stats?.errorCount ?? 0;
      if (errorCount > 0 && !options?.quiet) {
        setCrawlError(
          `STP finished with ${errorCount} error(s) — other structures were saved.`
        );
      }
      return { ok: true, errorCount, record: data.record };
    } catch {
      return {
        ok: false,
        errorCount: 0,
        error: "Network error while running SwissTargetPrediction.",
      };
    }
  }

  async function handleRunStpOne(row: EnrichedHerbIngredient) {
    const latest = updatedRecordLookup(row);
    const molecules = collectSwissTargetMoleculesFromRecord(latest);
    if (molecules.length === 0) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for SwissTargetPrediction.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Run SwissTargetPrediction on ${molecules.length} structure(s)?\n` +
        `• Organism: ${STP_ORGANISM.replace("_", " ")}\n` +
        `• Probability filter: ≥ ${STP_MIN_PROBABILITY} (lower hits discarded)\n` +
        `• Parent: ${molecules.filter((m) => m.role === "parent").length}\n` +
        `• Metabolites: ${molecules.filter((m) => m.role === "metabolite").length}\n\n` +
        "Each structure can take up to ~1 minute (website scrape, no official API)."
    );
    if (!confirmed) return;

    setStpLoading(true);
    setCrawlError(null);
    try {
      const result = await runStpRecord(latest);
      if (!result.ok && result.error) {
        setCrawlError(result.error);
      }
    } finally {
      setStpLoading(false);
      setStpStep(null);
    }
  }

  async function handleRunStpBatch() {
    if (!crawlResult) return;

    const targets = stpPending;
    if (targets.length === 0) {
      setCrawlError(
        stpCandidates.length === 0
          ? "No compounds with SMILES available for SwissTargetPrediction."
          : "All visible compounds with SMILES already have STP results."
      );
      return;
    }

    const structureCount = targets.reduce(
      (sum, row) => sum + collectSwissTargetMoleculesFromRecord(row).length,
      0
    );
    const confirmed = window.confirm(
      `Run SwissTargetPrediction for ${targets.length} compound(s)\n` +
        `(${structureCount} structure(s): parent + metabolites if any)?\n\n` +
        `Organism: ${STP_ORGANISM.replace("_", " ")} · Probability ≥ ${STP_MIN_PROBABILITY}\n` +
        "Finished STP rows are kept; only missing ones will run.\n" +
        "This can take a long time (~1 min per structure)."
    );
    if (!confirmed) return;

    setStpLoading(true);
    setCrawlError(null);

    let failed = 0;
    let structureErrors = 0;
    const doneKeys = new Set<string>();

    try {
      for (let index = 0; index < targets.length; index++) {
        const key = recordKey(targets[index]);
        if (doneKeys.has(key)) continue;

        const target = updatedRecordLookup(targets[index]);
        if (target.swissTarget) {
          doneKeys.add(key);
          continue;
        }

        setStpStep(
          `STP batch ${index + 1}/${targets.length}: ${
            target.tcmsp.molId || target.tcmsp.moleculeName
          }...`
        );

        const result = await runStpRecord(target, { quiet: true });
        if (!result.ok) {
          failed += 1;
          if (result.error) {
            setCrawlError(
              `${result.error} — click STP again to continue remaining compounds.`
            );
            break;
          }
        } else {
          doneKeys.add(key);
          structureErrors += result.errorCount;
        }
      }

      if (failed === 0 && structureErrors > 0) {
        setCrawlError(
          `STP batch finished with ${structureErrors} structure error(s); other results were saved.`
        );
      }
    } finally {
      setStpLoading(false);
      setStpStep(null);
    }
  }

  async function runStringRecord(
    row: EnrichedHerbIngredient,
    options?: { quiet?: boolean }
  ): Promise<{
    ok: boolean;
    errorCount: number;
    error?: string;
    record?: EnrichedHerbIngredient;
  }> {
    const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
    const uniprotIds = collectUniqueUniprotIdsFromRecord(latest);
    if (uniprotIds.length === 0) {
      return {
        ok: false,
        errorCount: 0,
        error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no UniProt IDs. Run STP first.`,
      };
    }

    setStringStep(
      `STRING: ${latest.tcmsp.molId || latest.tcmsp.moleculeName} (${uniprotIds.length} UniProt)...`
    );

    try {
      const response = await fetch("/api/string/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ record: latest }),
      });
      const data = (await response.json()) as {
        error?: string;
        record?: EnrichedHerbIngredient;
        stats?: { errorCount?: number; mappedCount?: number };
      };

      if (!response.ok || !data.record) {
        return {
          ok: false,
          errorCount: 0,
          error: data.error || `STRING HTTP ${response.status}`,
        };
      }

      applyRecordUpdates(new Map([[recordKey(latest), data.record]]));
      const errorCount = data.stats?.errorCount ?? 0;
      if (errorCount > 0 && !options?.quiet) {
        setCrawlError(
          `STRING finished with ${errorCount} unmapped ID(s); other mappings were saved.`
        );
      }
      return { ok: true, errorCount, record: data.record };
    } catch {
      return {
        ok: false,
        errorCount: 0,
        error: "Network error while running STRING mapping.",
      };
    }
  }

  async function handleRunStringOne(row: EnrichedHerbIngredient) {
    const latest = updatedRecordLookup(row);
    const uniprotIds = collectUniqueUniprotIdsFromRecord(latest);
    if (uniprotIds.length === 0) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no UniProt IDs. Run STP first.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Map ${uniprotIds.length} unique UniProt ID(s) via STRING (D7.1)?\n` +
        "• Source: string-db.org get_string_ids (MAPPING)\n" +
        "• Species: Homo sapiens (9606)\n" +
        "• Output: preferredName for herb target proteins"
    );
    if (!confirmed) return;

    setStringLoading(true);
    setCrawlError(null);
    try {
      const result = await runStringRecord(latest);
      if (!result.ok && result.error) setCrawlError(result.error);
    } finally {
      setStringLoading(false);
      setStringStep(null);
    }
  }

  async function handleRunStringBatch() {
    if (!crawlResult) return;

    const targets = stringPending;
    if (targets.length === 0) {
      setCrawlError(
        stringCandidates.length === 0
          ? "No compounds with STP UniProt IDs available for STRING mapping."
          : "All visible compounds with UniProt IDs already have STRING mappings."
      );
      return;
    }

    const uniprotCount = targets.reduce(
      (sum, row) => sum + collectUniqueUniprotIdsFromRecord(row).length,
      0
    );
    const confirmed = window.confirm(
      `Run STRING preferredName mapping (D7.1) for ${targets.length} compound(s)\n` +
        `(${uniprotCount} UniProt ID(s) across rows)?\n\n` +
        "Finished STRING rows are kept; only missing ones will run."
    );
    if (!confirmed) return;

    setStringLoading(true);
    setCrawlError(null);
    let failed = 0;
    let mappingErrors = 0;
    const doneKeys = new Set<string>();

    try {
      for (let index = 0; index < targets.length; index++) {
        const key = recordKey(targets[index]);
        if (doneKeys.has(key)) continue;

        const target = updatedRecordLookup(targets[index]);
        if (target.stringMapping) {
          doneKeys.add(key);
          continue;
        }

        setStringStep(
          `STRING batch ${index + 1}/${targets.length}: ${
            target.tcmsp.molId || target.tcmsp.moleculeName
          }...`
        );

        const result = await runStringRecord(target, { quiet: true });
        if (!result.ok) {
          failed += 1;
          if (result.error) {
            setCrawlError(
              `${result.error} — click STRING again to continue remaining compounds.`
            );
            break;
          }
        } else {
          doneKeys.add(key);
          mappingErrors += result.errorCount;
        }
      }

      if (failed === 0 && mappingErrors > 0) {
        setCrawlError(
          `STRING batch finished with ${mappingErrors} unmapped ID(s); other results were saved.`
        );
      }
    } finally {
      setStringLoading(false);
      setStringStep(null);
    }
  }

  async function runDiseaseRecord(
    row: EnrichedHerbIngredient,
    options?: { quiet?: boolean }
  ): Promise<{
    ok: boolean;
    errorCount: number;
    error?: string;
    record?: EnrichedHerbIngredient;
  }> {
    const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
    const uniprotIds = collectUniqueUniprotIdsFromRecord(latest);
    if (uniprotIds.length === 0) {
      return {
        ok: false,
        errorCount: 0,
        error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no UniProt IDs. Run STP first.`,
      };
    }

    setDiseaseStep(
      `Disease: ${latest.tcmsp.molId || latest.tcmsp.moleculeName} (${uniprotIds.length} UniProt)...`
    );

    try {
      const response = await fetch("/api/disease-targets/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ record: latest }),
      });
      const data = (await response.json()) as {
        error?: string;
        record?: EnrichedHerbIngredient;
        stats?: { errorCount?: number };
      };

      if (!response.ok || !data.record) {
        return {
          ok: false,
          errorCount: 0,
          error: data.error || `Disease targets HTTP ${response.status}`,
        };
      }

      applyRecordUpdates(new Map([[recordKey(latest), data.record]]));
      const errorCount = data.stats?.errorCount ?? 0;
      if (errorCount > 0 && !options?.quiet) {
        setCrawlError(
          `Disease lookup finished with ${errorCount} unmatched ID(s); other results were saved.`
        );
      }
      return { ok: true, errorCount, record: data.record };
    } catch {
      return {
        ok: false,
        errorCount: 0,
        error: "Network error while looking up disease targets.",
      };
    }
  }

  async function handleRunDiseaseOne(row: EnrichedHerbIngredient) {
    const latest = updatedRecordLookup(row);
    const uniprotIds = collectUniqueUniprotIdsFromRecord(latest);
    if (uniprotIds.length === 0) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no UniProt IDs. Run STP first.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Look up disease targets (B8.1) for ${uniprotIds.length} unique UniProt ID(s)?\n` +
        "• Open Targets 26.12 mapIds → associatedDiseases\n" +
        "• TTD (optional enrichment by entry name / gene)\n\n" +
        "Saves UniProt · Ensembl · Gene · Disease ID/Name · Score."
    );
    if (!confirmed) return;

    setDiseaseLoading(true);
    setCrawlError(null);
    try {
      const result = await runDiseaseRecord(latest);
      if (!result.ok && result.error) setCrawlError(result.error);
    } finally {
      setDiseaseLoading(false);
      setDiseaseStep(null);
    }
  }

  async function handleRunDiseaseBatch() {
    if (!crawlResult) return;

    const targets = diseasePending;
    if (targets.length === 0) {
      setCrawlError(
        diseaseCandidates.length === 0
          ? "No compounds with STP UniProt IDs available for disease target lookup."
          : "All visible compounds with UniProt IDs already have disease target results."
      );
      return;
    }

    const uniprotCount = targets.reduce(
      (sum, row) => sum + collectUniqueUniprotIdsFromRecord(row).length,
      0
    );
    const confirmed = window.confirm(
      `Run disease target lookup (B8.1) for ${targets.length} compound(s)\n` +
        `(${uniprotCount} UniProt ID(s) via Open Targets mapIds → diseases)?\n\n` +
        "Finished disease rows are kept; only missing ones will run."
    );
    if (!confirmed) return;

    setDiseaseLoading(true);
    setCrawlError(null);
    let failed = 0;
    let lookupErrors = 0;
    const doneKeys = new Set<string>();

    try {
      for (let index = 0; index < targets.length; index++) {
        const key = recordKey(targets[index]);
        if (doneKeys.has(key)) continue;

        const target = updatedRecordLookup(targets[index]);
        if (target.diseaseTargets) {
          doneKeys.add(key);
          continue;
        }

        setDiseaseStep(
          `Disease batch ${index + 1}/${targets.length}: ${
            target.tcmsp.molId || target.tcmsp.moleculeName
          }...`
        );

        const result = await runDiseaseRecord(target, { quiet: true });
        if (!result.ok) {
          failed += 1;
          if (result.error) {
            setCrawlError(
              `${result.error} — click Disease again to continue remaining compounds.`
            );
            break;
          }
        } else {
          doneKeys.add(key);
          lookupErrors += result.errorCount;
        }
      }

      if (failed === 0 && lookupErrors > 0) {
        setCrawlError(
          `Disease batch finished with ${lookupErrors} unmatched ID(s); other results were saved.`
        );
      }
    } finally {
      setDiseaseLoading(false);
      setDiseaseStep(null);
    }
  }

  async function runPharmRecord(
    row: EnrichedHerbIngredient,
    options?: { quiet?: boolean }
  ): Promise<{ ok: boolean; error?: string; record?: EnrichedHerbIngredient }> {
    const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
    if (!canRunPathwayAnalysis(latest)) {
      return {
        ok: false,
        error: `${latest.tcmsp.molId || latest.tcmsp.moleculeName} needs STP + Disease (B8.1) before Pharm (B9–B11).`,
      };
    }

    setPharmStep(
      `Pharm B9–B11: ${latest.tcmsp.molId || latest.tcmsp.moleculeName}...`
    );

    try {
      const response = await fetch("/api/pathway/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ record: latest }),
      });
      const data = (await response.json()) as {
        error?: string;
        record?: EnrichedHerbIngredient;
        stats?: {
          sharedCount?: number;
          enrichmentTerms?: number;
          pharmacologyEffects?: number;
        };
      };

      if (!response.ok || !data.record) {
        return {
          ok: false,
          error: data.error || `Pharm HTTP ${response.status}`,
        };
      }

      applyRecordUpdates(new Map([[recordKey(latest), data.record]]));
      if (!options?.quiet) {
        setInfoToast(
          `B9.1 shared ${data.stats?.sharedCount ?? 0} · B10 terms ${data.stats?.enrichmentTerms ?? 0} · B11.1 effects ${data.stats?.pharmacologyEffects ?? 0}`
        );
      }
      return { ok: true, record: data.record };
    } catch {
      return {
        ok: false,
        error: "Network error while running pathway / pharmacology analysis.",
      };
    }
  }

  async function handleRunPharmOne(row: EnrichedHerbIngredient) {
    const latest = updatedRecordLookup(row);
    if (!canRunPathwayAnalysis(latest)) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} needs STP + Disease (B8.1) first.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Run Pharm analysis (B9.1 → B10 → B11.1)?\n` +
        "• B9.1: herb STP ∩ disease-linked UniProt (Venny-equivalent)\n" +
        "• B10: STRING enrichment (KEGG, DISEASES, GO Process/Function/Component)\n" +
        "• B11.1: flatten STRING enrichment terms (raw FDR / p-value / genes — no invented scores)\n\n" +
        "Requires STP + Disease results on this compound."
    );
    if (!confirmed) return;

    setPharmLoading(true);
    setCrawlError(null);
    try {
      const result = await runPharmRecord(latest);
      if (!result.ok && result.error) setCrawlError(result.error);
    } finally {
      setPharmLoading(false);
      setPharmStep(null);
    }
  }

  async function handleRunPharmBatch() {
    if (!crawlResult) return;

    const targets = pharmPending;
    if (targets.length === 0) {
      setCrawlError(
        pharmCandidates.length === 0
          ? "No compounds ready for Pharm. Run STP + Disease first."
          : "All visible eligible compounds already have Pharm (B9–B11) results."
      );
      return;
    }

    const confirmed = window.confirm(
      `Run Pharm (B9.1 → B10 → B11.1) for ${targets.length} compound(s)?\n\n` +
        "Finished Pharm rows are kept; only missing ones will run.\n" +
        "Uses STRING enrichment API (not the Venny website)."
    );
    if (!confirmed) return;

    setPharmLoading(true);
    setCrawlError(null);
    let failed = 0;
    const doneKeys = new Set<string>();

    try {
      for (let index = 0; index < targets.length; index++) {
        const key = recordKey(targets[index]);
        if (doneKeys.has(key)) continue;

        const target = updatedRecordLookup(targets[index]);
        if (target.pathwayAnalysis) {
          doneKeys.add(key);
          continue;
        }

        setPharmStep(
          `Pharm batch ${index + 1}/${targets.length}: ${
            target.tcmsp.molId || target.tcmsp.moleculeName
          }...`
        );

        const result = await runPharmRecord(target, { quiet: true });
        if (!result.ok) {
          failed += 1;
          if (result.error) {
            setCrawlError(
              `${result.error} — click Pharm again to continue remaining compounds.`
            );
            break;
          }
        } else {
          doneKeys.add(key);
        }
      }

      if (failed === 0) {
        setInfoToast(`Pharm batch finished (${doneKeys.size} compound(s)).`);
      }
    } finally {
      setPharmLoading(false);
      setPharmStep(null);
    }
  }

  async function runBioTransformerForPipeline(
    row: EnrichedHerbIngredient
  ): Promise<{
    ok: boolean;
    ran: boolean;
    error?: string;
    record?: EnrichedHerbIngredient;
  }> {
    const latest = mergeEnrichmentFields(updatedRecordLookup(row), row);
    const modes = getPendingBioTransformerModes(latest.metabolism);
    if (modes.length === 0) {
      return { ok: true, ran: false, record: latest };
    }

    const label =
      latest.tcmsp.molId ||
      latest.tcmsp.moleculeName ||
      latest.tcmsp.moleculeId;

    setPipelineStep(
      `Pipeline · BioTransformer: ${label} (${modes.join(" → ")})...`
    );

    try {
      const response = await fetch("/api/biotransformer/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ record: latest, modes }),
      });
      const data = (await response.json()) as {
        error?: string;
        record?: EnrichedHerbIngredient;
      };
      if (!response.ok || !data.record) {
        return {
          ok: false,
          ran: true,
          error:
            data.error ||
            `BioTransformer HTTP ${response.status} on ${label}`,
        };
      }
      applyRecordUpdates(new Map([[recordKey(latest), data.record]]));
      return { ok: true, ran: true, record: data.record };
    } catch {
      return {
        ok: false,
        ran: true,
        error: `Network error on BioTransformer for ${label}`,
      };
    }
  }

  function isPipelineAborted(): boolean {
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
   */
  async function runFullPipelineRecord(
    row: EnrichedHerbIngredient
  ): Promise<{
    ok: boolean;
    aborted?: boolean;
    error?: string;
    warnings?: string[];
    bioTransformerRan?: boolean;
    admetRan?: boolean;
  }> {
    const label =
      row.tcmsp.molId || row.tcmsp.moleculeName || row.tcmsp.moleculeId;
    const warnings: string[] = [];

    if (!passesFilter(row.tcmsp.ob, row.tcmsp.dl)) {
      return {
        ok: false,
        error: `${label} failed FILTER (${describeFilter()}).`,
      };
    }

    const hasSmiles = Boolean(
      row.pubchem.smiles || row.tcmsp.smiles || row.pubchem.connectivitySmiles
    );
    if (!hasSmiles) {
      return { ok: false, error: `${label} has no SMILES for the pipeline.` };
    }

    if (isPipelineAborted()) {
      return { ok: false, aborted: true, error: "Pipeline stopped." };
    }

    const bio = await runBioTransformerForPipeline(row);
    if (isPipelineAborted()) {
      return {
        ok: false,
        aborted: true,
        error: "Pipeline stopped.",
        bioTransformerRan: bio.ran,
      };
    }
    if (!bio.ok) {
      // Soft-continue: metabolites optional; parent SMILES still allows ADMET/STP.
      warnings.push(
        bio.error || `BioTransformer failed on ${label} — continuing.`
      );
    }

    const afterBio =
      bio.record ??
      mergeEnrichmentFields(updatedRecordLookup(row), row);

    setPipelineStep(`Pipeline · parallel ADMET ∥ STP: ${label}...`);

    const streamAdmet = async (): Promise<{
      ok: boolean;
      error?: string;
      ran?: boolean;
    }> => {
      if (isPipelineAborted()) {
        return { ok: false, error: "Pipeline stopped." };
      }
      let working = afterBio;
      if (!working.admet) {
        setPipelineStep(`Pipeline · ADMETlab: ${label}...`);
        const admetResult = await runAdmetRecord(working, { quiet: true });
        if (!admetResult.ok || !admetResult.record) {
          return {
            ok: false,
            ran: true,
            error: admetResult.error || `ADMETlab failed on ${label}`,
          };
        }
        working = mergeEnrichmentFields(working, admetResult.record);
        return { ok: true, ran: true };
      }
      return { ok: true, ran: false };
    };

    const streamStpPharm = async (): Promise<{
      ok: boolean;
      error?: string;
      skipped?: string;
    }> => {
      if (isPipelineAborted()) {
        return { ok: false, error: "Pipeline stopped." };
      }
      let working = afterBio;
      if (!working.swissTarget) {
        setPipelineStep(`Pipeline · STP: ${label}...`);
        const stpResult = await runStpRecord(working, { quiet: true });
        if (isPipelineAborted()) {
          return { ok: false, error: "Pipeline stopped." };
        }
        if (!stpResult.ok || !stpResult.record) {
          return {
            ok: true,
            skipped:
              stpResult.error ||
              `STP failed on ${label} — skipped STRING/Disease/Pharm.`,
          };
        }
        working = mergeEnrichmentFields(working, stpResult.record);
      }

      const uniprotIds = collectUniqueUniprotIdsFromRecord(working);
      if (uniprotIds.length === 0) {
        return {
          ok: true,
          skipped: `${label}: no UniProt ≥ ${STP_MIN_PROBABILITY} after STP — skipped STRING/Disease/Pharm.`,
        };
      }

      if (isPipelineAborted()) {
        return { ok: false, error: "Pipeline stopped." };
      }

      setPipelineStep(
        `Pipeline · Unique UniProt (${uniprotIds.length}) · STRING ∥ Disease: ${label}...`
      );

      const needString = !working.stringMapping;
      const needDisease = !working.diseaseTargets;
      const [stringResult, diseaseResult] = await Promise.all([
        needString
          ? runStringRecord(working, { quiet: true })
          : Promise.resolve({
              ok: true as const,
              errorCount: 0,
              record: working,
            }),
        needDisease
          ? runDiseaseRecord(working, { quiet: true })
          : Promise.resolve({
              ok: true as const,
              errorCount: 0,
              record: working,
            }),
      ]);

      if (isPipelineAborted()) {
        return { ok: false, error: "Pipeline stopped." };
      }

      const stepNotes: string[] = [];
      if (!stringResult.ok) {
        stepNotes.push(
          stringResult.error || `STRING failed on ${label}`
        );
      } else if (stringResult.record) {
        working = mergeEnrichmentFields(working, stringResult.record);
      }

      if (!diseaseResult.ok) {
        stepNotes.push(
          diseaseResult.error || `Disease failed on ${label}`
        );
      } else if (diseaseResult.record) {
        working = mergeEnrichmentFields(working, diseaseResult.record);
      }

      if (!working.pathwayAnalysis) {
        if (!canRunPathwayAnalysis(working)) {
          stepNotes.push(
            `${label}: Pharm skipped (needs STP + Disease).`
          );
          return {
            ok: true,
            skipped: stepNotes.join(" · ") || undefined,
          };
        }
        if (isPipelineAborted()) {
          return { ok: false, error: "Pipeline stopped." };
        }
        setPipelineStep(
          `Pipeline · Pharm (STRING enrichment B10 → B11.1): ${label}...`
        );
        const pharmResult = await runPharmRecord(working, { quiet: true });
        if (!pharmResult.ok) {
          stepNotes.push(
            pharmResult.error || `Pharm failed on ${label}`
          );
        }
      }

      return {
        ok: true,
        skipped: stepNotes.length ? stepNotes.join(" · ") : undefined,
      };
    };

    const [admetSide, stpSide] = await Promise.all([
      streamAdmet(),
      streamStpPharm(),
    ]);

    if (isPipelineAborted()) {
      return {
        ok: false,
        aborted: true,
        error: "Pipeline stopped.",
        warnings,
        bioTransformerRan: bio.ran,
        admetRan: Boolean(admetSide.ran),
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
    const hardFail =
      !admetSide.ok &&
      !stpSide.ok &&
      !stpSide.skipped &&
      Boolean(admetSide.error);

    if (hardFail) {
      return {
        ok: false,
        error: warnings.join(" · ") || `Pipeline failed on ${label}`,
        warnings,
        bioTransformerRan: bio.ran,
        admetRan: Boolean(admetSide.ran),
      };
    }

    setPipelineStep(
      warnings.length
        ? `Pipeline done with skips: ${label}`
        : `Pipeline done: ${label}`
    );
    return {
      ok: true,
      warnings: warnings.length ? warnings : undefined,
      admetRan: Boolean(admetSide.ran),
      bioTransformerRan: bio.ran,
    };
  }

  async function handleRunPipelineOne(row: EnrichedHerbIngredient) {
    const latest = updatedRecordLookup(row);
    if (!passesFilter(latest.tcmsp.ob, latest.tcmsp.dl)) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} failed FILTER (${describeFilter()}).`
      );
      return;
    }

    const hasSmiles = Boolean(
      latest.pubchem.smiles ||
        latest.tcmsp.smiles ||
        latest.pubchem.connectivitySmiles
    );
    if (!hasSmiles) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} has no SMILES for the pipeline.`
      );
      return;
    }

    if (isPipelineComplete(latest)) {
      setCrawlError(
        `${latest.tcmsp.molId || latest.tcmsp.moleculeName} already finished the full pipeline.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Chạy / tiếp tục pipeline tổng cho ${latest.tcmsp.molId || latest.tcmsp.moleculeName}?\n\n` +
        "1) BioTransformer\n" +
        "2) Song song:\n" +
        "   · ADMETlab (raw)\n" +
        "   · STP → Unique UniProt → STRING ∥ Disease → Pharm\n\n" +
        "Bước đã xong được bỏ qua (resume).\n" +
        "Bước lỗi / không có UniProt sẽ skip và chạy tiếp."
    );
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
        setInfoToast(
          `Pipeline xong: ${latest.tcmsp.molId || latest.tcmsp.moleculeName}`
        );
      }
    } finally {
      setPipelineLoading(false);
      setPipelineStep(null);
      pipelineAbortRef.current = false;
    }
  }

  async function handleRunPipelineBatch() {
    if (!crawlResult) return;

    const targets = pipelinePending;
    if (targets.length === 0) {
      setCrawlError(
        pipelineCandidates.length === 0
          ? `No FILTER-passed compounds with SMILES for the pipeline (${describeFilter()}).`
          : "All visible pipeline candidates are already complete."
      );
      return;
    }

    const confirmed = window.confirm(
      `Chạy / tiếp tục pipeline tổng cho ${targets.length} hoạt chất?\n\n` +
        "Mỗi dòng: BioTransformer → ADMETlab ∥ (STP→UniProt→STRING∥Disease→Pharm)\n" +
        "Bước đã xong được bỏ qua. Lỗi / không UniProt → skip bước phụ thuộc rồi chạy tiếp.\n" +
        "ADMETlab: nghỉ ~10s sau mỗi 10 lần chạy. Dùng nút Dừng để dừng an toàn."
    );
    if (!confirmed) return;

    pipelineAbortRef.current = false;
    setPipelineLoading(true);
    setCrawlError(null);
    let admetRanCount = 0;
    const batchWarnings: string[] = [];

    try {
      for (let index = 0; index < targets.length; index++) {
        if (isPipelineAborted()) {
          setInfoToast(
            `Pipeline stopped at ${index}/${targets.length}. Click Tổng to continue.`
          );
          break;
        }

        const target = updatedRecordLookup(targets[index]);
        if (isPipelineComplete(target)) continue;

        if (admetRanCount > 0 && admetRanCount % 10 === 0) {
          setPipelineStep(
            `ADMETlab pause 10s after ${admetRanCount} run(s) (${index + 1}/${targets.length})...`
          );
          const waitUntil = Date.now() + 10_000;
          while (Date.now() < waitUntil) {
            if (isPipelineAborted()) break;
            await new Promise((resolve) =>
              setTimeout(resolve, Math.min(500, waitUntil - Date.now()))
            );
          }
          if (isPipelineAborted()) {
            setInfoToast(
              `Pipeline stopped at ${index}/${targets.length}. Click Tổng to continue.`
            );
            break;
          }
        }

        setPipelineStep(
          `Pipeline batch ${index + 1}/${targets.length}: ${
            target.tcmsp.molId || target.tcmsp.moleculeName
          }...`
        );

        const result = await runFullPipelineRecord(target);
        if (result.admetRan) {
          admetRanCount += 1;
        }

        if (result.aborted) {
          setInfoToast(
            `Pipeline stopped at ${index + 1}/${targets.length}. Click Tổng to continue.`
          );
          break;
        }

        if (result.warnings?.length) {
          batchWarnings.push(
            `${target.tcmsp.molId || target.tcmsp.moleculeName}: ${result.warnings.join(" · ")}`
          );
        }

        // Soft-fail: continue remaining compounds; do not hard-break.
        if (!result.ok && result.error) {
          batchWarnings.push(
            `${target.tcmsp.molId || target.tcmsp.moleculeName}: ${result.error}`
          );
        }
      }

      if (batchWarnings.length > 0) {
        setCrawlError(
          batchWarnings.slice(0, 5).join(" | ") +
            (batchWarnings.length > 5
              ? ` …(+${batchWarnings.length - 5} more)`
              : "")
        );
      } else if (!isPipelineAborted()) {
        setInfoToast(`Pipeline batch finished (${targets.length} compound(s)).`);
      }
    } finally {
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
      setCrawlError(
        admetCandidates.length === 0
          ? "No compounds with SMILES available for ADMETlab."
          : "All visible compounds with SMILES already have ADMETlab results."
      );
      return;
    }

    const structureCount = targets.reduce(
      (sum, row) => sum + collectAdmetMoleculesFromRecord(row).length,
      0
    );
    const confirmed = window.confirm(
      `Run ADMETlab 3.0 for ${targets.length} compound(s)\n` +
        `(${structureCount} structure(s): parent SMILES + metabolites if any)?\n\n` +
        "Finished ADMET rows are kept; only missing ones will run.\n" +
        "Paces requests: ~10s pause after every 10 compounds."
    );
    if (!confirmed) return;

    setAdmetLoading(true);
    setCrawlError(null);

    let failed = 0;
    let structureErrors = 0;
    let ranCount = 0;
    const doneKeys = new Set<string>();

    try {
      for (let index = 0; index < targets.length; index++) {
        const key = recordKey(targets[index]);
        if (doneKeys.has(key)) continue;

        const target = updatedRecordLookup(targets[index]);
        if (target.admet) {
          doneKeys.add(key);
          continue;
        }

        if (ranCount > 0 && ranCount % 10 === 0) {
          setAdmetStep(
            `ADMETlab pause 10s after ${ranCount} compound(s)…`
          );
          await new Promise((resolve) => setTimeout(resolve, 10_000));
        }

        setAdmetStep(
          `ADMETlab batch ${index + 1}/${targets.length}: ${
            target.tcmsp.molId || target.tcmsp.moleculeName
          }...`
        );

        const result = await runAdmetRecord(target, { quiet: true });
        ranCount += 1;
        if (!result.ok) {
          failed += 1;
          if (result.error) {
            setCrawlError(
              `${result.error} — click ADMET again to continue remaining compounds.`
            );
            break;
          }
        } else {
          doneKeys.add(key);
          structureErrors += result.errorCount;
        }
      }

      if (failed === 0 && structureErrors > 0) {
        setCrawlError(
          `ADMETlab batch finished with ${structureErrors} structure error(s); other results were saved.`
        );
      }
    } finally {
      setAdmetLoading(false);
      setAdmetStep(null);
    }
  }

  async function handleImportExcel(file: File) {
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
        body: form,
      });
      const data = (await response.json()) as CrawlResponse & {
        error?: string;
        searchQuery?: string;
        warnings?: string[];
        imported?: boolean;
      };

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
        stats: data.stats,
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

      const warningText =
        data.warnings && data.warnings.length > 0
          ? ` · ${data.warnings.join(" ")}`
          : "";
      setCrawlStep(
        `Imported ${data.stats.totalIngredients} compound(s) from Excel${warningText}`
      );
    } catch {
      setCrawlError("Network error while importing Excel workbook.");
      setCrawlStep(null);
    } finally {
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseUrl: crawlResult.baseUrl,
          searchQuery: herbQuery.trim() || crawlResult.herb.herbName,
          herb: crawlResult.herb,
          records: filteredRecords,
        }),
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
    } catch {
      setCrawlError("Error downloading Excel workbook.");
    } finally {
      setExportLoading(false);
    }
  }

  const connectionBadge = useMemo(() => {
    if (testResult) {
      if (testResult.authenticated && testResult.checkedEndpoints.herbEndpoint?.ok) {
        return {
          text: "Authenticated & Ready",
          cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
        };
      }
      if (testResult.requiresAuth) {
        return {
          text: "Login Required",
          cls: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
        };
      }
      if (testResult.requiresSubscription) {
        return {
          text: "Permission / Subscription Required",
          cls: "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
        };
      }
      if (testResult.connected) {
        return {
          text: "Connected",
          cls: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800",
        };
      }
      return {
        text: "Connection Failed",
        cls: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
      };
    }
    if (session.authenticated) {
      return {
        text: `Connected (${session.authMode})`,
        cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
      };
    }
    return {
      text: "Not Authenticated",
      cls: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
    };
  }, [session, testResult]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {infoToast && (
        <div className="pointer-events-none fixed top-4 right-4 z-50 max-w-sm">
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 shadow-lg dark:border-amber-700 dark:bg-amber-950/90 dark:text-amber-100">
            {infoToast}
          </div>
        </div>
      )}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Herbal Analyse
            </h1>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${connectionBadge.cls}`}
          >
            {connectionBadge.text}
          </span>
        </div>
      </header>

      <main
        className={`mx-auto flex w-full flex-col gap-6 px-6 py-6 ${
          session.authenticated
            ? "max-w-7xl"
            : "min-h-[calc(100vh-4.5rem)] max-w-3xl items-center justify-center"
        }`}
      >
        {!session.authenticated ? (
          <section className="w-full rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="mb-5 text-center">
              <h2 className="text-lg font-semibold">TCMSP 9.0.1 Login</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Credentials &amp; tokens are encrypted in a server-only HttpOnly
                cookie.
              </p>
            </div>

            <form onSubmit={handleConnect} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  TCMSP Base URL
                </label>
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://next.tcmsp-e.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Portal <code>www.tcmsp-e.com</code> routes to{" "}
                  <code>https://next.tcmsp-e.com</code>. Legacy{" "}
                  <code>old.tcmsp-e.com</code> is blocked.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Username (if required)
                  </label>
                  <input
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="TCMSP username / phone / email"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Password (if required)
                  </label>
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="RSA-OAEP encrypted on server"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Access Token (optional Bearer JWT)
                </label>
                <input
                  type="password"
                  autoComplete="off"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  placeholder="Paste Bearer token if logging in via token"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testLoading}
                  className="flex-1 rounded-lg border border-teal-500 bg-transparent px-4 py-2.5 text-sm font-medium text-teal-600 hover:bg-teal-50 disabled:opacity-50 dark:border-teal-400 dark:text-teal-300 dark:hover:bg-teal-950/40"
                >
                  Test Connection
                </button>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="flex-1 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Login / Connect
                </button>
              </div>
            </form>

            {authError && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                {authError}
              </div>
            )}

            {testResult && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  {testResult.message}
                </div>
                <div className="mt-1.5 space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {testResult.checkedEndpoints.userProfile && (
                    <div>
                      • <code>/api/tcmsp-ums/users/me</code>:{" "}
                      {testResult.checkedEndpoints.userProfile.ok
                        ? "OK"
                        : `${testResult.checkedEndpoints.userProfile.status ?? "Err"} (${testResult.checkedEndpoints.userProfile.message})`}
                    </div>
                  )}
                  {testResult.checkedEndpoints.herbEndpoint && (
                    <div>
                      • <code>/api/v1/tcmsp/herbs/herb_list</code>:{" "}
                      {testResult.checkedEndpoints.herbEndpoint.ok
                        ? "Accessible"
                        : `${testResult.checkedEndpoints.herbEndpoint.status ?? "Err"} (${testResult.checkedEndpoints.herbEndpoint.message})`}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        ) : (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left/main: primary tools after authentication */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-12">
            <div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={herbQuery}
                  onChange={(e) => setHerbQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void runCrawl({ searchMode: "english" });
                    }
                  }}
                  placeholder="English or Chinese herb name (e.g. A. Dahurica..., 白芷)"
                  className="w-full flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={herbIdInput}
                  onChange={(e) => setHerbIdInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void runCrawl({ searchMode: "english" });
                    }
                  }}
                  placeholder="Herb ID"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 sm:w-36"
                />
                <button
                  type="button"
                  onClick={() => void runCrawl({ searchMode: "english" })}
                  disabled={crawlLoading || importLoading}
                  className="shrink-0 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  English Search
                </button>
                <button
                  type="button"
                  onClick={() => void runCrawl({ searchMode: "chinese" })}
                  disabled={crawlLoading || importLoading}
                  className="shrink-0 rounded-lg border border-teal-500 bg-transparent px-4 py-2.5 text-sm font-medium text-teal-600 hover:bg-teal-50 disabled:opacity-50 dark:border-teal-400 dark:text-teal-300 dark:hover:bg-teal-950/40"
                >
                  Chinese Search
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleImportExcel(file);
                  }}
                />
                <button
                  type="button"
                  title="Import an Excel workbook previously exported by this app (keeps BioTransformer + ADMET results)"
                  onClick={() => importInputRef.current?.click()}
                  disabled={
                    crawlLoading ||
                    importLoading ||
                    anyEnrichmentLoading
                  }
                  className="shrink-0 rounded-lg border border-slate-400 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-500 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Import Excel
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  title="Fetch full molecule details & synonyms from TCMSP 9.0.1"
                  aria-pressed={enrichMoleculeDetails}
                  onClick={() => setEnrichMoleculeDetails((prev) => !prev)}
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    enrichMoleculeDetails
                      ? "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                      : "border-slate-300 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400"
                  }`}
                >
                  TCMSP 9.0.1
                </button>
                <button
                  type="button"
                  title="Search & validate on PubChem PUG REST"
                  aria-pressed={includePubChem}
                  onClick={() => setIncludePubChem((prev) => !prev)}
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    includePubChem
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "border-slate-300 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400"
                  }`}
                >
                  PubChem PUG REST
                </button>
              </div>

              {crawlError && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                  {crawlError}
                </div>
              )}
            </div>

            {/* Candidates require confirmation before molecule retrieval. */}
            {candidateHerbs.length > 0 && (
              <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                  Confirm herb record ({candidateHerbs.length}) — click to crawl by
                  herbEnName:
                </div>
                <div className="flex flex-wrap gap-2">
                  {candidateHerbs.map((h, idx) => (
                    <button
                      key={`${h.herbId || h.herbEnName || h.herbName}-${idx}`}
                      type="button"
                      onClick={() =>
                        void runCrawl({
                          searchMode: "english",
                          overrideHerbName:
                            h.herbEnName || h.herbName || undefined,
                          overrideHerbId: h.herbId || undefined,
                        })
                      }
                      disabled={crawlLoading}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                    >
                      {h.herbCnName ? `${h.herbCnName} / ` : ""}
                      {h.herbEnName || h.herbName}
                      {h.pinyinName ? ` · ${h.pinyinName}` : ""}
                      {h.herbId ? (
                        <span className="opacity-60"> #{h.herbId}</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
        )}

        {/* Results Table & Export */}
        {session.authenticated && crawlResult && (
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h2 className="text-base font-semibold">
                  2. Ingredients &amp; PubChem Mapping —{" "}
                  <span className="text-teal-700 dark:text-teal-400">
                    {crawlResult.herb.herbName}
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Herb ID: <code>{crawlResult.herb.herbId}</code>
                  {crawlResult.herb.latinName
                    ? ` · Latin: ${crawlResult.herb.latinName}`
                    : ""}
                  {crawlResult.herb.herbCnName
                    ? ` · CN: ${crawlResult.herb.herbCnName}`
                    : ""}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleRunPipelineBatch()}
                  disabled={
                    anyEnrichmentLoading || pipelinePending.length === 0
                  }
                  title="BioTransformer → ADMETlab ∥ (STP→UniProt→STRING∥Disease→Pharm). Resume skips finished steps; failed/empty steps are skipped."
                  className="shrink-0 rounded-lg border border-indigo-600 bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 dark:border-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-500"
                >
                  {pipelineLoading
                    ? "Tổng…"
                    : `Tổng (${
                        pipelineCandidates.length - pipelinePending.length
                      }/${pipelineCandidates.length})`}
                </button>
                {pipelineLoading ? (
                  <button
                    type="button"
                    onClick={handleStopPipeline}
                    title="Stop after the current pipeline step; click Tổng again to resume"
                    className="shrink-0 rounded-lg border border-rose-600 bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-700"
                  >
                    Dừng
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleRunBioTransformer()}
                  disabled={
                    anyEnrichmentLoading ||
                    bioTransformerPending.length === 0
                  }
                  className="shrink-0 rounded-lg border border-teal-500 bg-transparent px-4 py-2.5 text-sm font-medium text-teal-600 hover:bg-teal-50 disabled:opacity-50 dark:border-teal-400 dark:text-teal-300 dark:hover:bg-teal-950/40"
                >
                  BioTransformer (
                  {bioTransformerCandidates.length -
                    bioTransformerPending.length}
                  /{bioTransformerCandidates.length})
                </button>
                <button
                  type="button"
                  onClick={() => void handleRunAdmetBatch()}
                  disabled={anyEnrichmentLoading || admetPending.length === 0}
                  className="shrink-0 rounded-lg border border-amber-500 bg-transparent px-4 py-2.5 text-sm font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50 dark:border-amber-400 dark:text-amber-300 dark:hover:bg-amber-950/40"
                >
                  ADMET (
                  {admetCandidates.length - admetPending.length}/
                  {admetCandidates.length})
                </button>
                <button
                  type="button"
                  onClick={() => void handleRunStpBatch()}
                  disabled={anyEnrichmentLoading || stpPending.length === 0}
                  className="shrink-0 rounded-lg border border-violet-500 bg-transparent px-4 py-2.5 text-sm font-medium text-violet-700 hover:bg-violet-50 disabled:opacity-50 dark:border-violet-400 dark:text-violet-300 dark:hover:bg-violet-950/40"
                >
                  STP (
                  {stpCandidates.length - stpPending.length}/
                  {stpCandidates.length})
                </button>
                <button
                  type="button"
                  onClick={() => void handleRunStringBatch()}
                  disabled={anyEnrichmentLoading || stringPending.length === 0}
                  title="STRING D7.1: map unique UniProt → preferredName"
                  className="shrink-0 rounded-lg border border-sky-500 bg-transparent px-4 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50 disabled:opacity-50 dark:border-sky-400 dark:text-sky-300 dark:hover:bg-sky-950/40"
                >
                  STRING (
                  {stringCandidates.length - stringPending.length}/
                  {stringCandidates.length})
                </button>
                <button
                  type="button"
                  onClick={() => void handleRunDiseaseBatch()}
                  disabled={anyEnrichmentLoading || diseasePending.length === 0}
                  title="B8.1: Open Targets + TTD disease targets from UniProt"
                  className="shrink-0 rounded-lg border border-rose-500 bg-transparent px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-400 dark:text-rose-300 dark:hover:bg-rose-950/40"
                >
                  Disease (
                  {diseaseCandidates.length - diseasePending.length}/
                  {diseaseCandidates.length})
                </button>
                <button
                  type="button"
                  onClick={() => void handleRunPharmBatch()}
                  disabled={anyEnrichmentLoading || pharmPending.length === 0}
                  title="B9.1 ∩ → B10 STRING enrichment → B11.1 pharmacology"
                  className="shrink-0 rounded-lg border border-fuchsia-500 bg-transparent px-4 py-2.5 text-sm font-medium text-fuchsia-700 hover:bg-fuchsia-50 disabled:opacity-50 dark:border-fuchsia-400 dark:text-fuchsia-300 dark:hover:bg-fuchsia-950/40"
                >
                  Pharm (
                  {pharmCandidates.length - pharmPending.length}/
                  {pharmCandidates.length})
                </button>
                <button
                  type="button"
                  onClick={handleExportExcel}
                  disabled={exportLoading || filteredRecords.length === 0}
                  className="shrink-0 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Export to Excel ({filteredRecords.length})
                </button>
              </div>
            </div>

            {/* Summary KPIs */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] text-slate-500">Total Ingredients</div>
                <div className="mt-1 text-xl font-semibold">
                  {crawlResult.stats.totalIngredients}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] text-slate-500">
                  FILTER (OB≥{FILTER_OB_MIN}%, DL≥{FILTER_DL_MIN})
                </div>
                <div className="mt-1 text-xl font-semibold text-indigo-600 dark:text-indigo-400">
                  {admePassedRecords.length}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] text-slate-500">PubChem Matched</div>
                <div className="mt-1 text-xl font-semibold text-emerald-600">
                  {crawlResult.stats.pubchemMatched}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] text-slate-500">With SMILES</div>
                <div className="mt-1 text-xl font-semibold text-teal-600">
                  {crawlResult.stats.withSmiles}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] text-slate-500">Ambiguous CIDs</div>
                <div className="mt-1 text-xl font-semibold text-amber-600">
                  {crawlResult.stats.ambiguousMatches}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <div className="text-[11px] text-slate-500">Not Found</div>
                <div className="mt-1 text-xl font-semibold text-slate-600 dark:text-slate-400">
                  {crawlResult.stats.notFound}
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
                placeholder="Filter by molecule name, MOL_ID, synonym, PubChem CID, InChIKey..."
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="button"
                aria-pressed={admeFilterOnly}
                title={
                  admeFilterOnly
                    ? `FILTER on (${describeFilter()}) — click to show all`
                    : `FILTER off — click to show only ${describeFilter()}`
                }
                onClick={() => setAdmeFilterOnly((prev) => !prev)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium disabled:opacity-50 ${
                  admeFilterOnly
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "border border-slate-300 bg-transparent text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                >
                  <path d="M3 4a1 1 0 0 1 1-1h12a1 1 0 0 1 .8 1.6l-4.3 5.73V15a1 1 0 0 1-.4.8l-3 2A1 1 0 0 1 8 17v-5.67L3.2 4.6A1 1 0 0 1 3 4Z" />
                </svg>
                FILTER (OB≥{FILTER_OB_MIN}%, DL≥{FILTER_DL_MIN})
              </button>
            </div>

            {/* Table */}
            <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-max min-w-full table-auto divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
                <thead className="bg-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="whitespace-nowrap px-3 py-2.5">Molecule ID / MOL_ID</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Molecule Name &amp; Synonyms</th>
                    <th className="whitespace-nowrap px-3 py-2.5 text-right">OB (%)</th>
                    <th className="whitespace-nowrap px-3 py-2.5 text-right">DL</th>
                    <th className="whitespace-nowrap px-3 py-2.5 text-right">MW</th>
                    <th className="whitespace-nowrap px-3 py-2.5">PubChem CID</th>
                    <th className="whitespace-nowrap px-3 py-2.5">SMILES</th>
                    <th className="whitespace-nowrap px-3 py-2.5">InChIKey</th>
                    <th className="whitespace-nowrap px-3 py-2.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-4 py-8 text-center text-slate-500"
                      >
                        No ingredient records match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((row, idx) => {
                      const {
                        tcmsp,
                        pubchem,
                        metabolism,
                        admet,
                        swissTarget,
                        stringMapping,
                        diseaseTargets,
                        pathwayAnalysis,
                      } = row;
                      const displaySmiles =
                        pubchem.smiles || tcmsp.smiles || pubchem.connectivitySmiles;
                      const displayInchiKey =
                        pubchem.inchikey || tcmsp.inchikey;
                      const admeOk = passesFilter(tcmsp.ob, tcmsp.dl);
                      const smilesOk = Boolean(displaySmiles);
                      const pendingModes = getPendingBioTransformerModes(
                        metabolism
                      );
                      const canRunOne =
                        admeOk &&
                        smilesOk &&
                        !anyEnrichmentLoading &&
                        pendingModes.length > 0;
                      const metaboliteCount = metabolism?.metabolites.length ?? 0;
                      const actionLabel = bioTransformerActionLabel(row);
                      const admetMoleculeCount = admet?.molecules.length ?? 0;
                      const stpMoleculeCount = swissTarget?.molecules.length ?? 0;
                      const stpHitCount =
                        swissTarget?.molecules.reduce(
                          (sum, item) => sum + item.targets.length,
                          0
                        ) ?? 0;
                      const uniprotCount =
                        collectUniqueUniprotIdsFromRecord(row).length;
                      const canRunAdmet = smilesOk && !anyEnrichmentLoading;
                      const canRunStp = smilesOk && !anyEnrichmentLoading;
                      const canRunString =
                        uniprotCount > 0 && !anyEnrichmentLoading;
                      const canRunDisease =
                        uniprotCount > 0 && !anyEnrichmentLoading;
                      const canRunPharm =
                        canRunPathwayAnalysis(row) && !anyEnrichmentLoading;
                      const pipelineDone = isPipelineComplete(row);
                      const canRunPipeline =
                        admeOk && smilesOk && !anyEnrichmentLoading && !pipelineDone;
                      const actionCentered =
                        admeOk || smilesOk || uniprotCount > 0;

                      return (
                        <tr
                          key={`${tcmsp.moleculeId}-${idx}`}
                          onClick={() => setSelectedRecord(row)}
                          className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        >
                          <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px]">
                            <div className="font-semibold text-slate-800 dark:text-slate-200">
                              {tcmsp.molId || tcmsp.moleculeId || "—"}
                            </div>
                            {tcmsp.molId &&
                              tcmsp.moleculeId &&
                              tcmsp.molId !== tcmsp.moleculeId && (
                                <div className="text-[10px] text-slate-400">
                                  ID: {tcmsp.moleculeId}
                                </div>
                              )}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="whitespace-nowrap font-medium text-slate-900 dark:text-slate-100">
                              {tcmsp.moleculeName}
                            </div>
                            {tcmsp.synonyms.length > 0 && (
                              <div
                                className="max-w-60 truncate text-[11px] text-slate-500"
                                title={tcmsp.synonyms.join(" | ")}
                              >
                                {tcmsp.synonyms.slice(0, 3).join(" | ")}
                              </div>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono">
                            {formatMetric(tcmsp.ob)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono">
                            {formatMetric(tcmsp.dl)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono">
                            {formatMetric(tcmsp.mw)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 font-mono">
                            {pubchem.cid ? (
                              <a
                                href={`https://pubchem.ncbi.nlm.nih.gov/compound/${pubchem.cid}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="font-semibold text-teal-700 underline decoration-teal-400/50 hover:text-teal-900 dark:text-teal-400"
                              >
                                {pubchem.cid}
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="max-w-50 truncate px-3 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                            {displaySmiles || "—"}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                            {displayInchiKey || "—"}
                          </td>
                          <td
                            className={`whitespace-nowrap px-3 py-2.5 ${
                              actionCentered ? "text-center" : "text-left"
                            }`}
                          >
                            <div
                              className={`inline-flex items-center gap-1.5 ${
                                actionCentered ? "justify-center" : "justify-start"
                              }`}
                            >
                              {admeOk && smilesOk ? (
                                <button
                                  type="button"
                                  disabled={!canRunPipeline}
                                  title={
                                    pipelineDone
                                      ? "Pipeline done (BioTF → ADMETlab ∥ STP→…→Pharm)"
                                      : "Pipeline: BioTransformer → ADMETlab ∥ (STP→UniProt→STRING∥Disease→Pharm)"
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleRunPipelineOne(row);
                                  }}
                                  className="rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {pipelineDone ? "Tổng ✓" : "Tổng"}
                                </button>
                              ) : null}
                              {admeOk ? (
                                <button
                                  type="button"
                                  disabled={!canRunOne}
                                  title={
                                    !smilesOk
                                      ? "Missing SMILES"
                                      : pendingModes.length === 0
                                        ? `${metaboliteCount} metabolites · finished`
                                        : metabolism
                                          ? `Continue pending: ${pendingModes.join(", ")}`
                                          : "Run BioTransformer for this compound only"
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleRunBioTransformerOne(row);
                                  }}
                                  className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {actionLabel}
                                </button>
                              ) : null}
                              {smilesOk ? (
                                <button
                                  type="button"
                                  disabled={!canRunAdmet}
                                  title={
                                    admet
                                      ? `ADMETlab done (${admetMoleculeCount} structure(s)). Click to re-run parent + metabolites.`
                                      : "ADMETlab 3.0: parent SMILES + metabolites (if any)"
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleRunAdmetOne(row);
                                  }}
                                  className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {admet ? "ADMET ✓" : "ADMET"}
                                </button>
                              ) : null}
                              {smilesOk ? (
                                <button
                                  type="button"
                                  disabled={!canRunStp}
                                  title={
                                    swissTarget
                                      ? `STP done (${stpMoleculeCount} structure(s), ${stpHitCount} targets). Click to re-run.`
                                      : `SwissTargetPrediction (${STP_ORGANISM.replace("_", " ")}, probability ≥ ${STP_MIN_PROBABILITY}): parent + metabolites`
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleRunStpOne(row);
                                  }}
                                  className="rounded bg-violet-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {swissTarget ? "STP ✓" : "STP"}
                                </button>
                              ) : null}
                              {uniprotCount > 0 ? (
                                <button
                                  type="button"
                                  disabled={!canRunString}
                                  title={
                                    stringMapping
                                      ? `STRING done (${stringMapping.mappings.length} UniProt → preferredName). Click to re-run.`
                                      : `STRING D7.1: map ${uniprotCount} UniProt ID(s) → preferredName`
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleRunStringOne(row);
                                  }}
                                  className="rounded bg-sky-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {stringMapping ? "STRING ✓" : "STRING"}
                                </button>
                              ) : null}
                              {uniprotCount > 0 ? (
                                <button
                                  type="button"
                                  disabled={!canRunDisease}
                                  title={
                                    diseaseTargets
                                      ? `Disease targets done (${diseaseTargets.targets.length} UniProt). Click to re-run.`
                                      : `B8.1: Open Targets + TTD for ${uniprotCount} UniProt ID(s)`
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleRunDiseaseOne(row);
                                  }}
                                  className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {diseaseTargets ? "Disease ✓" : "Disease"}
                                </button>
                              ) : null}
                              {canRunPathwayAnalysis(row) ? (
                                <button
                                  type="button"
                                  disabled={!canRunPharm}
                                  title={
                                    pathwayAnalysis
                                      ? `Pharm done: B9.1 ${pathwayAnalysis.sharedTargets.sharedCount} shared · B11.1 ${pathwayAnalysis.pharmacology.effects.length} effects. Click to re-run.`
                                      : "B9.1 ∩ → B10 STRING enrichment → B11.1 pharmacology"
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleRunPharmOne(row);
                                  }}
                                  className="rounded bg-fuchsia-600 px-1.5 py-0.5 text-[10px] font-semibold leading-tight text-white hover:bg-fuchsia-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {pathwayAnalysis ? "Pharm ✓" : "Pharm"}
                                </button>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Selected Record Inspector Modal */}
        {selectedRecord && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setSelectedRecord(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-3 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-semibold">
                    {selectedRecord.tcmsp.moleculeName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Herb: {selectedRecord.tcmsp.herbName} · Molecule ID:{" "}
                    <code>{selectedRecord.tcmsp.moleculeId}</code>
                    {selectedRecord.tcmsp.molId
                      ? ` · MOL_ID: ${selectedRecord.tcmsp.molId}`
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={
                      anyEnrichmentLoading ||
                      !passesFilter(
                        selectedRecord.tcmsp.ob,
                        selectedRecord.tcmsp.dl
                      ) ||
                      !(
                        selectedRecord.pubchem.smiles ||
                        selectedRecord.tcmsp.smiles ||
                        selectedRecord.pubchem.connectivitySmiles
                      ) ||
                      isPipelineComplete(selectedRecord)
                    }
                    onClick={() => void handleRunPipelineOne(selectedRecord)}
                    title="BioTransformer → ADMETlab ∥ (STP→UniProt→STRING∥Disease→Pharm)"
                    className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isPipelineComplete(selectedRecord)
                      ? "Pipeline Done"
                      : "Run Tổng"}
                  </button>
                  <button
                    type="button"
                    disabled={
                      anyEnrichmentLoading ||
                      getPendingBioTransformerModes(selectedRecord.metabolism)
                        .length === 0
                    }
                    onClick={() => void handleRunBioTransformerOne(selectedRecord)}
                    className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {(() => {
                      const label = bioTransformerActionLabel(selectedRecord);
                      if (label === "Done") return "BioTransformer Done";
                      if (label === "Continue") return "Continue BioTransformer";
                      return "Run BioTransformer";
                    })()}
                  </button>
                  <button
                    type="button"
                    disabled={
                      anyEnrichmentLoading ||
                      collectAdmetMoleculesFromRecord(selectedRecord).length ===
                        0
                    }
                    onClick={() => void handleRunAdmetOne(selectedRecord)}
                    className="rounded-md bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
                  >
                    {selectedRecord.admet ? "Re-run ADMET" : "Run ADMET"}
                  </button>
                  <button
                    type="button"
                    disabled={
                      anyEnrichmentLoading ||
                      collectSwissTargetMoleculesFromRecord(selectedRecord)
                        .length === 0
                    }
                    onClick={() => void handleRunStpOne(selectedRecord)}
                    className="rounded-md bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                  >
                    {selectedRecord.swissTarget ? "Re-run STP" : "Run STP"}
                  </button>
                  <button
                    type="button"
                    disabled={
                      anyEnrichmentLoading ||
                      collectUniqueUniprotIdsFromRecord(selectedRecord)
                        .length === 0
                    }
                    onClick={() => void handleRunStringOne(selectedRecord)}
                    className="rounded-md bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
                  >
                    {selectedRecord.stringMapping
                      ? "Re-run STRING"
                      : "Run STRING"}
                  </button>
                  <button
                    type="button"
                    disabled={
                      anyEnrichmentLoading ||
                      collectUniqueUniprotIdsFromRecord(selectedRecord)
                        .length === 0
                    }
                    onClick={() => void handleRunDiseaseOne(selectedRecord)}
                    className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                  >
                    {selectedRecord.diseaseTargets
                      ? "Re-run Disease"
                      : "Run Disease"}
                  </button>
                  <button
                    type="button"
                    disabled={
                      anyEnrichmentLoading ||
                      !canRunPathwayAnalysis(selectedRecord)
                    }
                    onClick={() => void handleRunPharmOne(selectedRecord)}
                    className="rounded-md bg-fuchsia-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-fuchsia-700 disabled:opacity-50"
                  >
                    {selectedRecord.pathwayAnalysis
                      ? "Re-run Pharm"
                      : "Run Pharm"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(null)}
                    className="rounded-md border border-slate-300 px-2.5 py-1 text-xs hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800">
                  <h4 className="mb-2 font-semibold text-slate-800 dark:text-slate-200">
                    TCMSP 9.0.1 Properties
                  </h4>
                  <dl className="grid grid-cols-2 gap-y-1.5">
                    <dt className="text-slate-500">OB (%)</dt>
                    <dd className="font-mono">{formatMetric(selectedRecord.tcmsp.ob)}</dd>
                    <dt className="text-slate-500">DL</dt>
                    <dd className="font-mono">{formatMetric(selectedRecord.tcmsp.dl)}</dd>
                    <dt className="text-slate-500">MW</dt>
                    <dd className="font-mono">{formatMetric(selectedRecord.tcmsp.mw)}</dd>
                    <dt className="text-slate-500">AlogP</dt>
                    <dd className="font-mono">{formatMetric(selectedRecord.tcmsp.alogp)}</dd>
                    <dt className="text-slate-500">Hdon / Hacc</dt>
                    <dd className="font-mono">
                      {formatMetric(selectedRecord.tcmsp.hdon, 0)} /{" "}
                      {formatMetric(selectedRecord.tcmsp.hacc, 0)}
                    </dd>
                    <dt className="text-slate-500">Caco-2 / BBB</dt>
                    <dd className="font-mono">
                      {formatMetric(selectedRecord.tcmsp.caco2)} /{" "}
                      {formatMetric(selectedRecord.tcmsp.bbb)}
                    </dd>
                    <dt className="text-slate-500">TPSA / RBN / HL</dt>
                    <dd className="font-mono">
                      {formatMetric(selectedRecord.tcmsp.tpsa)} /{" "}
                      {formatMetric(selectedRecord.tcmsp.rbn, 0)} /{" "}
                      {formatMetric(selectedRecord.tcmsp.halflife)}
                    </dd>
                    <dt className="text-slate-500">CAS</dt>
                    <dd className="font-mono">{selectedRecord.tcmsp.cas || "—"}</dd>
                  </dl>
                </div>

                <div className="rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800">
                  <h4 className="mb-2 font-semibold text-slate-800 dark:text-slate-200">
                    PubChem PUG REST Verification
                  </h4>
                  <dl className="space-y-1.5">
                    <div>
                      <dt className="text-slate-500">CID &amp; Query</dt>
                      <dd className="font-mono">
                        {selectedRecord.pubchem.cid ?? "—"} (via{" "}
                        {selectedRecord.pubchem.queryMethod}
                        {selectedRecord.pubchem.queryValue
                          ? `: ${selectedRecord.pubchem.queryValue}`
                          : ""}
                        )
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Validation</dt>
                      <dd>{selectedRecord.pubchem.validationNotes}</dd>
                    </div>
                    {selectedRecord.pubchem.candidateCids.length > 1 && (
                      <div>
                        <dt className="text-slate-500">Candidate CIDs</dt>
                        <dd className="font-mono">
                          {selectedRecord.pubchem.candidateCids.join(", ")}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-slate-500">Formula / PubChem MW</dt>
                      <dd className="font-mono">
                        {selectedRecord.pubchem.molecularFormula || "—"} /{" "}
                        {formatMetric(selectedRecord.pubchem.molecularWeight)}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800">
                <div>
                  <div className="text-slate-500">SMILES</div>
                  <div className="break-all font-mono text-[11px]">
                    {selectedRecord.pubchem.smiles ||
                      selectedRecord.tcmsp.smiles ||
                      "—"}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">ConnectivitySMILES</div>
                  <div className="break-all font-mono text-[11px]">
                    {selectedRecord.pubchem.connectivitySmiles || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">InChIKey</div>
                  <div className="break-all font-mono text-[11px]">
                    {selectedRecord.pubchem.inchikey ||
                      selectedRecord.tcmsp.inchikey ||
                      "—"}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">InChI</div>
                  <div className="break-all font-mono text-[11px]">
                    {selectedRecord.pubchem.inchi || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">
                    Synonyms ({selectedRecord.tcmsp.synonyms.length})
                  </div>
                  <div className="text-[11px] text-slate-700 dark:text-slate-300">
                    {selectedRecord.tcmsp.synonyms.length > 0
                      ? selectedRecord.tcmsp.synonyms.join(" | ")
                      : "—"}
                  </div>
                </div>
                {selectedRecord.metabolism && (
                  <div>
                    <div className="text-slate-500">
                      BioTransformer metabolites (
                      {selectedRecord.metabolism.metabolites.length})
                    </div>
                    <div className="mt-1 space-y-2 whitespace-pre-wrap break-all font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      {(["CYP450", "PHASEII", "HGUT"] as const).map((mode) => {
                        const smiles = selectedRecord.metabolism?.metabolites
                          .filter((m) => m.source === mode)
                          .map((m) => m.metaboliteSmiles)
                          .filter(Boolean);
                        if (!smiles || smiles.length === 0) return null;
                        return (
                          <div key={mode}>
                            <div className="font-sans font-semibold text-slate-500">
                              {mode}
                            </div>
                            {smiles.join("\n")}
                          </div>
                        );
                      })}
                      {selectedRecord.metabolism.errors.length > 0 && (
                        <div className="font-sans text-rose-600 dark:text-rose-400">
                          {selectedRecord.metabolism.errors
                            .map((err) => `${err.mode}: ${err.message}`)
                            .join("\n")}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {selectedRecord.admet && (
                  <div>
                    <div className="text-slate-500">
                      ADMETlab 3.0 ({selectedRecord.admet.molecules.length}{" "}
                      structure(s))
                    </div>
                    <div className="mt-2 space-y-3">
                      {selectedRecord.admet.molecules.map((molecule, idx) => (
                        <div
                          key={`${molecule.role}-${molecule.smiles}-${idx}`}
                          className="rounded border border-slate-200 p-2 dark:border-slate-700"
                        >
                          <div className="font-sans text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                            {molecule.role === "parent" ? "Parent" : "Metabolite"}
                            {molecule.source ? ` · ${molecule.source}` : ""}
                            {" · "}
                            {molecule.label}
                          </div>
                          <div className="mt-1 break-all font-mono text-[10px] text-slate-500">
                            {molecule.smiles}
                          </div>
                          {molecule.error ? (
                            <div className="mt-1 font-sans text-rose-600 dark:text-rose-400">
                              {molecule.error}
                            </div>
                          ) : (
                            <div className="mt-2 overflow-x-auto">
                              <table className="w-full text-left text-[10px]">
                                <thead>
                                  <tr className="text-slate-500">
                                    <th className="pr-2">Field</th>
                                    <th className="pr-2">Value</th>
                                    <th>Decision</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {ADMET_SELECTED_FIELDS.map((field) => {
                                    const endpoint = molecule.selected[field.id];
                                    return (
                                      <tr key={field.id}>
                                        <td className="pr-2 font-sans">
                                          {field.id}
                                        </td>
                                        <td className="pr-2 font-mono">
                                          {formatAdmetValue(
                                            endpoint?.value ?? null
                                          ) || "—"}
                                        </td>
                                        <td className="font-sans">
                                          {formatAdmetDecision(
                                            endpoint?.decision ?? null
                                          ) || "—"}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                  <tr>
                                    <td className="pr-2 font-sans">CYPinh</td>
                                    <td className="pr-2 font-mono" colSpan={2}>
                                      {molecule.cypInhibitors.length > 0
                                        ? molecule.cypInhibitors
                                            .map(
                                              (item) =>
                                                `${item.name}=${formatAdmetValue(item.value)}(${formatAdmetDecision(item.decision) || "-"})`
                                            )
                                            .join("; ")
                                        : "—"}
                                    </td>
                                  </tr>
                                  <tr>
                                    <td className="pr-2 font-sans">CYPsub</td>
                                    <td className="pr-2 font-mono" colSpan={2}>
                                      {molecule.cypSubstrates.length > 0
                                        ? molecule.cypSubstrates
                                            .map(
                                              (item) =>
                                                `${item.name}=${formatAdmetValue(item.value)}(${formatAdmetDecision(item.decision) || "-"})`
                                            )
                                            .join("; ")
                                        : "—"}
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {selectedRecord.swissTarget && (
                  <div>
                    <div className="text-slate-500">
                      SwissTargetPrediction (
                      {selectedRecord.swissTarget.organism.replace("_", " ")},{" "}
                      {selectedRecord.swissTarget.molecules.length} structure(s))
                    </div>
                    <div className="mt-2 space-y-3">
                      {selectedRecord.swissTarget.molecules.map(
                        (molecule, idx) => (
                          <div
                            key={`stp-${molecule.role}-${molecule.smiles}-${idx}`}
                            className="rounded border border-slate-200 p-2 dark:border-slate-700"
                          >
                            <div className="font-sans text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                              {molecule.role === "parent"
                                ? "Parent"
                                : "Metabolite"}
                              {molecule.source ? ` · ${molecule.source}` : ""}
                              {" · "}
                              {molecule.label}
                              {molecule.jobId ? ` · job ${molecule.jobId}` : ""}
                            </div>
                            <div className="mt-1 break-all font-mono text-[10px] text-slate-500">
                              {molecule.smiles}
                            </div>
                            {molecule.error ? (
                              <div className="mt-1 font-sans text-rose-600 dark:text-rose-400">
                                {molecule.error}
                              </div>
                            ) : molecule.targets.length === 0 ? (
                              <div className="mt-1 font-sans text-slate-500">
                                No targets returned
                              </div>
                            ) : (
                              <div className="mt-2 overflow-x-auto">
                                <table className="w-full text-left text-[10px]">
                                  <thead>
                                    <tr className="text-slate-500">
                                      <th className="pr-2">Target</th>
                                      <th className="pr-2">Common name</th>
                                      <th className="pr-2">Uniprot ID</th>
                                      <th className="pr-2">ChEMBL ID</th>
                                      <th className="pr-2">Target Class</th>
                                      <th className="pr-2">Probability</th>
                                      <th>Known actives (3D/2D)</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {molecule.targets.map((hit, hitIdx) => (
                                      <tr key={`${hit.uniprotId}-${hitIdx}`}>
                                        <td className="pr-2 font-sans">
                                          {hit.proteinName || "—"}
                                        </td>
                                        <td className="pr-2 font-mono">
                                          {hit.geneName || "—"}
                                        </td>
                                        <td className="pr-2 font-mono">
                                          {hit.uniprotId || "—"}
                                        </td>
                                        <td className="pr-2 font-mono">
                                          {hit.chemblId || "—"}
                                        </td>
                                        <td className="pr-2 font-sans">
                                          {hit.targetClass || "—"}
                                        </td>
                                        <td className="pr-2 font-mono">
                                          {hit.probability.toFixed(3)}
                                        </td>
                                        <td className="font-mono">
                                          {hit.knownActives || "—"}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
                {selectedRecord.stringMapping && (
                  <div>
                    <div className="text-slate-500">
                      STRING Mapping D7.1 (
                      {selectedRecord.stringMapping.mappings.length} UniProt →
                      preferredName)
                    </div>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full text-left text-[10px]">
                        <thead>
                          <tr className="text-slate-500">
                            <th className="pr-2">UniProt ID</th>
                            <th className="pr-2">preferredName</th>
                            <th className="pr-2">STRING ID</th>
                            <th>Annotation / Error</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRecord.stringMapping.mappings.map(
                            (hit, idx) => (
                              <tr key={`string-${hit.uniprotId}-${idx}`}>
                                <td className="pr-2 font-mono">
                                  {hit.uniprotId}
                                </td>
                                <td className="pr-2 font-mono font-semibold text-sky-700 dark:text-sky-300">
                                  {hit.preferredName || "—"}
                                </td>
                                <td className="pr-2 font-mono">
                                  {hit.stringId || "—"}
                                </td>
                                <td className="font-sans text-slate-600 dark:text-slate-300">
                                  {hit.error ||
                                    (hit.annotation
                                      ? `${hit.annotation.slice(0, 120)}${
                                          hit.annotation.length > 120
                                            ? "…"
                                            : ""
                                        }`
                                      : "—")}
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {selectedRecord.diseaseTargets && (
                  <div>
                    <div className="text-slate-500">
                      Disease Targets B8.1 (
                      {selectedRecord.diseaseTargets.targets.length} UniProt via
                      Open Targets + TTD)
                    </div>
                    <div className="mt-2 space-y-3">
                      {selectedRecord.diseaseTargets.targets.map(
                        (hit, idx) => (
                          <div
                            key={`disease-${hit.uniprotId}-${idx}`}
                            className="rounded border border-slate-200 p-2 dark:border-slate-700"
                          >
                            <div className="font-mono text-[11px] font-semibold">
                              {hit.uniprotId}
                              {hit.uniprotEntryName
                                ? ` · ${hit.uniprotEntryName}`
                                : ""}
                              {hit.openTargets?.approvedSymbol
                                ? ` · OT ${hit.openTargets.approvedSymbol}`
                                : ""}
                            </div>
                            {hit.error ? (
                              <div className="mt-1 font-sans text-rose-600 dark:text-rose-400">
                                {hit.error}
                              </div>
                            ) : null}
                            {hit.openTargets ? (
                              <div className="mt-1 font-sans text-[10px] text-slate-600 dark:text-slate-300">
                                Open Targets: {hit.openTargets.diseaseCount}{" "}
                                disease(s). Top:{" "}
                                {hit.openTargets.diseases
                                  .slice(0, 5)
                                  .map(
                                    (d) =>
                                      `${d.name} (${d.score.toFixed(2)})`
                                  )
                                  .join("; ") || "—"}
                              </div>
                            ) : null}
                            {hit.ttd.length > 0 ? (
                              <div className="mt-1 font-sans text-[10px] text-slate-600 dark:text-slate-300">
                                TTD:{" "}
                                {hit.ttd
                                  .map(
                                    (t) =>
                                      `${t.targetId}${
                                        t.targetName
                                          ? ` ${t.targetName}`
                                          : ""
                                      }${
                                        t.targetType
                                          ? ` [${t.targetType}]`
                                          : ""
                                      }${
                                        t.diseases.length
                                          ? ` — ${t.diseases
                                              .slice(0, 3)
                                              .map((d) => d.name)
                                              .join(", ")}`
                                          : ""
                                      }`
                                  )
                                  .join("; ")}
                              </div>
                            ) : null}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
                {selectedRecord.pathwayAnalysis && (
                  <div className="space-y-4">
                    <div>
                      <div className="text-slate-500">
                        B9.1 Shared Targets (
                        {selectedRecord.pathwayAnalysis.sharedTargets.sharedCount}{" "}
                        / herb{" "}
                        {
                          selectedRecord.pathwayAnalysis.sharedTargets
                            .herbUniprotCount
                        }{" "}
                        ∩ disease{" "}
                        {
                          selectedRecord.pathwayAnalysis.sharedTargets
                            .diseaseUniprotCount
                        }
                        )
                      </div>
                      <div className="mt-2 overflow-x-auto">
                        <table className="w-full text-left text-[10px]">
                          <thead>
                            <tr className="text-slate-500">
                              <th className="pr-2">UniProt</th>
                              <th className="pr-2">preferredName</th>
                              <th className="pr-2">STP p</th>
                              <th>Diseases</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedRecord.pathwayAnalysis.sharedTargets.proteins
                              .slice(0, 30)
                              .map((p) => (
                                <tr key={`shared-${p.uniprotId}`}>
                                  <td className="pr-2 font-mono">
                                    {p.uniprotId}
                                  </td>
                                  <td className="pr-2 font-mono">
                                    {p.preferredName || "—"}
                                  </td>
                                  <td className="pr-2 font-mono">
                                    {p.maxStpProbability?.toFixed(3) ?? "—"}
                                  </td>
                                  <td className="font-sans text-slate-600 dark:text-slate-300">
                                    {p.diseaseNames.slice(0, 3).join("; ") ||
                                      "—"}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <div className="text-slate-500">
                        B10 STRING Enrichment (mapped{" "}
                        {selectedRecord.pathwayAnalysis.enrichment.mappedCount}/
                        {
                          selectedRecord.pathwayAnalysis.enrichment
                            .inputUniprotIds.length
                        }
                        )
                      </div>
                      <div className="mt-2 space-y-2">
                        {selectedRecord.pathwayAnalysis.enrichment.categories.map(
                          (cat) => (
                            <div
                              key={cat.category}
                              className="rounded border border-slate-200 p-2 dark:border-slate-700"
                            >
                              <div className="font-sans text-[11px] font-semibold">
                                {cat.label}: {cat.termCount} term(s)
                              </div>
                              <div className="mt-1 font-sans text-[10px] text-slate-600 dark:text-slate-300">
                                {cat.terms.slice(0, 5).map((t) => (
                                  <div key={`${cat.category}-${t.term}`}>
                                    {t.term} — {t.description} (FDR{" "}
                                    {t.fdr.toExponential(2)}, n=
                                    {t.numberOfGenes})
                                  </div>
                                ))}
                                {cat.termCount === 0 ? "No significant terms" : null}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      {(() => {
                        const pa = selectedRecord.pathwayAnalysis!;
                        const pharmacology = resolvePharmacologyFromEvidence({
                          shared: pa.sharedTargets,
                          enrichment: pa.enrichment,
                          swissTarget: selectedRecord.swissTarget,
                          moleculeLabel:
                            selectedRecord.tcmsp.molId ||
                            selectedRecord.tcmsp.moleculeName ||
                            "compound",
                          stored: pa.pharmacology,
                        });
                        return (
                          <>
                            <div className="text-slate-500">
                              STRING enrichment terms (raw API) —{" "}
                              {pharmacology.effects.length} term(s)
                            </div>
                            <div className="mt-2 rounded border border-fuchsia-200 bg-fuchsia-50 p-2 text-[11px] text-slate-700 dark:border-fuchsia-900 dark:bg-fuchsia-950/30 dark:text-slate-200">
                              {summarizePharmacologyEffects(pharmacology)}
                            </div>
                            <div className="mt-3 space-y-3">
                              {pharmacology.effects.slice(0, 12).map((effect, idx) => (
                                <article
                                  key={`pharm-card-${idx}-${effect.termId || effect.effectName}`}
                                  className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-700 dark:bg-slate-950/40"
                                >
                                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <span className="text-[10px] font-semibold uppercase tracking-wide text-fuchsia-700 dark:text-fuchsia-300">
                                      {effect.effectGroup}
                                    </span>
                                    <span className="font-mono text-[10px] text-slate-500">
                                      {formatPharmacologyMetricsLine(effect)}
                                    </span>
                                  </div>

                                  <dl className="mt-3 space-y-2.5 text-[12px]">
                                    <div>
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        Compound
                                      </dt>
                                      <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                                        {formatPharmacologyCompoundLine(
                                          effect,
                                          selectedRecord.tcmsp.moleculeName
                                        )}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        Predicted target proteins
                                      </dt>
                                      <dd className="mt-0.5 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                                        {formatPharmacologyTargetLine(effect)}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        Pathway / Biological Process
                                      </dt>
                                      <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                                        {formatPharmacologyPathwayLine(effect)}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        Enrichment term
                                      </dt>
                                      <dd className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-50">
                                        {formatPharmacologyHypothesisLine(
                                          effect
                                        )}
                                      </dd>
                                    </div>
                                    <div>
                                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        STRING metrics
                                      </dt>
                                      <dd className="mt-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                                        {formatPharmacologyMetricsLine(effect)}
                                      </dd>
                                    </div>
                                  </dl>
                                </article>
                              ))}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
