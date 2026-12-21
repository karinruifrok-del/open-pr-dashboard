// deno-lint-ignore-file no-explicit-any
import type { Octokit } from "octokit";

export async function fetchOrg(octokit: Octokit, account: any) {
  if (account.type !== "Organization") return null;
  const { data } = await octokit.request("GET /orgs/{org}", { org: account.login });
  return data;
}

export async function fetchPull(octokit: Octokit, owner: string, repo: string, number: number) {
  const [commits, comments] = await Promise.all([
    octokit.paginate("GET /repos/{owner}/{repo}/pulls/{pull_number}/commits", {
      owner,
      repo,
      pull_number: number,
      per_page: 100,
    }),
    octokit.paginate("GET /repos/{owner}/{repo}/issues/{issue_number}/comments", {
      owner,
      repo,
      issue_number: number,
      per_page: 100,
    }),
  ]);

  return { commits, comments };
}
