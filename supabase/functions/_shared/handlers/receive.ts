import type { SupabaseClient } from "@supabase/supabase-js";
import type { RawData } from "../types.ts";

export async function receive(data: RawData, supabase: SupabaseClient) {
  // handler: read
  // handler: parse
  // handler: map
  // handler: store

  return { step: 7, source: data.source, accounts: data.accounts.length };
}
