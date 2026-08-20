import { siteConfig } from "../site.config";
import { IntakeForm } from "./components/IntakeForm";

const services = [
  {
    number: "01",
    title: "PC & laptop repair",
    description: "Slowdowns, crashes, overheating, broken hardware, startup issues, and the problems that never happen until you need the computer most.",
    tags: ["Diagnostics", "Hardware", "Software"],
  },
  {
    number: "02",
    title: "Phones & tablets",
    description: "Careful troubleshooting and repair for screens, batteries, charging issues, cameras, speakers, buttons, and more.",
    tags: ["Screens", "Batteries", "Charging"],
  },
  {
    number: "03",
    title: "Upgrades & tune-ups",
    description: "Make a good device feel great again with storage, memory, cooling, cleanup, and performance improvements that fit your budget.",
    tags: ["SSD", "Memory", "Performance"],
  },
  {
    number: "04",
    title: "Custom PC builds",
    description: "Purpose-built desktops for gaming, streaming, work, creation, or everyday use—planned around your goals, style, and spend.",
    tags: ["Gaming", "Workstations", "RGB"],
  },
  {
    number: "05",
    title: "Data & device setup",
    description: "New-device setup, transfers, backups, account help, and practical guidance so everything works the way you expect.",
    tags: ["Transfers", "Backups", "Setup"],
  },
  {
    number: "06",
    title: "Custom touches",
    description: "Personalize the look and feel of your setup with hand-picked parts, cable management, lighting, and finishing details.",
    tags: ["Aesthetics", "Cable work", "Lighting"],
  },
];

const faqs = [
  ["What kinds of devices do you work on?", "Most Windows PCs, laptops, custom desktops, smartphones, and tablets. Send the make, model, and issue first so compatibility and parts can be checked."],
  ["Will I know the cost before you start?", "Yes. You’ll get a clear explanation and quote after the issue is assessed. No additional work is done without your approval."],
  ["How long will my repair take?", "Timing depends on the issue and parts availability. You’ll receive a realistic estimate once the device has been diagnosed, plus updates if anything changes."],
  ["What about my files and privacy?", "Your device and data are treated with care. Back up important files when possible, and you’ll be asked before any reset or data-impacting work is performed."],
  ["Is my repair covered by a warranty?", "Coverage depends on the repair and the part used. Any applicable parts or labor warranty will be explained in your quote before you approve the work."],
];

