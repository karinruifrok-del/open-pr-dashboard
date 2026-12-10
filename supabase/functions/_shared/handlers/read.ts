import type { RawData, ReadData } from "../types.ts";

export function read(data: RawData): ReadData {
  const result: ReadData = { accounts: [], repos: [], pulls: [], commits: [], comments: [] };

  for (const { account, org, repos } of data.accounts) {
    result.accounts.push({ account, org });

    for (const { repo, pulls } of repos) {
      result.repos.push({ repo, accountGhId: account.id });

      for (const { pr, commits, comments } of pulls) {
        result.pulls.push({ pr, repoGhId: repo.id });

        for (const commit of commits) {
          result.commits.push({ commit, prGhId: pr.id });
        }

        for (const comment of comments) {
          result.comments.push({ comment, prGhId: pr.id });
        }
      }
    }
  }

  return result;
}
