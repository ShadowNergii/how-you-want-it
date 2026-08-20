"use client";

import { useEffect, useMemo, useState } from "react";
import {
  INTAKE_STATUSES,
  STATUS_LABELS,
  type IntakeStatus,
} from "../../../lib/intake";

type IntakeRow = {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  customerName: string;
  email: string;
  phone: string;
  preferredContact: string;
  deviceType: string;
  brand: string;
  model: string;
  serviceType: string;
  urgency: string;
  budget: string;
  backupStatus: string;
  description: string;
};

type Filter = "all" | IntakeStatus;

export function IntakeDashboard() {
  const [requests, setRequests] = useState<IntakeRow[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch("/api/admin/intake", {
          headers: { accept: "application/json" },
        });
        const result = (await response.json()) as {
          requests?: IntakeRow[];
          error?: string;
        };
        if (!response.ok) throw new Error(result.error || "Could not load requests.");
        if (active) setRequests(result.requests ?? []);
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load requests.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const filteredRequests = useMemo(
    () =>
      filter === "all"
        ? requests
        : requests.filter((request) => request.status === filter),
    [filter, requests],
  );

  async function updateStatus(id: string, status: IntakeStatus) {
    setUpdatingId(id);
    setError("");
    try {
      const response = await fetch("/api/admin/intake", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = (await response.json()) as {
        request?: IntakeRow;
        error?: string;
      };
      if (!response.ok || !result.request) {
        throw new Error(result.error || "The status could not be updated.");
      }
      setRequests((current) =>
        current.map((request) =>
          request.id === id ? result.request! : request,
        ),
      );
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "The status could not be updated.",
      );
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div className="admin-dashboard" aria-busy={loading}>
      <div className="admin-toolbar">
        <div>
          <span className="admin-count">{requests.length}</span>
          <span>total requests</span>
        </div>
        <label>
          <span>Show</span>
          <select value={filter} onChange={(event) => setFilter(event.target.value as Filter)}>
            <option value="all">All statuses</option>
            {INTAKE_STATUSES.map((status) => (
              <option key={status} value={status}>{STATUS_LABELS[status]}</option>
            ))}
          </select>
        </label>
      </div>

      {error ? <p className="admin-error" role="alert">{error}</p> : null}
      {loading ? <p className="admin-empty">Loading requests…</p> : null}
      {!loading && filteredRequests.length === 0 ? (
        <p className="admin-empty">No requests match this view yet.</p>
      ) : null}

      <div className="request-list">
        {filteredRequests.map((request) => {
          const currentStatus = INTAKE_STATUSES.includes(request.status as IntakeStatus)
            ? (request.status as IntakeStatus)
            : "new";
          return (
            <article className="request-card" key={request.id}>
              <header>
                <div>
                  <span className={`status-pill status-${currentStatus}`}>
                    {STATUS_LABELS[currentStatus]}
                  </span>
                  <p>{formatDate(request.createdAt)} · #{request.id.slice(0, 8).toUpperCase()}</p>
                </div>
                <label>
                  <span>Status</span>
                  <select
                    value={currentStatus}
                    disabled={updatingId === request.id}
                    onChange={(event) =>
                      void updateStatus(request.id, event.target.value as IntakeStatus)
                    }
                  >
                    {INTAKE_STATUSES.map((status) => (
                      <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                    ))}
                  </select>
                </label>
              </header>

              <div className="request-main">
                <div>
                  <p className="request-kicker">{request.serviceType}</p>
                  <h2>{request.deviceType}</h2>
                  <p className="request-device">
                    {[request.brand, request.model].filter(Boolean).join(" · ") || "Brand and model not provided"}
                  </p>
                </div>
                <div className="request-customer">
                  <strong>{request.customerName}</strong>
                  <span>Prefers {request.preferredContact.toLowerCase()}</span>
                  {request.email ? <a href={`mailto:${request.email}`}>{request.email}</a> : null}
                  {request.phone ? <a href={`tel:${request.phone}`}>{request.phone}</a> : null}
                </div>
              </div>

              <p className="request-description">{request.description}</p>

              <dl className="request-details">
                <div><dt>Timing</dt><dd>{request.urgency}</dd></div>
                <div><dt>Budget</dt><dd>{request.budget}</dd></div>
                <div><dt>Backup</dt><dd>{request.backupStatus}</dd></div>
              </dl>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}