export default function Home() {
  const emailSubject = encodeURIComponent("Repair estimate request");

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label={`${siteConfig.businessName} home`}>
          <span className="brand-mark" aria-hidden="true">HY</span>
          <span className="brand-copy">
            <strong>{siteConfig.businessName}</strong>
            <small>{siteConfig.descriptor}</small>
          </span>
        </a>

        <nav aria-label="Main navigation">
          <a href="#services">Services</a>
          <a href="#process">How it works</a>
          <a href="#customs">Custom builds</a>
          <a href="#intake">Get a quote</a>
          <a href="#faq">FAQ</a>
        </nav>

        <a className="button button-small" href="#intake">Request an estimate</a>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Repairs on your terms</p>
          <h1>Your tech.<br /><em>Your way.</em></h1>
          <p className="hero-lede">
            Straight answers, careful repairs, and custom builds made for how
            you actually use your devices—without the runaround.
          </p>
          <div className="hero-actions">
            <a className="button" href="#intake">Start your repair <span aria-hidden="true">→</span></a>
            <a className="text-link" href="#services">Explore services <span aria-hidden="true">↓</span></a>
          </div>
          <div className="trust-row" aria-label="Service promises">
            <span><b>01</b> Clear quotes</span>
            <span><b>02</b> Quality parts</span>
            <span><b>03</b> No pressure</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="Repair diagnostic graphic">
          <div className="device-shadow" />
          <div className="device-card">
            <div className="device-topbar">
              <span className="mini-brand">HWYI / DIAGNOSTIC</span>
              <span className="status-dot">READY</span>
            </div>
            <div className="device-icon" aria-hidden="true">
              <span className="device-screen"><i /></span>
              <span className="device-base" />
            </div>
            <div className="scan-line" />
            <p className="diagnosis-label">CURRENT STATUS</p>
            <h2>Ready to diagnose.</h2>
            <div className="meter"><span /></div>
            <div className="ticket-details">
              <span>PC · PHONE · TABLET</span>
              <span>QUOTE BEFORE WORK</span>
            </div>
          </div>
          <div className="floating-note note-one"><strong>✓</strong> Upfront pricing</div>
          <div className="floating-note note-two"><strong>+</strong> Custom options</div>
        </div>
      </section>

      <section className="proof-strip" aria-label="What to expect">
        <p>Repair should feel <em>simple.</em></p>
        <div><span>Plain-language answers</span><span>Approval before work</span><span>Updates along the way</span></div>
      </section>

      <section className="section services" id="services">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span /> What we fix</p>
            <h2>From “uh-oh”<br />to <em>all good.</em></h2>
          </div>
          <p>Whether it stopped working, slowed down, or never worked quite the way you wanted—we’ll help you figure out the right next move.</p>
        </div>

        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <div className="service-number">/{service.number}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <div className="tags" aria-label={`${service.title} examples`}>
                {service.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </article>
          ))}
        </div>

        <p className="service-note">Don’t see your issue? <a href="#intake">Tell us what’s going on →</a></p>
      </section>

      <section className="process-section" id="process">
        <div className="section process-inner">
          <div className="process-intro">
            <p className="eyebrow eyebrow-dark"><span /> How it works</p>
            <h2>No mystery.<br /><em>Just a plan.</em></h2>
            <p>You’ll always know what’s happening with your device and what comes next.</p>
          </div>
          <ol className="process-list">
            <li>
              <span>01</span>
              <div><h3>Tell us the problem</h3><p>Complete the quote form with the device, symptoms, and anything you’ve already tried.</p></div>
            </li>
            <li>
              <span>02</span>
              <div><h3>Get a clear diagnosis</h3><p>We’ll assess the issue, explain the options, and give you a quote before work begins.</p></div>
            </li>
            <li>
              <span>03</span>
              <div><h3>Approve it your way</h3><p>Choose the solution that fits. We’ll complete the work and keep you updated.</p></div>
            </li>
          </ol>
        </div>
      </section>

      <section className="section custom-section" id="customs">
        <div className="custom-copy">
          <p className="eyebrow"><span /> Built around you</p>
          <h2>Not off the shelf.<br /><em>Off your wishlist.</em></h2>
          <p>Every custom PC starts with the way you plan to use it. We’ll balance performance, looks, longevity, and budget—then build it clean.</p>
          <ul>
            <li><span>✓</span> Part selection without the guesswork</li>
            <li><span>✓</span> Clean assembly and cable management</li>
            <li><span>✓</span> Setup, testing, and a straightforward handoff</li>
          </ul>
          <a className="button" href="#intake">Plan a custom build <span aria-hidden="true">→</span></a>
        </div>

        <div className="build-board" aria-label="Custom PC build planning graphic">
          <div className="board-header"><span>BUILD SPEC / YOURS</span><span>● READY TO PLAN</span></div>
          <div className="tower">
            <div className="tower-top" />
            <div className="tower-window">
              <span className="fan fan-one" /><span className="fan fan-two" />
              <i className="gpu" /><i className="ram" /><i className="cable" />
            </div>
            <div className="tower-feet"><span /><span /></div>
          </div>
          <div className="spec-stack">
            <div><span>USE CASE</span><strong>You decide</strong></div>
            <div><span>PERFORMANCE</span><strong>Balanced</strong></div>
            <div><span>STYLE</span><strong>Personal</strong></div>
            <div><span>BUDGET</span><strong>Respected</strong></div>
          </div>
        </div>
      </section>

      <section className="values-section">
        <div className="section values-inner">
          <p className="value-lede">Good repair work is more than replacing a part.</p>
          <div className="value-grid">
            <article><span>01</span><h3>Explain it clearly</h3><p>No jargon wall. You get a practical answer about what failed, what it takes to fix, and whether the repair makes sense.</p></article>
            <article><span>02</span><h3>Respect the choice</h3><p>Repair, upgrade, replace, or wait. You’ll get options—not a pressure pitch—so the final call stays yours.</p></article>
            <article><span>03</span><h3>Do the details right</h3><p>Careful handling, clean work, sensible parts, testing, and a device that’s ready to use when it comes back.</p></article>
          </div>
        </div>
      </section>

      <section className="intake-section" id="intake">
        <div className="section intake-layout">
          <div className="intake-intro">
            <p className="eyebrow eyebrow-dark"><span /> Start your quote</p>
            <h2>Tell us once.<br /><em>We’ll take it from here.</em></h2>
            <p>
              Share the device and the problem at your convenience. Your request
              goes into a private work queue and we’ll follow up with next steps.
            </p>
            <ul className="intake-points">
              <li><span>01</span><strong>No obligation</strong><small>Submitting a request doesn’t authorize any repair work.</small></li>
              <li><span>02</span><strong>One organized request</strong><small>Your contact, device, and issue details stay together.</small></li>
              <li><span>03</span><strong>Human follow-up</strong><small>You’ll hear back through the contact method you choose.</small></li>
            </ul>
          </div>
          <IntakeForm />
        </div>
      </section>

      <section className="section faq-section" id="faq">
        <div className="faq-heading">
          <p className="eyebrow"><span /> Good to know</p>
          <h2>Questions,<br /><em>answered.</em></h2>
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <details key={question} open={index === 0}>
              <summary><span>{question}</span><b aria-hidden="true">+</b></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="contact-inner">
          <div className="contact-copy">
            <p className="eyebrow eyebrow-dark"><span /> Prefer to talk?</p>
            <h2>Reach out<br /><em>your way.</em></h2>
            <p>The quote form is the fastest way to send all the details, but call, text, or email if you’d rather start with a conversation.</p>
          </div>
          <div className="contact-options">
            <a href={`tel:${siteConfig.phoneHref}`}>
              <span>CALL</span>
              <strong>{siteConfig.phoneDisplay}</strong>
              <b aria-hidden="true">↗</b>
            </a>
            <a href={`sms:${siteConfig.phoneHref}`}>
              <span>TEXT</span>
              <strong>{siteConfig.phoneDisplay}</strong>
              <b aria-hidden="true">↗</b>
            </a>
            <a href={`mailto:${siteConfig.email}?subject=${emailSubject}`}>
              <span>EMAIL</span>
              <strong>{siteConfig.email}</strong>
              <b aria-hidden="true">↗</b>
            </a>
            <div className="availability">
              <p><span>AREA</span><strong>{siteConfig.serviceArea}</strong></p>
              <p><span>HOURS</span><strong>{siteConfig.hours}</strong></p>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true">HY</span>
          <div><strong>{siteConfig.businessName}</strong><small>{siteConfig.descriptor}</small></div>
        </div>
        <p>Repairs and custom builds, how you want them.</p>
        <div className="footer-links"><a href="#services">Services</a><a href="#process">Process</a><a href="#intake">Get a quote</a><a href="#faq">FAQ</a><a href="#top">Back to top ↑</a></div>
        <small className="copyright">© {new Date().getFullYear()} {siteConfig.businessName}. All rights reserved.</small>
      </footer>
    </main>
  );
}
