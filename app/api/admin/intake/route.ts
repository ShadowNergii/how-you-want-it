import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { intakeRequests } from "../../../../db/schema";
import {
  INTAKE_STATUSES,
  type IntakeStatus,
} from "../../../../lib/intake";
import { siteConfig } from "../../../../site.config";

const ADMIN_EMAIL = siteConfig.email.toLowerCase();

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const requestedStatus = url.searchParams.get("status");
  const status = isIntakeStatus(requestedStatus) ? requestedStatus : null;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(intakeRequests)
      .where(status ? eq(intakeRequests.status, status) : undefined)
      .orderBy(desc(intakeRequests.createdAt))
      .limit(200);
    return Response.json({ requests: rows });
  } catch (error) {
    console.error(
      JSON.stringify({
        message: "Admin intake list failed",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return Response.json(
      { error: "The intake list is temporarily unavailable." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const id = typeof payload.id === "string" ? payload.id.trim() : "";
  const status = isIntakeStatus(payload.status) ? payload.status : null;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !status) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const db = getDb();
    const rows = await db
      .update(intakeRequests)
      .set({ status, updatedAt: new Date().toISOString() })
      .where(eq(intakeRequests.id, id))
      .returning();
    if (rows.length === 0) {
      return Response.json({ error: "Request not found" }, { status: 404 });
    }
    return Response.json({ request: rows[0] });
  } catch (error) {
    console.error(
      JSON.stringify({
        message: "Admin intake status update failed",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return Response.json(
      { error: "The status could not be updated." },
      { status: 500 },
    );
  }
}

function isAuthorizedAdmin(request: Request): boolean {
  const accessEmail = request.headers
    .get("cf-access-authenticated-user-email")
    ?.trim()
    .toLowerCase();
  const accessAssertion = request.headers.get("cf-access-jwt-assertion");
  return Boolean(accessAssertion && accessEmail === ADMIN_EMAIL);
}

function isIntakeStatus(value: unknown): value is IntakeStatus {
  return (
    typeof value === "string" &&
    INTAKE_STATUSES.includes(value as IntakeStatus)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
