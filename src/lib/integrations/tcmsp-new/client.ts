import { TcmspSession } from "./types";

export type TcmspErrorCode =
  | "AUTH_REQUIRED"
  | "PERMISSION_DENIED"
  | "NOT_FOUND"
  | "INVALID_RESPONSE"
  | "UPSTREAM_ERROR"
  | "NETWORK_ERROR";

export class TcmspApiError extends Error {
  code: TcmspErrorCode;
  statusCode?: number;
  upstreamCode?: string | number;

  constructor(
    message: string,
    code: TcmspErrorCode,
    statusCode?: number,
    upstreamCode?: string | number
  ) {
    super(message);
    this.name = "TcmspApiError";
    this.code = code;
    this.statusCode = statusCode;
    this.upstreamCode = upstreamCode;
  }
}

export interface TcmspRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  headers?: Record<string, string>;
  timeoutMs?: number;
  session?: Pick<TcmspSession, "baseUrl" | "accessToken" | "sessionCookies">;
  includeAuth?: boolean;
}

export interface TcmspHttpResult<T = unknown> {
  status: number;
  data: T;
  setCookieHeader: string | null;
}

/**
 * Extracts `name=value` cookie pairs from raw `Set-Cookie` headers so server-side
 * sessions can preserve any cookies issued by TCMSP 9.0.1 alongside Bearer tokens.
 */
export function extractCookiePairsFromHeaders(headers: Headers): string | null {
  const getSetCookie = (
    headers as Headers & { getSetCookie?: () => string[] }
  ).getSetCookie;
  const rawList =
    typeof getSetCookie === "function"
      ? getSetCookie.call(headers)
      : headers.get("set-cookie")
        ? [headers.get("set-cookie") as string]
        : [];

  const pairs = rawList
    .map((entry) => entry.split(";")[0]?.trim())
    .filter((pair): pair is string => Boolean(pair && pair.includes("=")));

  return pairs.length > 0 ? pairs.join("; ") : null;
}

export function mergeCookieStrings(
  existing?: string,
  incoming?: string | null
): string | undefined {
  const map = new Map<string, string>();
  for (const source of [existing, incoming || undefined]) {
    if (!source) continue;
    for (const part of source.split(";")) {
      const trimmed = part.trim();
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx > 0) {
        map.set(trimmed.slice(0, eqIdx).trim(), trimmed.slice(eqIdx + 1).trim());
      }
    }
  }
  if (map.size === 0) return undefined;
  return Array.from(map.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const record = payload as Record<string, unknown>;
  if (
    record.error &&
    typeof record.error === "object" &&
    "message" in record.error &&
    typeof (record.error as Record<string, unknown>).message === "string"
  ) {
    return (record.error as Record<string, unknown>).message as string;
  }
  if (typeof record.message === "string" && record.message.trim()) {
    return record.message;
  }
  if (typeof record.detail === "string" && record.detail.trim()) {
    return record.detail;
  }
  return fallback;
}

function isSuccessfulEnvelope(payload: unknown): boolean {
  if (!payload || typeof payload !== "object") return true;
  const record = payload as Record<string, unknown>;

  if (record.error && typeof record.error === "object") {
    const err = record.error as Record<string, unknown>;
    if (err.code) return false;
  }

  if ("code" in record && record.code !== undefined && record.code !== null) {
    return record.code === 200 || record.code === "0000" || record.code === 0;
  }

  return true;
}

export async function tcmspRequest<T = unknown>(
  baseUrl: string,
  path: string,
  options: TcmspRequestOptions = {}
): Promise<TcmspHttpResult<T>> {
  const {
    method = "GET",
    body,
    query,
    headers: extraHeaders,
    timeoutMs = 20_000,
    session,
    includeAuth = true,
  } = options;

  const url = new URL(path, baseUrl);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json;charset=utf-8",
    Accept: "application/json, text/plain, */*",
    ...extraHeaders,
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
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method,
      headers,
      body:
        body !== undefined && method !== "GET"
          ? JSON.stringify(body)
          : undefined,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (err) {
    clearTimeout(timer);
    const message =
      err instanceof Error && err.name === "AbortError"
        ? `Request to TCMSP timed out after ${timeoutMs}ms`
        : `Failed to reach TCMSP at ${baseUrl}`;
    throw new TcmspApiError(message, "NETWORK_ERROR");
  } finally {
    clearTimeout(timer);
  }

  const setCookieHeader = extractCookiePairsFromHeaders(response.headers);
  const rawText = await response.text();
  let parsed: unknown = null;

  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      if (!response.ok) {
        throw new TcmspApiError(
          `TCMSP returned HTTP ${response.status}`,
          response.status === 401
            ? "AUTH_REQUIRED"
            : response.status === 403
              ? "PERMISSION_DENIED"
              : "UPSTREAM_ERROR",
          response.status
        );
      }
      throw new TcmspApiError(
        "TCMSP returned a non-JSON response.",
        "INVALID_RESPONSE",
        response.status
      );
    }
  }

  if (response.status === 401) {
    throw new TcmspApiError(
      extractErrorMessage(
        parsed,
        "Authentication is required by TCMSP 9.0.1 (HTTP 401)."
      ),
      "AUTH_REQUIRED",
      401
    );
  }

  if (response.status === 403) {
    throw new TcmspApiError(
      extractErrorMessage(
        parsed,
        "Access denied or subscription/permission required by TCMSP 9.0.1 (HTTP 403)."
      ),
      "PERMISSION_DENIED",
      403
    );
  }

  if (response.status === 404) {
    throw new TcmspApiError(
      extractErrorMessage(parsed, `Endpoint or record not found: ${path}`),
      "NOT_FOUND",
      404
    );
  }

  if (!response.ok) {
    throw new TcmspApiError(
      extractErrorMessage(parsed, `TCMSP returned HTTP ${response.status}`),
      "UPSTREAM_ERROR",
      response.status
    );
  }

  if (!isSuccessfulEnvelope(parsed)) {
    const rec = parsed as Record<string, unknown>;
    const errObj =
      rec.error && typeof rec.error === "object"
        ? (rec.error as Record<string, unknown>)
        : null;
    const upstreamCode = (errObj?.code ?? rec.code) as
      | string
      | number
      | undefined;
    const msg = extractErrorMessage(parsed, "TCMSP returned an error response");
    const lower = msg.toLowerCase();
    const mappedCode: TcmspErrorCode =
      lower.includes("login required") ||
      lower.includes("unauthorized") ||
      upstreamCode === 401
        ? "AUTH_REQUIRED"
        : lower.includes("permission") ||
            lower.includes("subscription") ||
            lower.includes("membership") ||
            upstreamCode === 403
          ? "PERMISSION_DENIED"
          : "UPSTREAM_ERROR";

    throw new TcmspApiError(msg, mappedCode, response.status, upstreamCode);
  }

  return {
    status: response.status,
    data: parsed as T,
    setCookieHeader,
  };
}
