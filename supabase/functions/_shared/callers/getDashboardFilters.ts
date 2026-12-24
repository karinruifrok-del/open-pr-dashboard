import type { DashboardFilters, DashboardPR } from "../types.ts";

// The options for the Project and Repository dropdowns: each one once (Map), sorted by name
export function getDashboardFilters(pullRequests: DashboardPR[]): DashboardFilters {
  const projects = new Map<number, DashboardFilters["projects"][number]>();
  const repos = new Map<number, DashboardFilters["repos"][number]>();

  for (const { project, repo } of pullRequests) {
    projects.set(project.id, { id: project.id, name: project.name });
    repos.set(repo.id, { id: repo.id, name: repo.name, projectId: project.id });
  }

  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

  return {
    projects: [...projects.values()].sort(byName),
    repos: [...repos.values()].sort(byName),
  };
}
