import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import zlib from "node:zlib";
import { buildHerbExportWorkbook } from "../export/xlsx";
import { passesFilter } from "../integrations/adme";
import {
  extractQueryIdFromRedirect,
  joinMetaboliteField,
} from "../integrations/biotransformer";
import { validatePubChemCandidates } from "../integrations/pubchem/client";
import {
  TCMSP_NEW_ENDPOINTS,
  authenticate,
  buildTcmspHerbPageUrl,
  parseHerbEnNameInput,
  findExactHerbMatch,
  getHerbDetails,
  getHerbIngredients,
  normalizeIngredientData,
  resolveTcmspNewBaseUrl,
  searchHerb,
  testConnection,
} from "../integrations/tcmsp-new/index";
import { encryptPasswordWithRsaOaep } from "../integrations/tcmsp-new/crypto";

test("passesFilter uses OB ≥ 20% and DL ≥ 0.1 thresholds", () => {
  assert.equal(passesFilter(20, 0.1), true);
  assert.equal(passesFilter(41.88, 0.24), true);
  assert.equal(passesFilter(19.9, 0.24), false);
  assert.equal(passesFilter(40, 0.09), false);
  assert.equal(passesFilter(null, 0.24), false);
  assert.equal(passesFilter(40, null), false);
});

test("extractQueryIdFromRedirect reads BioTransformer 302 Location ids", () => {
  assert.equal(
    extractQueryIdFromRedirect("https://biotransformer.ca/queries/369910/status"),
    "369910"
  );
  assert.equal(
    extractQueryIdFromRedirect("/queries/42/status"),
    "42"
  );
  assert.equal(extractQueryIdFromRedirect(null), null);
});

test("joinMetaboliteField keeps multiple metabolite SMILES as Excel newlines", () => {
  const joined = joinMetaboliteField(
    [
      {
        parentCompoundId: "MOL1",
        parentCompoundName: "parent",
        parentSmiles: "C",
        metaboliteSmiles: "CO",
        metaboliteName: "m1",
        transformationType: "oxidation",
        enzyme: "CYP3A4",
        source: "CYP450",
        raw: {},
      },
      {
        parentCompoundId: "MOL1",
        parentCompoundName: "parent",
        parentSmiles: "C",
        metaboliteSmiles: "CCO",
        metaboliteName: "m2",
        transformationType: "hydroxylation",
        enzyme: "CYP2D6",
        source: "CYP450",
        raw: {},
      },
      {
        parentCompoundId: "MOL1",
        parentCompoundName: "parent",
        parentSmiles: "C",
        metaboliteSmiles: "CC(=O)O",
        metaboliteName: "m3",
        transformationType: null,
        enzyme: null,
        source: "HGUT",
        raw: {},
      },
    ],
    "CYP450",
    "metaboliteSmiles"
  );

  assert.equal(joined, "CO\nCCO");
  assert.equal(
    joinMetaboliteField(
      [
        {
          parentCompoundId: "MOL1",
          parentCompoundName: "parent",
          parentSmiles: "C",
          metaboliteSmiles: "CO",
          metaboliteName: null,
          transformationType: null,
          enzyme: null,
          source: "CYP450",
          raw: {},
        },
        {
          parentCompoundId: "MOL1",
          parentCompoundName: "parent",
          parentSmiles: "C",
          metaboliteSmiles: "CC(=O)O",
          metaboliteName: null,
          transformationType: null,
          enzyme: null,
          source: "HGUT",
          raw: {},
        },
      ],
      "ALL",
      "metaboliteSmiles"
    ),
    "CO\nCC(=O)O"
  );
});

test("resolveTcmspNewBaseUrl enforces TCMSP 9.0.1 and blocks old.tcmsp-e.com", () => {
  assert.deepEqual(resolveTcmspNewBaseUrl(""), {
    baseUrl: "https://next.tcmsp-e.com",
    redirectedFromPortal: false,
  });

  assert.deepEqual(resolveTcmspNewBaseUrl("https://www.tcmsp-e.com/"), {
    baseUrl: "https://next.tcmsp-e.com",
    redirectedFromPortal: true,
  });

  assert.throws(
    () => resolveTcmspNewBaseUrl("https://old.tcmsp-e.com/tcmsp.php"),
    /Legacy TCMSP 2\.3/
  );
});

