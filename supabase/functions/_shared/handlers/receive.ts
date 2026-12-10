import type { SupabaseClient } from "@supabase/supabase-js";
import type { RawData } from "../types.ts";
import { read } from "./read.ts";
import { parse } from "./parse.ts";
import { map } from "./map.ts";

export async function receive(data: RawData, supabase: SupabaseClient) {
  const readData = read(data);
  const parsedData = parse(readData);
  const mappedData = map(parsedData);
  // handler: store

  return {
    step: 10,
    examplePull: mappedData.pulls[0],
    exampleCommit: mappedData.commits[0],
    authors: mappedData.authors.length,
  };
}
