import type { CommentRow, CommitRow } from "../types.ts";
import { toTime } from "./getLatestContributorCommit.ts";

export type DescriptionStatus = {
  status: "missing" | "outdated" | "complete";
  description: CommentRow | null;
  newCommits: number;
};

export function getStatusDescription(
  authorId: number,
  commits: CommitRow[],
  comments: CommentRow[],
): DescriptionStatus {
  const own = comments.filter((c) => c.author_id === authorId);
  if (own.length === 0) return { status: "missing", description: null, newCommits: 0 };

  const latest = own.reduce((a, b) => (toTime(b.created_at) > toTime(a.created_at) ? b : a));

  const newCommits = commits.filter(
    (c) => c.author_id === authorId && toTime(c.committed_at) > toTime(latest.created_at),
  ).length;

  return { status: newCommits > 0 ? "outdated" : "complete", description: latest, newCommits };
}
