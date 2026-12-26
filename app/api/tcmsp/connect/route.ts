import type { NextRequest } from "next/server";
import {
  TcmspApiError,
  authenticate,
  testConnection,
} from "@/src/lib/integrations/tcmsp-new";
import {
  sanitizeSessionForClient,
  writeServerSession,
} from "@/src/lib/server/session-cookie";

interface ConnectRequestBody {
  baseUrl?: string;
  username?: string;
  password?: string;
  accessToken?: string;
}

export async function POST(request: NextRequest) {
  let body: ConnectRequestBody;
  try {
    body = (await request.json()) as ConnectRequestBody;
  } catch {
    return Response.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  try {
    const session = await authenticate({
      baseUrl: body.baseUrl,
      username: body.username,
      password: body.password,
      accessToken: body.accessToken,
    });

    await writeServerSession(session);
    const testResult = await testConnection(session);

    return Response.json({
      session: sanitizeSessionForClient(session),
      testResult,
    });
  } catch (err) {
    if (err instanceof TcmspApiError) {
      const status =
        err.code === "AUTH_REQUIRED"
          ? 401
          : err.code === "PERMISSION_DENIED"
            ? 403
            : err.code === "NETWORK_ERROR"
              ? 502
              : 400;
      return Response.json(
        {
          error: err.message,
          code: err.code,
        },
        { status }
      );
    }

    return Response.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to connect to TCMSP 9.0.1.",
      },
      { status: 400 }
    );
  }
}
