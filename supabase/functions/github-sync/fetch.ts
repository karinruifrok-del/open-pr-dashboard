import { App } from "octokit";
import { fetchOrg, fetchPull } from "../_shared/github.ts";
import type { RawData } from "../_shared/types.ts";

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
