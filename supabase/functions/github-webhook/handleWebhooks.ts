// deno-lint-ignore-file no-explicit-any
import type { SupabaseClient } from "@supabase/supabase-js";
import { App } from "octokit";
import { receive } from "../_shared/handlers/receive.ts";
import { fetchOrg, fetchPull } from "../_shared/github.ts";
import type { RawData } from "../_shared/types.ts";
const app = new App({
  appId: Deno.env.get("GITHUB_APP_ID")!,
  privateKey: Deno.env.get("GITHUB_APP_PRIVATE_KEY")!,
  webhooks: { secret: Deno.env.get("GITHUB_WEBHOOK_SECRET")! },
});

export async function handleWebhook(req: Request, supabase: SupabaseClient): Promise<Response> {
  const signature = req.headers.get("x-hub-signature-256");
  const body = await req.text();
  if (!signature || !(await app.webhooks.verify(body, signature))) {
    return new Response("Unauthorized", { status: 401 });
  }

  const event = req.headers.get("x-github-event");
  const payload = JSON.parse(body);

  if (!payload.installation) return new Response("Not from the GitHub App", { status: 400 });

  if (event === "pull_request") return await onPullRequest(payload, supabase);
  if (event === "issue_comment") return await onComment(payload, supabase);
  if (event === "repository") return await onRepository(payload, supabase);
  return Response.json({ ignored: event });
}

async function toRawData(payload: any, pulls: any[]): Promise<RawData> {
  const octokit = await app.getInstallationOctokit(payload.installation.id);
  const owner = payload.repository.owner;
  const org = await fetchOrg(octokit, owner);
  return {
    source: "webhook",
    accounts: [{ account: owner, org, repos: [{ repo: payload.repository, pulls }] }],
  };
}

async function remove(supabase: SupabaseClient, table: string, ghId: number) {
  const { error } = await supabase.from(table).delete().eq("gh_id", ghId);
  if (error) throw new Error(`delete ${table}: ${error.message}`);
  return Response.json({ deleted: table, gh_id: ghId });
}

async function onPullRequest(payload: any, supabase: SupabaseClient) {
  const { action, pull_request: pr, repository: repo } = payload;

  if (action === "closed") return await remove(supabase, "pull_requests", pr.id);

  if (["opened", "reopened", "synchronize", "edited"].includes(action)) {
    const octokit = await app.getInstallationOctokit(payload.installation.id);
    const { commits, comments } = await fetchPull(octokit, repo.owner.login, repo.name, pr.number);
    return Response.json(
      await receive(await toRawData(payload, [{ pr, commits, comments }]), supabase),
    );
  }
  return Response.json({ ignored: `pull_request.${action}` });
}

async function onComment(payload: any, supabase: SupabaseClient) {
  const { action, issue, comment, repository: repo } = payload;
  if (!issue.pull_request) return Response.json({ ignored: "issue comment" });
  if (action === "deleted") return await remove(supabase, "comments", comment.id);

  if (action === "created" || action === "edited") {
    const octokit = await app.getInstallationOctokit(payload.installation.id);
    const { data: pr } = await octokit.request("GET /repos/{owner}/{repo}/pulls/{pull_number}", {
      owner: repo.owner.login,
      repo: repo.name,
      pull_number: issue.number,
    });
    return Response.json(
      await receive(await toRawData(payload, [{ pr, commits: [], comments: [comment] }]), supabase),
    );
  }
  return Response.json({ ignored: `issue_comment.${action}` });
}

async function onRepository(payload: any, supabase: SupabaseClient) {
  const { action, repository: repo } = payload;

  if (action === "deleted") return await remove(supabase, "repositories", repo.id);
  if (action === "renamed" || action === "edited") {
    return Response.json(await receive(await toRawData(payload, []), supabase));
  }
  return Response.json({ ignored: `repository.${action}` });
}
