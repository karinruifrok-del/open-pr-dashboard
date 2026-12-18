import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

export default {
  fetch: withSupabase({ auth: "publishable" }, async (_req, ctx) => {
    const { data, error } = await ctx.supabase
      .from("pull_requests")
      .select(
        "id, title, repositories(id, name, description, projects(id, name)), author:authors!author_id(username, profile_picture), commits(author_id, committed_at, author_name, author:authors(username, profile_picture)),comments(author_id, created_at, description)",
      );

    if (error) throw new Error(`dashboard: ${error.message}`);
    return Response.json(data);
  }),
};
