import { logoutSession } from "@/src/lib/integrations/tcmsp-new";
import {
  clearServerSession,
  readServerSession,
  sanitizeSessionForClient,
} from "@/src/lib/server/session-cookie";

export async function GET() {
  const session = await readServerSession();
  return Response.json({
    session: sanitizeSessionForClient(session),
  });
}

export async function DELETE() {
  const session = await readServerSession();
  if (session) {
    await logoutSession(session);
  }
  await clearServerSession();
  return Response.json({
    session: sanitizeSessionForClient(null),
  });
}
