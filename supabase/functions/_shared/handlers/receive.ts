import type { SupabaseClient } from "@supabase/supabase-js";
import type { RawData } from "../types.ts";
import { read } from "./read.ts";
import { parse } from "./parse.ts";
import { map } from "./map.ts";
import { store } from "./store.ts";

export async function receive(data: RawData, supabase: SupabaseClient) {
  const readData = read(data);
  const parsedData = parse(readData);
  const mappedData = map(parsedData);
  const storedData = await store(mappedData, supabase);

  return {
    source: data.source,
    ...storedData,
  };
}
