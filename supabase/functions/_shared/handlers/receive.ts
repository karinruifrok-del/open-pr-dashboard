import type { SupabaseClient } from "@supabase/supabase-js";
import type { RawData } from "../types.ts";
import { read } from "./read.ts";
import { parse } from "./parse.ts";

export async function receive(data: RawData, supabase: SupabaseClient) {
  const readData = read(data);
  const parsedData = parse(readData);
  // handler: map
  // handler: store

  return {
    step: 9,
    pulls: { before: readData.pulls.length, after: parsedData.pulls.length },
    commits: { before: readData.commits.length, after: parsedData.commits.length },
    comments: { before: readData.comments.length, after: parsedData.comments.length },
  };
}
