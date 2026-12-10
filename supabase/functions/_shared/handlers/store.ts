import type { SupabaseClient } from "@supabase/supabase-js";
import type { MappedData } from "../types.ts";

// Saves all rows of one table and returns a lookup list gh_id → id
async function upsertAll(
  supabase: SupabaseClient,
  table: string,
  rows: object[],
  onConflict: string,
): Promise<Map<number | string, number>> {
  if (rows.length === 0) return new Map();

  const { data, error } = await supabase
    .from(table)
    .upsert(rows, { onConflict })
    .select("id, gh_id");

  if (error) throw new Error(`store ${table}: ${error.message}`);
  return new Map(data.map((r) => [r.gh_id, r.id]));
}

export async function store(data: MappedData, supabase: SupabaseClient) {
  const projectId = await upsertAll(supabase, "projects", data.projects, "gh_id");

  const repoId = await upsertAll(
    supabase,
    "repositories",
    data.repos.map((r) => ({ ...r.row, project_id: projectId.get(r.accountGhId) })),
    "gh_id",
  );

  const authorId = await upsertAll(supabase, "authors", data.authors, "gh_id");

  const prId = await upsertAll(
    supabase,
    "pull_requests",
    data.pulls.map((p) => ({
      ...p.row,
      repository_id: repoId.get(p.repoGhId),
      author_id: authorId.get(p.authorGhId),
    })),
    "gh_id",
  );

  await upsertAll(
    supabase,
    "commits",
    data.commits.map((c) => ({
      ...c.row,
      pull_request_id: prId.get(c.prGhId),
      author_id: authorId.get(c.authorGhId),
    })),
    "gh_id,pull_request_id",
  );

  await upsertAll(
    supabase,
    "comments",
    data.comments.map((c) => ({
      ...c.row,
      pull_request_id: prId.get(c.prGhId),
      author_id: authorId.get(c.authorGhId),
    })),
    "gh_id",
  );

  return {
    projects: data.projects.length,
    repos: data.repos.length,
    authors: data.authors.length,
    pulls: data.pulls.length,
    commits: data.commits.length,
    comments: data.comments.length,
  };
}
