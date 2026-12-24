import type { DashboardPR, DashboardStats } from "../types.ts";

// The numbers for the three cards at the top of the dashboard
export function getDashboardStats(pullRequests: DashboardPR[]): DashboardStats {
  // flatmap is used to get all contributors of all PRs in one array
  const contributors = pullRequests.flatMap((pr) => pr.contributors);

  return {
    openPullRequests: pullRequests.length,
    waitingForDescriptions: pullRequests.filter((pr) => !pr.isComplete).length,
    descriptionsToWrite: contributors.filter((c) => c.status !== "complete").length,
  };
}
