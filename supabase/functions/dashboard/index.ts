import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { fetchPullRequests } from "../_shared/callers/fetchPullRequest.ts";
import { mapToDashboardPR } from "../_shared/callers/mapToDashboardPR.ts";
import { getDashboardStats } from "../_shared/callers/getDashboardStats.ts";
import { getDashboardFilters } from "../_shared/callers/getDashboardFilters.ts";
import type { DashboardResponse } from "../_shared/types.ts";

export default {
  fetch: withSupabase({ auth: "publishable" }, async (_req, ctx) => {
    const rows = await fetchPullRequests(ctx.supabase);
    const pullRequests = rows.map(mapToDashboardPR);

    const response: DashboardResponse = {
      stats: getDashboardStats(pullRequests),
      filters: getDashboardFilters(pullRequests),
      pullRequests,
    };

    return Response.json(response);
  }),
};
