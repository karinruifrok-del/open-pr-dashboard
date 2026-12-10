import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { App } from "octokit";
import { fetchAll } from "./fetch.ts";
import { receive } from "../_shared/handlers/receive.ts";

export default {
  fetch: withSupabase({ auth: ["secret"] }, async (_req, ctx) => {
    const app = new App({
      appId: Deno.env.get("GITHUB_APP_ID")!,
      privateKey: Deno.env.get("GITHUB_APP_PRIVATE_KEY")!,
    });

    const rawData = await fetchAll(app);
    const result = await receive(rawData, ctx.supabaseAdmin);

    return Response.json(result);
  }),
};
