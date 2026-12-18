import { getLatestContributorCommit } from "../helpers/getLatestContributorCommit.ts";
import { mapToContributor } from "./mapToContributor.ts";
import type { DashboardPR, PullRequestRow } from "../types.ts";

// Turns one PR from the database into a PR for the dashboard
export function mapToDashboardPR(pr: PullRequestRow): DashboardPR {
  const contributors = getLatestContributorCommit(pr.commits).map((c) => mapToContributor(c, pr));

  return {
    id: pr.id,
    title: pr.title,
    project: pr.repositories.projects,
    repo: { id: pr.repositories.id, name: pr.repositories.name },
    author: pr.author.username,
    isComplete: contributors.every((c) => c.status === "complete"),
    contributors,
  };
}
