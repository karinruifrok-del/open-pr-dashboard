import type { SupabaseClient } from "@supabase/supabase-js";
import type { RawData } from "../types.ts";
import { read } from "./read.ts";

export async function receive(data: RawData, supabase: SupabaseClient) {
  const readData = read(data);
  // handler: parse
  // handler: map
  // handler: store

  return {
    step: 8,
    accounts: readData.accounts.length,
    repos: readData.repos.length,
    pulls: readData.pulls.length,
    commits: readData.commits.length,
    comments: readData.comments.length,
  };
}
