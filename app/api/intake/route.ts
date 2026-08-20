import { env, waitUntil } from "cloudflare:workers";
import { getDb } from "../../../db";
import { intakeRequests } from "../../../db/schema";
import {
  buildIntakeEmail,
  readIntakeSubmission,
  verifyTurnstile,
} from "../../../lib/intake-server";
import { siteConfig } from "../../../site.config";

export async function POST(request: Request) {
  const parsed = await readIntakeSubmission(request);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: parsed.status });
  }

  if (parsed.value.company) {
    return Response.json({ ok: true }, { status: 202 });
  }

  if (!(await verifyTurnstile(parsed.value.turnstileToken, request))) {
    return Response.json(
      { error: "The spam check expired or could not be verified. Please try again." },
      { status: 400 },
    );
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  try {
    const db = getDb();
    await db.insert(intakeRequests).values({
      id,
      createdAt: now,
      updatedAt: now,
      status: "new",
      customerName: parsed.value.customerName,
      email: parsed.value.email,
      phone: parsed.value.phone,
      preferredContact: parsed.value.preferredContact,
      deviceType: parsed.value.deviceType,
      brand: parsed.value.brand,
      model: parsed.value.model,
      serviceType: parsed.value.serviceType,
      urgency: parsed.value.urgency,
      budget: parsed.value.budget,
      backupStatus: parsed.value.backupStatus,
      description: parsed.value.description,
    });

    const email = buildIntakeEmail(id, parsed.value);
    waitUntil(
      env.INTAKE_EMAIL.send({
        to: siteConfig.email,
        from: siteConfig.intakeSender,
        replyTo: parsed.value.email || undefined,
        subject: email.subject,
        text: email.text,
        html: email.html,
      })
        .then((result) => {
          console.log(
            JSON.stringify({
              message: "Intake email queued",
              intakeId: id,
              emailMessageId: result.messageId,
            }),
          );
        })
        .catch((error) => {
          console.error(
            JSON.stringify({
              message: "Intake email failed",
              intakeId: id,
              error: error instanceof Error ? error.message : String(error),
            }),
          );
        }),
    );

    return Response.json(
      { ok: true, reference: id.slice(0, 8).toUpperCase() },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      JSON.stringify({
        message: "Intake request could not be saved",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return Response.json(
      { error: "We could not save your request. Please try again shortly." },
      { status: 500 },
    );
  }
}
