import "@supabase/functions-js/edge-runtime.d.ts";
import { handleWebhook } from "./handleWebhooks.ts";
import { withSupabase } from "@supabase/server";

export default {
  fetch: withSupabase({ auth: "none" }, (req, ctx) => handleWebhook(req, ctx.supabaseAdmin)),
};