test("buildTcmspHerbPageUrl encodes the English herb name with URLSearchParams", () => {
  const url = new URL(
    buildTcmspHerbPageUrl(
      "https://next.tcmsp-e.com",
      "A. Dahurica (Fisch.) Benth. Et Hook"
    )
  );

  assert.equal(url.origin, "https://next.tcmsp-e.com");
  assert.equal(url.pathname, "/herb");
  assert.equal(
    url.searchParams.get("herbEnName"),
    "A. Dahurica (Fisch.) Benth. Et Hook"
  );
});

test("parseHerbEnNameInput reads herbEnName from a TCMSP herb page URL", () => {
  assert.equal(
    parseHerbEnNameInput(
      "https://next.tcmsp-e.com/herb?herbEnName=A.+Dahurica+(Fisch.)+Benth.+Et+Hook"
    ),
    "A. Dahurica (Fisch.) Benth. Et Hook"
  );
  assert.equal(
    parseHerbEnNameInput("A. Dahurica (Fisch.) Benth. Et Hook"),
    "A. Dahurica (Fisch.) Benth. Et Hook"
  );
});

test("findExactHerbMatch selects only a single exact name and leaves ambiguous results for confirmation", () => {
  const herb = {
    herbId: "55",
    numericId: 55,
    herbCode: null,
    herbName: "Angelica dahurica",
    herbCnName: "白芷",
    herbEnName: "Angelica dahurica",
    latinName: null,
    pinyinName: null,
    raw: {},
  };

  assert.equal(findExactHerbMatch([herb], " angelica   dahurica "), herb);
  assert.equal(findExactHerbMatch([herb], "A. Dahurica (Fisch.) Benth. Et Hook"), null);
  assert.equal(findExactHerbMatch([herb, { ...herb, herbId: "56" }], "Angelica dahurica"), null);
  assert.equal(findExactHerbMatch([], "Angelica dahurica"), null);
});

test("encryptPasswordWithRsaOaep encrypts using RSA-OAEP SHA-256", () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  const cipherBase64 = encryptPasswordWithRsaOaep(publicKey, "s3cr3t-p@ss");
  const plain = crypto
    .privateDecrypt(
      {
        key: privateKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      Buffer.from(cipherBase64, "base64")
    )
    .toString("utf8");

  assert.equal(plain, "s3cr3t-p@ss");
});

test("normalizeIngredientData maps TCMSP 9.0.1 fields and splits pipe synonyms", () => {
  const normalized = normalizeIngredientData(
    {
      moleculeId: 422,
      molId: "MOL000422",
      moleculeName: "kaempferol",
      moleculeSynonyms: "kaempferol | Robigenin | 3,4',5,7-Tetrahydroxyflavone",
      ob: "41.88",
      dl: 0.24,
      mw: 286.25,
      alogp: 1.77,
      hdon: 4,
      hacc: 6,
      caco2: 0.26,
      bbb: -0.55,
      fasa: 0.31,
      tpsa: 111.13,
      rbn: 1,
      halflife: 14.74,
      inchikey: "IYRMWMYZSQPJKC-UHFFFAOYSA-N",
      pubchemCid: "5280863",
      cas: "520-18-3",
      molFomula: "C15H10O6",
      canonicalSmiles: "C1=CC(=CC=C1C2=C(C(=O)C3=C(C=C(C=C3O2)O)O)O)O",
      customScore: 99.1,
    },
    {
      herbId: "371",
      herbName: "Astragali Radix",
      herbCnName: "黄芪",
      latinName: "Astragalus membranaceus",
    },
    ["Swertish"],
    "https://next.tcmsp-e.com"
  );

  assert.equal(normalized.herbId, "371");
  assert.equal(normalized.herbCnName, "黄芪");
  assert.equal(normalized.molId, "MOL000422");
  assert.equal(normalized.ob, 41.88);
  assert.equal(normalized.dl, 0.24);
  assert.equal(normalized.mw, 286.25);
  assert.deepEqual(normalized.synonyms, [
    "kaempferol",
    "Robigenin",
    "3,4',5,7-Tetrahydroxyflavone",
    "Swertish",
  ]);
  assert.equal(
    normalized.structurePngUrl,
    "https://next.tcmsp-e.com/api/v1/static/png/MOL000422.png"
  );
  assert.equal(normalized.additionalProperties.customScore, 99.1);
  assert.equal(normalized.raw.moleculeName, "kaempferol");
  assert.equal(normalized.formula, "C15H10O6");
  assert.equal(
    normalized.smiles,
    "C1=CC(=CC=C1C2=C(C(=O)C3=C(C=C(C=C3O2)O)O)O)O"
  );
});

