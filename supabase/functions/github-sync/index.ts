import "@supabase/functions-js/edge-runtime.d.ts";
import { App } from "octokit";
import { fetchAll } from "./fetch.ts";

export default {
  async fetch(_req: Request) {
    const app = new App({
      appId: Deno.env.get("GITHUB_APP_ID")!,
      privateKey: Deno.env.get("GITHUB_APP_PRIVATE_KEY")!,
    });

    const rawData = await fetchAll(app);

    return Response.json({
      step: 6,
      accounts: rawData.accounts.length,
      repos: rawData.accounts.flatMap((a) => a.repos).length,
      prs: rawData.accounts.flatMap((a) => a.repos).flatMap((r) => r.pulls).length,
    });
  },
};
