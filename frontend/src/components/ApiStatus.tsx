"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

export function ApiStatus() {
  const [state, setState] = useState<"checking" | "ok" | "down">("checking");

  useEffect(() => {
    apiGet("/api/health")
      .then(() => setState("ok"))
      .catch(() => setState("down"));
  }, []);

  const label = state === "ok" ? "API connected" : state === "down" ? "API offline" : "Checking API";
  return (
    <p className="api-status" role="status">
      <span className={`dot dot-${state}`} aria-hidden="true" />
      {label}
    </p>
  );
}
