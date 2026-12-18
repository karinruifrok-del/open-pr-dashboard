import type { SupabaseClient } from "@supabase/supabase-js";
import type { PullRequestRow } from "../types.ts";

const SELECT = `
  id, title,
  author:authors!author_id(username, profile_picture),
  repositories(id, name, projects(id, name)),
  commits(author_id, committed_at, author_name, author:authors(username, profile_picture)),
  comments(author_id, created_at, description)
`;

export async function fetchPullRequests(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("pull_requests").select(SELECT).overrideTypes<PullRequestRow[], { merge: false }>();

  if (error) throw new Error(`fetchPullRequests: ${error.message}`);
  return data;
}
