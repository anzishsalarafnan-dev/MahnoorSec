"use client";

import { Suspense, useEffect, useState, type ChangeEvent } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const traffic = [
  { time: "00:00", events: 120 }, { time: "04:00", events: 90 },
  { time: "08:00", events: 310 }, { time: "12:00", events: 420 },
  { time: "16:00", events: 380 }, { time: "20:00", events: 210 },
];

const sample = [
  { id: "A-104", level: "Critical", title: "Failed logins followed by success", asset: "vpn-gateway", status: "Open" },
  { id: "A-103", level: "High", title: "Connection to suspicious domain", asset: "finance-pc-02", status: "Investigating" },
  { id: "A-102", level: "Medium", title: "Unusual DNS query volume", asset: "dns-server", status: "Open" },
  { id: "A-101", level: "Low", title: "New device joined network", asset: "office-wifi", status: "Resolved" },
];

const tone: Record<string, string> = {
  Critical: "text-crit", High: "text-warn", Medium: "text-cyan", Low: "text-muted",
};
const card = "rounded-xl border border-line bg-panel p-5";

export default function Dashboard() {
  const [alerts, setAlerts] = useState(sample);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const api = process.env.NEXT_PUBLIC_API_URL;
    if (!api) return;
    fetch(`${api}/api/v1/alerts`, { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rows: { id: number; severity: string; title: string; asset: string; status: string }[]) => {
        setAlerts(rows.map((r) => ({ ...r, id: `A-${r.id}`, level: r.severity })));
        setLive(true);
      })
      .catch(() => setLive(false));
  }, []);
  const [level, setLevel] = useState("All");
  const [hash, setHash] = useState("");
  const shown = level === "All" ? alerts : alerts.filter((a) => a.level === level);
  const active = alerts.filter((a) => a.status !== "Resolved");

  const stats = [
    ["Security events", traffic.reduce((n, t) => n + t.events, 0)],
    ["Total alerts", alerts.length],
    ["Critical alerts", alerts.filter((a) => a.level === "Critical").length],
    ["Active alerts", active.length],
  ];

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return setHash("File is larger than 10 MB");
    const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
    setHash(Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join(""));
  }

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="border-b border-line p-5 lg:border-b-0 lg:border-r">
        <a href="/" className="font-display text-xl font-bold">MahnoorSec</a>
        <nav className="mt-6 flex flex-wrap gap-2 text-sm lg:flex-col">
          {[["Overview", "#overview"], ["Alerts", "#alerts"], ["File hash", "#hash"]].map(([n, h]) => (
            <a key={n} href={h} className="rounded-lg px-3 py-2 hover:bg-panel">{n}</a>
          ))}
          {["Threat intelligence", "Vulnerabilities", "Incidents", "Reports"].map((n) => (
            <span key={n} className="px-3 py-2 text-muted">{n} (soon)</span>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 space-y-6 p-6">
        <header id="overview">
          <h1 className="font-display text-3xl font-bold">Security overview</h1>
          <p className="mt-1 text-sm text-warn">{live ? "Alerts come from your local database." : <>Alerts are simulated demonstration data. <a href="/login" className="underline">Log in</a></>} Chart and event count are simulated.</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([name, value]) => (
            <div key={name} className={card}>
              <p className="text-sm text-muted">{name}</p>
              <p className="mt-2 font-display text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <section className={card}>
          <h2 className="mb-4 font-semibold">Events over 24 hours</h2>
          <Suspense fallback={<div style={{ height: 240 }} />}>
<ResponsiveContainer width="100%" height={240} initialDimension={{ width: 600, height: 240 }}>
            <AreaChart data={traffic}>
              <CartesianGrid stroke="#253149" vertical={false} />
              <XAxis dataKey="time" stroke="#94A3B8" fontSize={12} />
              <YAxis stroke="#94A3B8" fontSize={12} />
              <Tooltip contentStyle={{ background: "#0D1424", border: "1px solid #253149" }} />
              <Area dataKey="events" stroke="#22D3EE" fill="#3987FF" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
</Suspense>
        </section>

        <section id="alerts" className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold">Alerts</h2>
            <div className="flex flex-wrap gap-2 text-sm">
              {["All", "Critical", "High", "Medium", "Low"].map((l) => (
                <button key={l} onClick={() => setLevel(l)} aria-pressed={level === l}
                  className={`rounded-lg border px-3 py-1 ${level === l ? "border-cyan" : "border-line text-muted"}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-muted">
                <tr>{["ID", "Severity", "Alert", "Asset", "Status"].map((h) => <th key={h} className="py-2 pr-4 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {shown.map((a) => (
                  <tr key={a.id} className="border-t border-line">
                    <td className="py-3 pr-4">{a.id}</td>
                    <td className={`pr-4 font-semibold ${tone[a.level]}`}>{a.level}</td>
                    <td className="pr-4">{a.title}</td>
                    <td className="pr-4">{a.asset}</td>
                    <td>{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="hash" className={card}>
          <h2 className="font-semibold">SHA-256 file hash</h2>
          <p className="mt-1 text-sm text-muted">Your file stays in this browser. Maximum 10 MB.</p>
          <input type="file" onChange={onFile} className="mt-4 block w-full text-sm" />
          {hash && <p className="mt-4 break-all text-cyan">{hash}</p>}
        </section>
      </main>
    </div>
  );
}
