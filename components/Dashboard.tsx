"use client";

import { useEffect, useState } from "react";
import type { DashboardPR } from "@/supabase/functions/_shared/types";
import { getDashboard } from "@/lib/getDashboard";

export function Dashboard() {
  const [prs, setPrs] = useState<DashboardPR[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboard()
      .then(setPrs)
      .catch((e) => setError(String(e)));
  }, []);

  if (error) return <p>Fout: {error}</p>;
  if (!prs) return <p>Laden…</p>;
  return <pre>{JSON.stringify(prs, null, 2)}</pre>;
}
