// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { App } from "octokit";

export default {
  async fetch(_req: Request) {
    const appId = Deno.env.get("GITHUB_APP_ID");
    const privateKey = Deno.env.get("GITHUB_APP_PRIVATE_KEY");

    if (!appId || !privateKey) {
      return Response.json(
        { step: 4, error: "GITHUB_APP_ID or GITHUB_APP_PRIVATE_KEY is missing or empty" },
        { status: 500 },
      );
    }

    const app = new App({ appId, privateKey });

    const { data } = await app.octokit.request("GET /app");

    if (!data) {
      return Response.json({ step: 4, error: "GET /app does not return data" }, { status: 502 });
    }

    return Response.json({
      step: 4,
      appName: data.name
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
