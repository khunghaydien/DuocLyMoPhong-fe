import type { NextRequest } from "next/server";
import {
  resolveTcmspNewBaseUrl,
  testConnection,
} from "@/src/lib/integrations/tcmsp-new";
import { readServerSession } from "@/src/lib/server/session-cookie";

interface TestConnectionBody {
  baseUrl?: string;
  username?: string;
  password?: string;
  accessToken?: string;
  useStoredSession?: boolean;
}

export async function POST(request: NextRequest) {
  let body: TestConnectionBody = {};
  try {
    body = (await request.json()) as TestConnectionBody;
  } catch {
    // Allow empty body when testing active stored session
  }

  try {
    const hasInlineAuth = Boolean(
      body.accessToken?.trim() || (body.username?.trim() && body.password)
    );

    if (!hasInlineAuth && body.useStoredSession !== false) {
      const storedSession = await readServerSession();
      if (storedSession) {
        const { baseUrl } = resolveTcmspNewBaseUrl(
          body.baseUrl || storedSession.baseUrl
        );
        const testResult = await testConnection({
          ...storedSession,
          baseUrl,
        });
        return Response.json({ testResult });
      }
    }

    const testResult = await testConnection({
      baseUrl: body.baseUrl,
      username: body.username,
      password: body.password,
      accessToken: body.accessToken,
    });

    return Response.json({ testResult });
  } catch (err) {
    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to test TCMSP 9.0.1 connection.",
      },
      { status: 400 }
    );
  }
}
