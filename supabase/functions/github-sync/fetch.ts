import { App, Octokit } from "octokit";
import type { RawData } from "../_shared/types.ts";

// Org details, only for accounts of type Organization (a user has no org)
export async function fetchOrg(octokit: Octokit, account: { login: string; type?: string }) {
  if (account.type !== "Organization") return null;

  const { data } = await octokit.request("GET /orgs/{org}", { org: account.login });
  return data;
}

// Commits and comments of one PR
export async function fetchPull(octokit: Octokit, owner: string, repo: string, pullNumber: number) {
  const commits = await octokit.paginate("GET /repos/{owner}/{repo}/pulls/{pull_number}/commits", {
    owner,
    repo,
    pull_number: pullNumber,
    per_page: 100,
  });

  const comments = await octokit.paginate(
    "GET /repos/{owner}/{repo}/issues/{issue_number}/comments",
    { owner, repo, issue_number: pullNumber, per_page: 100 },
  );

  return { commits, comments };
}

export async function fetchAll(app: App): Promise<RawData> {
  const accounts = [];

  for await (const { octokit, installation } of app.eachInstallation.iterator()) {
    const account = installation.account!;
    const org = await fetchOrg(octokit, account);

    const repos = await octokit.paginate("GET /installation/repositories", { per_page: 100 });

    const reposWithPrs = [];
    for (const repo of repos) {
      const pulls = await octokit.paginate("GET /repos/{owner}/{repo}/pulls", {
        owner: account.login,
        repo: repo.name,
        state: "open",
        per_page: 100,
      });

      const pullsWithDetails = [];
      for (const pr of pulls) {
        const { commits, comments } = await fetchPull(octokit, account.login, repo.name, pr.number);
        pullsWithDetails.push({ pr, commits, comments });
      }
      reposWithPrs.push({ repo, pulls: pullsWithDetails });
    }
    accounts.push({ account, org, repos: reposWithPrs });
  }

  return { source: "job", accounts };
}
