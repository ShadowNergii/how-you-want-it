import Link from "next/link";
import { IntakeDashboard } from "./IntakeDashboard";

export const dynamic = "force-dynamic";

export default function IntakeAdminPage() {
  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">HY</span>
          <span className="brand-copy">
            <strong>How You Want It</strong>
            <small>Private intake dashboard</small>
          </span>
        </Link>
        <Link className="text-link" href="/">View website</Link>
      </header>
      <section className="admin-intro">
        <p className="eyebrow"><span /> Quote requests</p>
        <h1>Intake<br /><em>in one place.</em></h1>
        <p>Review customer details, follow up, and keep every request moving.</p>
      </section>
      <IntakeDashboard />
    </main>
  );
}
