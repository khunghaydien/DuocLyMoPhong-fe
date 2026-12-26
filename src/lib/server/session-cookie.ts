import crypto from "node:crypto";
import { cookies } from "next/headers";
import type {
  TcmspAuthMode,
  TcmspSession,
  TcmspUserProfile,
} from "../integrations/tcmsp-new";
import { DEFAULT_TCMSP_NEW_BASE_URL } from "../integrations/tcmsp-new";

const COOKIE_NAME = "tcmsp_new_session";
const MAX_COOKIE_PAYLOAD_BYTES = 3000;

interface GlobalWithSession {
  __tcmspSessionSecret?: Buffer;
  __tcmspSessionMap?: Map<string, TcmspSession>;
}

const g = globalThis as unknown as GlobalWithSession;

function getEncryptionKey(): Buffer {
  const envSecret = process.env.TCMSP_SESSION_SECRET;
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash("sha256").update(envSecret).digest();
  }
  if (!g.__tcmspSessionSecret) {
    g.__tcmspSessionSecret = crypto.randomBytes(32);
  }
  return g.__tcmspSessionSecret;
}

function getSessionMap(): Map<string, TcmspSession> {
  if (!g.__tcmspSessionMap) {
    g.__tcmspSessionMap = new Map<string, TcmspSession>();
  }
  return g.__tcmspSessionMap;
}

function encryptJson(obj: unknown): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const json = Buffer.from(JSON.stringify(obj), "utf8");
  const encrypted = Buffer.concat([cipher.update(json), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64url");
}

function decryptJson<T>(token: string): T | null {
  try {
    const raw = Buffer.from(token, "base64url");
    if (raw.length < 28) return null;
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const ciphertext = raw.subarray(28);
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    return JSON.parse(decrypted.toString("utf8")) as T;
  } catch {
    return null;
  }
}

interface StoredCookieEnvelope {
  sid: string;
  session?: TcmspSession;
}

export interface SanitizedSessionView {
  hasSession: boolean;
  authenticated: boolean;
  baseUrl: string;
  authMode: TcmspAuthMode;
  user: TcmspUserProfile | null;
  authenticatedAt: string | null;
}

export function sanitizeSessionForClient(
  session: TcmspSession | null
): SanitizedSessionView {
  if (!session) {
    return {
      hasSession: false,
      authenticated: false,
      baseUrl: DEFAULT_TCMSP_NEW_BASE_URL,
      authMode: "none",
      user: null,
      authenticatedAt: null,
    };
  }
  return {
    hasSession: true,
    authenticated:
      session.authMode !== "none" &&
      Boolean(session.accessToken || session.sessionCookies),
    baseUrl: session.baseUrl,
    authMode: session.authMode,
    user: session.user ?? null,
    authenticatedAt: session.authenticatedAt ?? null,
  };
}

export async function readServerSession(): Promise<TcmspSession | null> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(COOKIE_NAME)?.value;
  if (!rawCookie) return null;

  const envelope = decryptJson<StoredCookieEnvelope>(rawCookie);
  if (!envelope?.sid) return null;

  const memSession = getSessionMap().get(envelope.sid);
  if (memSession) return memSession;

  if (envelope.session) {
    getSessionMap().set(envelope.sid, envelope.session);
    return envelope.session;
  }

  return null;
}

export async function writeServerSession(session: TcmspSession): Promise<void> {
  const cookieStore = await cookies();
  const sid = crypto.randomUUID();
  getSessionMap().set(sid, session);

  let payload = encryptJson({ sid, session } satisfies StoredCookieEnvelope);
  if (Buffer.byteLength(payload, "utf8") > MAX_COOKIE_PAYLOAD_BYTES) {
    payload = encryptJson({ sid } satisfies StoredCookieEnvelope);
  }

  cookieStore.set(COOKIE_NAME, payload, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24,
  });
}

export async function clearServerSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(COOKIE_NAME)?.value;
  if (rawCookie) {
    const envelope = decryptJson<StoredCookieEnvelope>(rawCookie);
    if (envelope?.sid) {
      getSessionMap().delete(envelope.sid);
    }
  }
  cookieStore.delete(COOKIE_NAME);
}
