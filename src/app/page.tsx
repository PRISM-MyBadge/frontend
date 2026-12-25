import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Image
          src="/logo-text.png"
          alt="Company login illustration"
          width={200}
          height={200}
        />
        <div>
          <h2>Reliable employee identity, from issuance to verification.</h2>
          <p>
            Manage your organization&apos;s employee cards and provide a clear,
            trusted verification result.
          </p>
        </div>
      </section>
      <section className="auth-main">
        <div className="auth-card">
          <p className="eyebrow">Welcome to Prism</p>
          <h1>Choose your workspace</h1>
          <p>Continue to the interface for your role.</p>
          <div style={{ display: "grid", gap: 10 }}>
            <Link className="btn btn-primary" href="/company/login">
              Company workspace
            </Link>
            <Link className="btn btn-secondary" href="/platform/login">
              Platform administration
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
