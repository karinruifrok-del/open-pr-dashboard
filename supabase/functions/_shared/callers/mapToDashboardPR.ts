import { getLatestContributorCommit, toTime } from "../helpers/getLatestContributorCommit.ts";
import { mapToContributor } from "./mapToContributor.ts";
import type { DashboardContributor, DashboardPR, PullRequestRow } from "../types.ts";

// Turns one PR from the database into a PR for the dashboard
export function mapToDashboardPR(pr: PullRequestRow): DashboardPR {
  const contributors = getLatestContributorCommit(pr.commits).map((c) => mapToContributor(c, pr));
  const completeCount = contributors.filter((c) => c.status === "complete").length;

  return {
    id: pr.id,
    title: pr.title,
    project: pr.repositories.projects,
    repo: { id: pr.repositories.id, name: pr.repositories.name },
    author: pr.author.username,
    isComplete: completeCount === contributors.length,
    completeCount,
    contributorCount: contributors.length,
    lastCommitAt: getLastCommitAt(contributors),
    contributors,
  };
}

// The most recent commit of all contributors of this PR (null when there are none)
function getLastCommitAt(contributors: DashboardContributor[]): string | null {
  let latest: string | null = null;
  for (const { lastCommitAt } of contributors) {
    if (!latest || toTime(lastCommitAt) > toTime(latest)) latest = lastCommitAt;
  }
  return latest;
}
