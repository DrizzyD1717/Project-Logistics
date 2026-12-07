"use client";

import { useEffect, useState } from "react";
import { API_URL, apiGet } from "@/lib/api";

type Check = { label: string; state: "loading" | "ok" | "warn" | "error"; note: string };

type HealthDb = { status: string; database: string; engine?: string; postgis?: string | null };

export default function Home() {
  const [api, setApi] = useState<Check>({ label: "API", state: "loading", note: "Checking..." });
  const [db, setDb] = useState<Check>({ label: "Database", state: "loading", note: "Checking..." });

  useEffect(() => {
    apiGet<{ status: string }>("/api/health")
      .then(() => setApi({ label: "API", state: "ok", note: `Reachable at ${API_URL}` }))
      .catch(() =>
        setApi({ label: "API", state: "error", note: `Cannot reach ${API_URL}. Is the backend running?` })
      );

    apiGet<HealthDb>("/api/health/db")
      .then((d) => {
        if (d.status === "ok") {
          const detail = d.postgis ? `PostgreSQL with PostGIS ${d.postgis}` : d.engine ?? "database";
          setDb({ label: "Database", state: "ok", note: `Connected (${detail})` });
        } else {
          setDb({ label: "Database", state: "error", note: "The API cannot connect. Check DATABASE_URL in backend/.env." });
        }
      })
      .catch(() => setDb({ label: "Database", state: "error", note: "Unknown, the API is unreachable." }));
  }, []);

  return (
    <main className="page">
      <h1>Dispatch</h1>
      <p className="lede">Route optimization for bikes, cars and vans.</p>

      <section aria-label="System status" className="checks">
        {[api, db].map((c) => (
          <div key={c.label} className="check">
            <span className={`dot dot-${c.state}`} aria-hidden="true" />
            <div>
              <strong>{c.label}</strong>
              <p>{c.note}</p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
