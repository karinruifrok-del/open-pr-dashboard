import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { fetchPullRequests } from "../_shared/callers/fetchPullRequest.ts";
import { mapToDashboardPR } from "../_shared/callers/mapToDashboardPR.ts";

export default {
  fetch: withSupabase({ auth: "publishable" }, async (_req, ctx) => {
    const pullRequests = await fetchPullRequests(ctx.supabase);
    return Response.json(pullRequests.map(mapToDashboardPR));
  }),
};
