import type { DashboardPR } from "@/supabase/functions/_shared/types";
import { supabase } from "./supabase";

// Haalt alle open PRs op via de Edge Function "dashboard"
export async function getDashboard(): Promise<DashboardPR[]> {
  const { data, error } = await supabase.functions.invoke<DashboardPR[]>("dashboard", {
    method: "GET",
  });
  if (error) throw error;
  return data ?? [];
}
