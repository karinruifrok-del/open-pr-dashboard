import { App } from "octokit";
import type { RawData } from "../_shared/types.ts";

export async function fetchAll(app: App): Promise<RawData> {
  const accounts = [];

  for await (const { octokit, installation } of app.eachInstallation.iterator()) {
    const account = installation.account!;

    let org = null;
    if (account.type === "Organization") {
      ({ data: org } = await octokit.request("GET /orgs/{org}", { org: account.login }));
    }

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
        const commits = await octokit.paginate(
          "GET /repos/{owner}/{repo}/pulls/{pull_number}/commits",
          { owner: account.login, repo: repo.name, pull_number: pr.number, per_page: 100 },
        );
        const comments = await octokit.paginate(
          "GET /repos/{owner}/{repo}/issues/{issue_number}/comments",
          { owner: account.login, repo: repo.name, issue_number: pr.number, per_page: 100 },
        );
        pullsWithDetails.push({ pr, commits, comments });
      }
      reposWithPrs.push({ repo, pulls: pullsWithDetails });
    }
    accounts.push({ account, org, repos: reposWithPrs });
  }

  return { source: "job", accounts };
}
