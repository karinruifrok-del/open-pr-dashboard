// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { App } from "octokit";

export default {
  async fetch(_req: Request) {

    const app = new App({
      appId: Deno.env.get("GITHUB_APP_ID")!,
      privateKey: Deno.env.get("GITHUB_APP_PRIVATE_KEY")!,
    });

    const { data } = await app.octokit.request("GET /app");

    if (!data) {
      return Response.json({ step: 4, error: "GET /app does not return data" }, { status: 502 });
    }

    const installations = [];
    for await (const { installation } of app.eachInstallation.iterator()) {
      installations.push({
        installationId: installation.id,
        login: installation.account?.login,
        ghId: installation.account?.id,
        type: installation.account?.type,
      });
    }

    return Response.json({
      step: 4,
      appName: data.name,
      installations,
    });
  },
};

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/github-sync' \
    --header 'apiKey: sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH' \
    --data '{"name":"Functions"}'

*/
