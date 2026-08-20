"use client";

import Script from "next/script";
import { useState, type FormEvent } from "react";
import {
  BACKUP_OPTIONS,
  BUDGET_OPTIONS,
  CONTACT_METHODS,
  DEVICE_TYPES,
  SERVICE_TYPES,
  URGENCY_OPTIONS,
} from "../../lib/intake";
import { siteConfig } from "../../site.config";

declare global {
  interface Window {
    turnstile?: { reset: () => void };
  }
}

const turnstileSiteKey =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? siteConfig.turnstileSiteKey;

type SubmissionState =
  | { type: "idle" }
  | { type: "sending" }
  | { type: "success"; reference: string }
  | { type: "error"; message: string };

export function IntakeForm() {
  const [state, setState] = useState<SubmissionState>({ type: "idle" });

  async function submitIntake(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const turnstileToken = String(fields.get("cf-turnstile-response") ?? "");
    setState({ type: "sending" });

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customerName: fields.get("customerName"),
          email: fields.get("email"),
          phone: fields.get("phone"),
          preferredContact: fields.get("preferredContact"),
          deviceType: fields.get("deviceType"),
          brand: fields.get("brand"),
          model: fields.get("model"),
          serviceType: fields.get("serviceType"),
          urgency: fields.get("urgency"),
          budget: fields.get("budget"),
          backupStatus: fields.get("backupStatus"),
          description: fields.get("description"),
          company: fields.get("company"),
          privacyAccepted: fields.get("privacyAccepted") === "yes",
          turnstileToken,
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        reference?: string;
      };
      if (!response.ok) {
        throw new Error(result.error || "Your request could not be sent.");
      }

      form.reset();
      window.turnstile?.reset();
      setState({
        type: "success",
        reference: result.reference || "RECEIVED",
      });
    } catch (error) {
      window.turnstile?.reset();
      setState({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Your request could not be sent. Please try again.",
      });
    }
  }

  return (
    <>
      {turnstileSiteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      ) : null}
      <form className="intake-form" onSubmit={submitIntake}>
        <div className="form-section-heading">
          <span>01</span>
          <div>
            <h3>How should we reach you?</h3>
            <p>Enter at least one contact method. We’ll use the one you prefer.</p>
          </div>
        </div>

        <div className="form-grid">
          <label className="field field-wide">
            <span>Name *</span>
            <input name="customerName" autoComplete="name" required maxLength={100} />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" autoComplete="email" maxLength={254} />
          </label>
          <label className="field">
            <span>Phone</span>
            <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
          </label>
          <label className="field field-wide">
            <span>Preferred contact *</span>
            <select name="preferredContact" defaultValue="Email" required>
              {CONTACT_METHODS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-section-heading">
          <span>02</span>
          <div>
            <h3>Tell us about the device.</h3>
            <p>Exact model details help us check likely parts and options.</p>
          </div>
        </div>

        <div className="form-grid">
          <label className="field field-wide">
            <span>Device type *</span>
            <select name="deviceType" defaultValue="" required>
              <option value="" disabled>Select a device</option>
              {DEVICE_TYPES.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Brand</span>
            <input name="brand" placeholder="Apple, Dell, Samsung…" maxLength={100} />
          </label>
          <label className="field">
            <span>Model</span>
            <input name="model" placeholder="iPhone 15, Inspiron 15…" maxLength={120} />
          </label>
          <label className="field field-wide">
            <span>What do you need? *</span>
            <select name="serviceType" defaultValue="" required>
              <option value="" disabled>Select a service</option>
              {SERVICE_TYPES.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-section-heading">
          <span>03</span>
          <div>
            <h3>Describe the problem or goal.</h3>
            <p>Include symptoms, damage, error messages, or what you want the build to do.</p>
          </div>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Timing *</span>
            <select name="urgency" defaultValue="Within a few days" required>
              {URGENCY_OPTIONS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Budget *</span>
            <select name="budget" defaultValue="Not sure" required>
              {BUDGET_OPTIONS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field field-wide">
            <span>Backup status *</span>
            <select name="backupStatus" defaultValue="Not sure" required>
              {BACKUP_OPTIONS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field field-full">
            <span>Problem or request *</span>
            <textarea
              name="description"
              rows={6}
              minLength={10}
              maxLength={2_000}
              placeholder="What happened, what have you tried, and what result are you hoping for?"
              required
            />
          </label>
        </div>

        <label className="honeypot" aria-hidden="true">
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>

        <div className="form-finish">
          <label className="privacy-check">
            <input name="privacyAccepted" type="checkbox" value="yes" required />
            <span>
              I agree that these details may be used to prepare and follow up on my quote. Please don’t include passwords or sensitive personal data.
            </span>
          </label>

          {turnstileSiteKey ? (
            <div
              className="cf-turnstile"
              data-sitekey={turnstileSiteKey}
              data-action="repair_intake"
              data-theme="light"
            />
          ) : (
            <p className="form-config-note">Spam protection will be enabled before the form goes live.</p>
          )}

          <button
            className="button intake-submit"
            type="submit"
            disabled={state.type === "sending" || !turnstileSiteKey}
          >
            {state.type === "sending" ? "Sending request…" : "Send my quote request"}
            <span aria-hidden="true">→</span>
          </button>

          <div className="form-feedback" aria-live="polite">
            {state.type === "success" ? (
              <p className="success-message">
                <strong>Request received.</strong> Your reference is {state.reference}. We’ll follow up using your preferred contact method.
              </p>
            ) : null}
            {state.type === "error" ? (
              <p className="error-message">{state.message}</p>
            ) : null}
          </div>
        </div>
      </form>
    </>
  );
}
