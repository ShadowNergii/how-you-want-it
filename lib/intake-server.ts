import { env } from "cloudflare:workers";
import {
  BACKUP_OPTIONS,
  BUDGET_OPTIONS,
  CONTACT_METHODS,
  DEVICE_TYPES,
  SERVICE_TYPES,
  URGENCY_OPTIONS,
  type IntakeSubmission,
} from "./intake";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BODY_BYTES = 32_768;

type ValidationResult =
  | { ok: true; value: IntakeSubmission }
  | { ok: false; error: string; status: number };

type TurnstileResponse = {
  success?: boolean;
  hostname?: string;
  action?: string;
  "error-codes"?: string[];
};

export async function readIntakeSubmission(
  request: Request,
): Promise<ValidationResult> {
  const statedLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(statedLength) && statedLength > MAX_BODY_BYTES) {
    return { ok: false, error: "That request is too large.", status: 413 };
  }

  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return { ok: false, error: "We could not read that request.", status: 400 };
  }

  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    return { ok: false, error: "That request is too large.", status: 413 };
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Please check the form and try again.", status: 400 };
  }

  if (!isRecord(payload)) {
    return { ok: false, error: "Please check the form and try again.", status: 400 };
  }

  const company = cleanString(payload.company, 100);
  if (company) {
    return {
      ok: true,
      value: {
        customerName: "Spam submission",
        email: "",
        phone: "",
        preferredContact: "Email",
        deviceType: "Other device",
        brand: "",
        model: "",
        serviceType: "Not sure yet",
        urgency: "Just researching",
        budget: "Not sure",
        backupStatus: "Not sure",
        description: "",
        turnstileToken: "honeypot",
        company,
        privacyAccepted: true,
      },
    };
  }

  const customerName = cleanString(payload.customerName, 100);
  const email = cleanString(payload.email, 254).toLowerCase();
  const phone = cleanString(payload.phone, 40);
  const brand = cleanString(payload.brand, 100);
  const model = cleanString(payload.model, 120);
  const description = cleanString(payload.description, 2_000);
  const turnstileToken = cleanString(payload.turnstileToken, 2_048);

  if (customerName.length < 2) {
    return { ok: false, error: "Please enter your name.", status: 400 };
  }
  if (!email && !phone) {
    return {
      ok: false,
      error: "Please enter an email address or phone number.",
      status: 400,
    };
  }
  if (email && !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Please enter a valid email address.", status: 400 };
  }
  if (phone && phone.replace(/\D/g, "").length < 10) {
    return { ok: false, error: "Please enter a valid phone number.", status: 400 };
  }

  const preferredContact = oneOf(payload.preferredContact, CONTACT_METHODS);
  const deviceType = oneOf(payload.deviceType, DEVICE_TYPES);
  const serviceType = oneOf(payload.serviceType, SERVICE_TYPES);
  const urgency = oneOf(payload.urgency, URGENCY_OPTIONS);
  const budget = oneOf(payload.budget, BUDGET_OPTIONS);
  const backupStatus = oneOf(payload.backupStatus, BACKUP_OPTIONS);

  if (!preferredContact || !deviceType || !serviceType || !urgency || !budget || !backupStatus) {
    return { ok: false, error: "Please complete every required field.", status: 400 };
  }
  if (preferredContact === "Email" && !email) {
    return { ok: false, error: "Email is required for email replies.", status: 400 };
  }
  if (preferredContact !== "Email" && !phone) {
    return { ok: false, error: "A phone number is required for calls or texts.", status: 400 };
  }
  if (description.length < 10) {
    return {
      ok: false,
      error: "Please add a little more detail about the device or request.",
      status: 400,
    };
  }
  if (payload.privacyAccepted !== true) {
    return { ok: false, error: "Please confirm the privacy notice.", status: 400 };
  }
  if (!turnstileToken) {
    return { ok: false, error: "Please complete the spam check.", status: 400 };
  }

  return {
    ok: true,
    value: {
      customerName,
      email,
      phone,
      preferredContact,
      deviceType,
      brand,
      model,
      serviceType,
      urgency,
      budget,
      backupStatus,
      description,
      turnstileToken,
      company: "",
      privacyAccepted: true,
    },
  };
}

export async function verifyTurnstile(
  token: string,
  request: Request,
): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) {
    console.error(JSON.stringify({ message: "Turnstile secret is unavailable" }));
    return false;
  }

  const form = new FormData();
  form.set("secret", env.TURNSTILE_SECRET_KEY);
  form.set("response", token);
  form.set("idempotency_key", crypto.randomUUID());
  const remoteIp = request.headers.get("cf-connecting-ip");
  if (remoteIp) form.set("remoteip", remoteIp);

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(7_000),
      },
    );
    const result = (await response.json()) as TurnstileResponse;
    const requestHostname = new URL(request.url).hostname;
    return (
      result.success === true &&
      result.action === "repair_intake" &&
      (!result.hostname || result.hostname === requestHostname)
    );
  } catch (error) {
    console.error(
      JSON.stringify({
        message: "Turnstile validation failed",
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return false;
  }
}

export function buildIntakeEmail(
  id: string,
  submission: IntakeSubmission,
): { subject: string; text: string; html: string } {
  const reference = id.slice(0, 8).toUpperCase();
  const fields = [
    ["Reference", reference],
    ["Customer", submission.customerName],
    ["Preferred contact", submission.preferredContact],
    ["Email", submission.email || "Not provided"],
    ["Phone", submission.phone || "Not provided"],
    ["Device", submission.deviceType],
    ["Brand", submission.brand || "Not provided"],
    ["Model", submission.model || "Not provided"],
    ["Service", submission.serviceType],
    ["Urgency", submission.urgency],
    ["Budget", submission.budget],
    ["Backup status", submission.backupStatus],
  ];
  const subject = `[${reference}] ${submission.deviceType} quote request — ${submission.customerName}`;
  const text = [
    "New website intake request",
    "",
    ...fields.map(([label, value]) => `${label}: ${value}`),
    "",
    "Problem or request:",
    submission.description,
    "",
    "Open the private intake dashboard to update its status.",
  ].join("\n");
  const rows = fields
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:8px 12px;border-bottom:1px solid #ddd">${escapeHtml(label)}</th><td style="padding:8px 12px;border-bottom:1px solid #ddd">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#151719"><h1 style="font-size:22px">New website intake request</h1><table style="border-collapse:collapse;width:100%;max-width:680px">${rows}</table><h2 style="font-size:16px;margin-top:24px">Problem or request</h2><p style="white-space:pre-wrap;line-height:1.6">${escapeHtml(submission.description)}</p><p style="margin-top:28px;color:#626769">Open the private intake dashboard to update its status.</p></body></html>`;
  return { subject, text, html };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanString(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function oneOf<const T extends readonly string[]>(
  value: unknown,
  choices: T,
): T[number] | null {
  return typeof value === "string" && choices.includes(value as T[number])
    ? (value as T[number])
    : null;
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>'"]/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        character
      ] ?? character,
  );
}