test("normalizeIngredientData preserves original TCMSP fields and maps common labels", () => {
  const raw = {
    MOL_ID: "MOL000422",
    "Molecule Name": "kaempferol",
    OB: "41.88",
    DL: "0.24",
    "Molecular Weight": "286.25",
    ExtraProperty: { source: "TCMSP" },
  };
  const normalized = normalizeIngredientData(raw);

  assert.equal(normalized.molId, "MOL000422");
  assert.equal(normalized.moleculeName, "kaempferol");
  assert.equal(normalized.ob, 41.88);
  assert.equal(normalized.dl, 0.24);
  assert.equal(normalized.mw, 286.25);
  assert.equal(normalized.raw, raw);
});

test("getHerbDetails rejects a response that does not contain the requested ID", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () =>
    Response.json({
      code: "0000",
      data: {
        data: [{ herbId: 56, herbName: "Different herb" }],
      },
    })) as typeof fetch;

  try {
    const herb = await getHerbDetails("55", {
      baseUrl: "https://next.tcmsp-e.com",
      authMode: "none",
      deviceId: "test-device",
    });
    assert.equal(herb, null);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("validatePubChemCandidates flags ambiguous multi-CID results and disambiguates by InChIKey", () => {
  const baseIngredient = normalizeIngredientData(
    {
      moleculeId: 10,
      moleculeName: "quercetin",
      mw: 302.24,
      inchikey: "REFJWTPEDVJJIY-UHFFFAOYSA-N",
    },
    { herbId: "1", herbName: "Test Herb" }
  );

  const disambiguated = validatePubChemCandidates(
    [
      {
        cid: 999999,
        smiles: "C1=CC=CC=C1",
        connectivitySmiles: "C1=CC=CC=C1",
        inchi: "InChI=1S/other",
        inchikey: "OTHERKEY-UHFFFAOYSA-N",
        molecularFormula: "C6H6",
        molecularWeight: 78.11,
        iupacName: "benzene",
      },
      {
        cid: 5280343,
        smiles: "O=C1C(O)=C(C2=CC(O)=C(O)C=C2)OC3=CC(O)=CC(O)=C13",
        connectivitySmiles: "C1=CC(=C(C=C1C2=C(C(=O)C3=C(C=C(C=C3O2)O)O)O)O)O",
        inchi: "InChI=1S/C15H10O7/...",
        inchikey: "REFJWTPEDVJJIY-UHFFFAOYSA-N",
        molecularFormula: "C15H10O7",
        molecularWeight: 302.23,
        iupacName: "quercetin",
      },
    ],
    baseIngredient,
    "name",
    "quercetin"
  );

  assert.equal(disambiguated.cid, 5280343);
  assert.equal(disambiguated.ambiguous, false);
  assert.equal(disambiguated.validationStatus, "verified_name_match");

  const ambiguousNoInchi = validatePubChemCandidates(
    [
      {
        cid: 1001,
        smiles: "CCC",
        connectivitySmiles: "CCC",
        inchi: null,
        inchikey: "AAA-UHFFFAOYSA-N",
        molecularFormula: "C3H8",
        molecularWeight: 44.1,
        iupacName: "propane",
      },
      {
        cid: 1002,
        smiles: "CCCC",
        connectivitySmiles: "CCCC",
        inchi: null,
        inchikey: "BBB-UHFFFAOYSA-N",
        molecularFormula: "C4H10",
        molecularWeight: 58.12,
        iupacName: "butane",
      },
    ],
    normalizeIngredientData({ moleculeId: 2, moleculeName: "alkane" }),
    "name",
    "alkane"
  );

  assert.equal(ambiguousNoInchi.ambiguous, true);
  assert.equal(ambiguousNoInchi.validationStatus, "ambiguous_multiple_cids");
});

test("buildHerbExportWorkbook produces a valid XLSX ZIP with expected XML sheets", () => {
  const ingredient = normalizeIngredientData(
    {
      moleculeId: 98,
      molId: "MOL000098",
      moleculeName: "quercetin",
      ob: 46.43,
      dl: 0.28,
      mw: 302.25,
    },
    { herbId: "12", herbName: "Ginkgo", herbCnName: "银杏叶" }
  );

  const buffer = buildHerbExportWorkbook({
    baseUrl: "https://next.tcmsp-e.com",
    searchQuery: "Ginkgo",
    herb: {
      herbId: "12",
      numericId: 12,
      herbCode: "H012",
      herbName: "Ginkgo",
      herbCnName: "银杏叶",
      herbEnName: "Ginkgo",
      latinName: "Ginkgo biloba",
      pinyinName: "Yinxingye",
      raw: {},
    },
    records: [
      {
        tcmsp: ingredient,
        pubchem: {
          matched: true,
          cid: 5280343,
          smiles: "C1=CC(=C(C=C1C2=C(C(=O)C3=C(C=C(C=C3O2)O)O)O)O)O",
          connectivitySmiles: "C1=CC(=C(C=C1C2=C(C(=O)C3=C(C=C(C=C3O2)O)O)O)O)O",
          inchi: "InChI=1S/C15H10O7/...",
          inchikey: "REFJWTPEDVJJIY-UHFFFAOYSA-N",
          molecularFormula: "C15H10O7",
          molecularWeight: 302.23,
          iupacName: "quercetin",
          queryMethod: "name",
          queryValue: "quercetin",
          ambiguous: false,
          candidateCount: 1,
          candidateCids: [5280343],
          validationStatus: "verified_name_match",
          validationNotes: "Matched cleanly.",
        },
        metabolism: {
          metabolites: [
            {
              parentCompoundId: "MOL000098",
              parentCompoundName: "quercetin",
              parentSmiles: "C1=CC(=C(C=C1C2=C(C(=O)C3=C(C=C(C=C3O2)O)O)O)O)O",
              metaboliteSmiles: "CO",
              metaboliteName: "met-a",
              transformationType: "oxidation",
              enzyme: "CYP3A4",
              source: "CYP450",
              raw: {},
            },
            {
              parentCompoundId: "MOL000098",
              parentCompoundName: "quercetin",
              parentSmiles: "C1=CC(=C(C=C1C2=C(C(=O)C3=C(C=C(C=C3O2)O)O)O)O)O",
              metaboliteSmiles: "CCO",
              metaboliteName: "met-b",
              transformationType: "hydroxylation",
              enzyme: "CYP2D6",
              source: "CYP450",
              raw: {},
            },
          ],
          errors: [],
          completedAt: "2026-12-12T00:00:00.000Z",
        },
      },
    ],
  });

  // Verify ZIP local header signature PK\x03\x04 and EOCD signature PK\x05\x06
  assert.equal(buffer.subarray(0, 4).toString("hex"), "504b0304");
  assert.ok(buffer.includes(Buffer.from("xl/worksheets/sheet1.xml")));
  assert.ok(buffer.includes(Buffer.from("xl/worksheets/sheet2.xml")));
  assert.ok(buffer.includes(Buffer.from("[Content_Types].xml")));

  // Decompress first entry ([Content_Types].xml) to verify deflate stream validity
  const nameLen = buffer.readUInt16LE(26);
  const compSize = buffer.readUInt32LE(18);
  const dataStart = 30 + nameLen;
  const inflated = zlib
    .inflateRawSync(buffer.subarray(dataStart, dataStart + compSize))
    .toString("utf8");
  assert.match(inflated, /sheet1\.xml/);

  // Walk ZIP local entries until the ingredients worksheet and confirm newline metabolites.
  let cursor = 0;
  let ingredientsXml = "";
  while (cursor + 30 < buffer.length) {
    if (buffer.readUInt32LE(cursor) !== 0x04034b50) break;
    const entryNameLen = buffer.readUInt16LE(cursor + 26);
    const entryCompSize = buffer.readUInt32LE(cursor + 18);
    const entryDataStart = cursor + 30 + entryNameLen;
    const entryName = buffer
      .subarray(cursor + 30, cursor + 30 + entryNameLen)
      .toString("utf8");
    if (entryName === "xl/worksheets/sheet1.xml") {
      ingredientsXml = zlib
        .inflateRawSync(
          buffer.subarray(entryDataStart, entryDataStart + entryCompSize)
        )
        .toString("utf8");
      break;
    }
    cursor = entryDataStart + entryCompSize;
  }

  assert.match(ingredientsXml, /CYP450 Metabolite SMILES/);
  assert.match(ingredientsXml, /CO\nCCO/);
});

test("TCMSP 9.0.1 adapter calls expected endpoints for auth, search, and ingredients", async () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  const calls: Array<{ url: string; method: string; auth?: string; body?: unknown }> = [];
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method || "GET";
    const headers = (init?.headers || {}) as Record<string, string>;
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url, method, auth: headers.Authorization, body });

    if (url.endsWith(TCMSP_NEW_ENDPOINTS.ums.publicKey)) {
      return Response.json({ ok: true, public_key: publicKey, key_id: "key-1" });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.ums.loginPassword)) {
      const decrypted = crypto
        .privateDecrypt(
          {
            key: privateKey,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: "sha256",
          },
          Buffer.from(String(body.password), "base64")
        )
        .toString("utf8");
      assert.equal(decrypted, "my-password");
      return Response.json({
        access_token: "jwt-token-abc",
        refresh_token: "refresh-xyz",
      });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.ums.refreshRoles)) {
      return Response.json({ ok: true });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.ums.usersMe)) {
      assert.equal(headers.Authorization, "Bearer jwt-token-abc");
      return Response.json({
        id: 7,
        username: "researcher",
        display_name: "Dr. Lin",
      });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.data.herbList)) {
      return Response.json({
        code: "0000",
        data: {
          data: [
            {
              herbId: 55,
              herbName: "Citrus Reticulata",
              herbCnName: "陈皮",
              latinName: "Citrus reticulata Blanco",
            },
          ],
        },
      });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.data.herbMolecules)) {
      return Response.json({
        code: "0000",
        data: {
          data: [
            {
              moleculeId: 101,
              moleculeCode: "MOL000101",
              moleculeName: "nobiletin",
              ob: 61.67,
              dl: 0.52,
              mw: 402.4,
            },
          ],
        },
      });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.data.moleculeDetail(101))) {
      return Response.json({
        code: "0000",
        data: {
          molId: "MOL000101",
          inchikey: "MRIAQLBITHNERQ-UHFFFAOYSA-N",
          pubchemCid: "72344",
          cas: "478-01-3",
        },
      });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.data.moleculeSynonymsList)) {
      return Response.json({
        code: "0000",
        data: {
          data: [{ moleculeSynonyms: "Nobiletin | 5,6,7,8,3',4'-Hexamethoxyflavone" }],
        },
      });
    }
    return new Response("Not Found", { status: 404 });
  }) as typeof fetch;

  try {
    const session = await authenticate({
      baseUrl: "https://next.tcmsp-e.com",
      username: "researcher",
      password: "my-password",
    });

    assert.equal(session.authMode, "credentials");
    assert.equal(session.accessToken, "jwt-token-abc");
    assert.equal(session.user?.displayName, "Dr. Lin");

    const conn = await testConnection(session);
    assert.equal(conn.connected, true);
    assert.equal(conn.authenticated, true);

    const herbs = await searchHerb("陈皮", session);
    assert.equal(herbs.length, 1);
    assert.equal(herbs[0].herbId, "55");
    assert.equal(herbs[0].herbCnName, "陈皮");

    const ingredients = await getHerbIngredients("55", session, {}, herbs[0]);
    assert.equal(ingredients.length, 1);
    assert.equal(ingredients[0].molId, "MOL000101");
    assert.equal(ingredients[0].pubchemCid, "72344");
    assert.equal(ingredients[0].inchikey, "MRIAQLBITHNERQ-UHFFFAOYSA-N");
    assert.deepEqual(ingredients[0].synonyms, [
      "Nobiletin",
      "5,6,7,8,3',4'-Hexamethoxyflavone",
    ]);

    const moleculeListCall = calls.find(
      (call) =>
        call.url.endsWith(TCMSP_NEW_ENDPOINTS.data.herbMolecules) &&
        call.method === "POST"
    );
    assert.deepEqual(moleculeListCall?.body, {
      herb_en_name: "Citrus reticulata Blanco",
    });
    const detailCall = calls.find((call) =>
      call.url.endsWith(TCMSP_NEW_ENDPOINTS.data.moleculeDetail(101))
    );
    assert.equal(detailCall?.method, "GET");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("TCMSP authenticate prefers username/password over a leftover access token", async () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  const calls: string[] = [];
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const headers = (init?.headers || {}) as Record<string, string>;
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push(url);

    if (url.endsWith(TCMSP_NEW_ENDPOINTS.ums.publicKey)) {
      return Response.json({ ok: true, public_key: publicKey, key_id: "key-1" });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.ums.loginPassword)) {
      const decrypted = crypto
        .privateDecrypt(
          {
            key: privateKey,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: "sha256",
          },
          Buffer.from(String(body.password), "base64")
        )
        .toString("utf8");
      assert.equal(body.username, "HerbalResearch2026");
      assert.equal(decrypted, "Panh1984");
      return Response.json({
        access_token: "fresh-credentials-token",
        refresh_token: "refresh-xyz",
      });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.ums.refreshRoles)) {
      return Response.json({ ok: true });
    }
    if (url.endsWith(TCMSP_NEW_ENDPOINTS.ums.usersMe)) {
      assert.equal(headers.Authorization, "Bearer fresh-credentials-token");
      return Response.json({
        id: 7,
        username: "HerbalResearch2026",
        display_name: "Herbal Research",
      });
    }
    return new Response("Not Found", { status: 404 });
  }) as typeof fetch;

  try {
    const session = await authenticate({
      baseUrl: "https://next.tcmsp-e.com",
      username: "HerbalResearch2026",
      password: "Panh1984",
      accessToken: "expired-or-stale-token",
    });

    assert.equal(session.authMode, "credentials");
    assert.equal(session.accessToken, "fresh-credentials-token");
    assert.equal(session.user?.username, "HerbalResearch2026");
    assert.equal(
      calls.some((url) => url.endsWith(TCMSP_NEW_ENDPOINTS.ums.loginPassword)),
      true
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("herb molecules are loaded by herb_en_name and MOL ids resolve to /molecules/{id}", async () => {
  const calls: Array<{ url: string; method: string; body?: unknown }> = [];
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method || "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url, method, body });

    if (url.endsWith(TCMSP_NEW_ENDPOINTS.data.herbMolecules)) {
      assert.deepEqual(body, {
        herb_en_name: "A. Dahurica (Fisch.) Benth. Et Hook",
      });
      return Response.json({
        code: "0000",
        message: "success",
        data: {
          data: [
            {
              displayName: "alpha-humulene",
              molId: "MOL000024",
              moleculeId: 24,
              moleculeName: "alpha-humulene",
              cas: null,
              ob: "22.98",
              mw: "204.39",
              inchikey: "FAMPSKZZVDUYOS-HRGUGZIWSA-N",
              pubchemCid: null,
              smiles: null,
              canonicalSmiles: null,
              molFomula: null,
            },
          ],
        },
      });
    }

    if (url.endsWith(TCMSP_NEW_ENDPOINTS.data.moleculeDetail(24))) {
      return Response.json({
        code: "0000",
        message: "success",
        data: {
          displayName: "alpha-humulene",
          molId: "MOL000024",
          moleculeId: 24,
          moleculeName: "alpha-humulene",
          cas: "6753-98-6|87-44-5",
          inchikey: "FAMPSKZZVDUYOS-HRGUGZIWSA-N",
          pubchemCid: "5281520",
          smiles: "C1=C(/C/C=C/C(C/C=C(/CC1)C)(C)C)C",
          canonicalSmiles: "CC1=CCC/C(C)=C/CC(C)(C)/C=C/C1",
          molFomula: "C15H24",
        },
      });
    }

    if (url.endsWith(TCMSP_NEW_ENDPOINTS.data.moleculeSynonymsList)) {
      return Response.json({ code: "0000", data: { data: [] } });
    }

    return new Response("Not Found", { status: 404 });
  }) as typeof fetch;

  try {
    const ingredients = await getHerbIngredients(
      "A. Dahurica (Fisch.) Benth. Et Hook",
      {
        baseUrl: "https://next.tcmsp-e.com",
        authMode: "credentials",
        accessToken: "token",
        deviceId: "test-device",
      },
      {},
      {
        herbName: "A. Dahurica (Fisch.) Benth. Et Hook",
        herbEnName: "A. Dahurica (Fisch.) Benth. Et Hook",
      }
    );

    assert.equal(ingredients.length, 1);
    assert.equal(ingredients[0].molId, "MOL000024");
    assert.equal(ingredients[0].moleculeId, "24");
    assert.equal(ingredients[0].pubchemCid, "5281520");
    assert.equal(ingredients[0].smiles, "C1=C(/C/C=C/C(C/C=C(/CC1)C)(C)C)C");
    assert.equal(ingredients[0].formula, "C15H24");
    assert.ok(
      calls.some(
        (call) =>
          call.method === "GET" &&
          call.url.endsWith(TCMSP_NEW_ENDPOINTS.data.moleculeDetail(24))
      )
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
