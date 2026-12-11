import type { CommitRow } from "../types.ts";

export type Contributor = {
  authorId: number;
  commitCount: number;
  lastCommitAt: string;
};

// Get per contributor commit counts and last commit and put them in a List
export function getLatestContributorCommit(commits: CommitRow[]): Contributor[] {
  const byAuthor = new Map<number, Contributor>();

  for (const commit of commits) {
    const current = byAuthor.get(commit.author_id);

    if (!current) {
      byAuthor.set(commit.author_id, {
        authorId: commit.author_id,
        commitCount: 1,
        lastCommitAt: commit.committed_at,
      });
      continue;
    }

    current.commitCount++;
    if (toTime(commit.committed_at) > toTime(current.lastCommitAt)) {
      current.lastCommitAt = commit.committed_at;
    }
  }
  return [...byAuthor.values()];
}

export const toTime = (date: string) => new Date(date).getTime();
