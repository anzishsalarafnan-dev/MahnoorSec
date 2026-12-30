const events = [
  { level: "Critical", color: "text-crit", text: "Repeated failed logins, then success", source: "auth log" },
  { level: "Warning", color: "text-warn", text: "Unusual DNS query volume", source: "network" },
  { level: "Info", color: "text-cyan", text: "New device added to inventory", source: "assets" },
];

const modules = [
  ["Security operations", "Events and alerts in one dashboard."],
  ["Threat intelligence", "Check IPs, domains and file hashes."],
  ["AI threat detection", "Spot anomalies and explain why."],
  ["Phishing detection", "Score suspicious emails and links."],
  ["Vulnerability management", "Track CVEs on your assets."],
  ["Incident response", "Investigate and resolve cases."],
];

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6">
      <nav className="flex items-center justify-between border-b border-line py-5">
        <span className="font-display text-xl font-bold">MahnoorSec</span>
        <a href="/dashboard" className="text-sm text-muted hover:text-ink">Dashboard</a>
      </nav>

      <section className="grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-5xl font-bold leading-tight sm:text-6xl">
            Intelligent Security. Proactive Defense.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Detect threats earlier. Investigate smarter. Protect your digital
            environment with AI-powered cybersecurity intelligence.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#modules" className="rounded-lg bg-blue px-6 py-3 font-semibold text-bg hover:bg-cyan">
              Explore platform
            </a>
            <a href="#status" className="rounded-lg border border-line px-6 py-3 font-semibold hover:border-cyan">
              Get started
            </a>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-panel p-6">
          <p className="text-sm text-muted">Sample events (simulated data)</p>
          <ul className="mt-4 divide-y divide-line">
            {events.map((e) => (
              <li key={e.text} className="py-4">
                <span className={`text-sm font-semibold ${e.color}`}>{e.level}</span>
                <p className="mt-1">{e.text}</p>
                <p className="text-sm text-muted">Source: {e.source}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="modules" className="border-t border-line py-16">
        <h2 className="font-display text-3xl font-bold">Planned modules</h2>
        <dl className="mt-8 grid gap-x-12 sm:grid-cols-2">
          {modules.map(([name, detail]) => (
            <div key={name} className="border-b border-line py-5">
              <dt className="font-semibold">{name}</dt>
              <dd className="mt-1 text-muted">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer id="status" className="py-12 text-muted">
        MahnoorSec is in development. Accounts and login are coming soon.
      </footer>
    </main>
  );
}
