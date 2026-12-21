import type { Contributor } from "../helpers/getLatestContributorCommit.ts";
import { getStatusDescription } from "../helpers/getStatusDescription.ts";
import type { DashboardContributor, PullRequestRow } from "../types.ts";

// Turns one contributor into a card for the dashboard
export function mapToContributor(
  contributor: Contributor,
  pr: PullRequestRow,
): DashboardContributor {
  const { authorId, commitCount, lastCommitAt } = contributor;

  // Name and avatar are on every commit of this person; take the first one
  const commit = pr.commits.find((c) => c.author_id === authorId)!;

  const { status, description, newCommits } = getStatusDescription(
    authorId,
    pr.commits,
    pr.comments,
  );

  return {
    authorId,
    name: commit.author_name,
    username: commit.author.username,
    avatar: commit.author.profile_picture,
    commitCount,
    lastCommitAt,
    status,
    newCommits,
    description: description
      ? { text: description.description ?? "", createdAt: description.created_at }
      : null,
  };
}
