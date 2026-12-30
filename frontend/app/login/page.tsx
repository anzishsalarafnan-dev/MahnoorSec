"use client";

import { useState, type FormEvent } from "react";

export default function Login() {
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const api = process.env.NEXT_PUBLIC_API_URL;
    if (!api) return setError("Login works only on your local setup for now.");
    const body = new URLSearchParams();
    new FormData(e.currentTarget).forEach((v, k) => body.append(k, String(v)));
    try {
      const res = await fetch(`${api}/api/v1/auth/login`, { method: "POST", body });
      if (!res.ok) return setError("Wrong email or password.");
      sessionStorage.setItem("token", (await res.json()).access_token);
      window.location.assign("/dashboard");
    } catch {
      setError("Cannot reach the API. Start the backend and try again.");
    }
  }

  const field = "mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2";

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-line bg-panel p-6">
        <h1 className="font-display text-2xl font-bold">Log in to MahnoorSec</h1>
        <label className="block text-sm">Email
          <input name="username" type="email" required autoComplete="username" className={field} />
        </label>
        <label className="block text-sm">Password
          <input name="password" type="password" required autoComplete="current-password" className={field} />
        </label>
        {error && <p role="alert" className="text-sm text-crit">{error}</p>}
        <button className="w-full rounded-lg bg-blue py-2 font-semibold text-bg">Log in</button>
      </form>
    </main>
  );
}
