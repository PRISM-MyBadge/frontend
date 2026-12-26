import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  QrCode,
  ShieldCheck,
} from "lucide-react";

const workflow = [
  {
    icon: Building2,
    title: "Issue with confidence",
    description:
      "Keep employee identity records and card issuance organized in one workspace.",
  },
  {
    icon: QrCode,
    title: "Verify in a scan",
    description:
      "Give cardholders a QR-based way to confirm that an identity card is valid.",
  },
  {
    icon: ShieldCheck,
    title: "Know what is current",
    description:
      "Manage active and revoked credentials with clear, trustworthy status.",
  },
];

export default function HomePage() {
  return (
    <main className="landing-page">
      <header className="landing-nav">
        <Link className="landing-brand" href="/" aria-label="PRISM home">
          <Image src="/logo.png" alt="" width={60} height={60} priority />
          <span>PRISM</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/company/login">Sign in</Link>
          <Link
            className="btn btn-primary landing-nav-cta"
            href="/company/register"
          >
            Register Organization
          </Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <p className="eyebrow">Employee identity verification</p>
          <h1>Identity cards people can trust.</h1>
          <p className="landing-lede">
            Issue employee ID cards and make each one easy to verify with a
            secure QR scan.
          </p>
          <div className="landing-actions">
            <Link className="btn btn-primary" href="/company/register">
              Register your company <ArrowRight size={16} />
            </Link>
            <Link className="btn btn-secondary" href="/company/login">
              Sign in to workspace
            </Link>
          </div>
          <div className="landing-proof">
            <BadgeCheck size={17} />
            <span>Built for clear, reliable identity checks</span>
          </div>
        </div>
        <div
          className="landing-visual"
          aria-label="PRISM identity verification"
        >
          <div className="landing-visual-top">
            <span className="landing-visual-mark">P</span>
            <span>IDENTITY VERIFIED</span>
            <BadgeCheck size={17} />
          </div>
          <div className="landing-id-card">
            <div className="landing-id-brand">
              <Image src="/logo.png" alt="" width={34} height={34} />
              <span>
                PRISM<small>EMPLOYEE IDENTITY</small>
              </span>
            </div>
            <div className="landing-id-lines">
              <i />
              <i />
              <i />
            </div>
            <div className="landing-qr-art" aria-hidden="true">
              <b />
              <b />
              <b />
              <b />
              <b />
              <b />
              <b />
              <b />
              <b />
            </div>
          </div>
          <p className="landing-visual-caption">
            One scan. A clear verification result.
          </p>
        </div>
      </section>

      <section className="landing-workflow" aria-labelledby="workflow-title">
        <div className="landing-section-heading">
          <p className="eyebrow">A focused workflow</p>
          <h2 id="workflow-title">From issuance to verification</h2>
        </div>
        <div className="landing-workflow-grid">
          {workflow.map(({ icon: Icon, title, description }, index) => (
            <article className="landing-workflow-item" key={title}>
              <div className="landing-step">
                <span>0{index + 1}</span>
                <Icon size={18} />
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <Link className="landing-brand" href="/" aria-label="PRISM home">
          <Image src="/logo.png" alt="" width={28} height={28} />
          <span>PRISM</span>
        </Link>
        <span>Secure employee identity verification, powered by MyBadge.</span>
        <Link href="/platform/login">
          Platform administration <ArrowRight size={14} />
        </Link>
      </footer>
    </main>
  );
}
