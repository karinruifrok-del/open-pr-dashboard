// deno-lint-ignore-file no-explicit-any
import type { Impact } from "./helpers/parseDescription.ts";

// What the job/webhook returns
export type RawData = {
  source: "job" | "webhook";
  accounts: {
    account: any;
    org: any;
    repos: {
      repo: any;
      pulls: { pr: any; commits: any[]; comments: any[] }[];
    }[];
  }[];
};

// after read: lists, each item has the GitHub ID of its parent Test
export type ReadData = {
  accounts: { account: any; org: any }[];
  repos: { repo: any; accountGhId: number }[];
  pulls: { pr: any; repoGhId: number }[];
  commits: { commit: any; prGhId: number }[];
  comments: { comment: any; prGhId: number }[];
};

// after map: rows with  column names + the GitHub IDs of the parents
export type MappedData = {
  projects: { gh_id: number; name: string; description: string | null }[];
  repos: {
    row: { gh_id: number; name: string; description: string | null };
    accountGhId: number;
  }[];
  authors: { gh_id: number; username: string; profile_picture: string | null }[];
  pulls: {
    row: { gh_id: number; title: string; description: string | null };
    repoGhId: number;
    authorGhId: number;
  }[];
  commits: {
    row: { gh_id: string; description: string; author_name: string; committed_at: string };
    prGhId: number;
    authorGhId: number;
  }[];
  comments: {
    row: { gh_id: number; description: string; created_at: string };
    prGhId: number;
    authorGhId: number;
  }[];
};

export type CommitRow = {
  author_id: number;
  committed_at: string;
};

export type CommentRow = {
  author_id: number;
  created_at: string;
  description: string | null;
};

type AuthorRow = { username: string; profile_picture: string | null };

export type PullRequestRow = {
  id: number;
  title: string;
  author: AuthorRow;
  repositories: { id: number; name: string; projects: { id: number; name: string } };
  commits: (CommitRow & { author_name: string; author: AuthorRow })[];
  comments: CommentRow[];
};

export type DashboardContributor = {
  authorId: number;
  name: string;
  username: string;
  avatar: string | null;
  commitCount: number;
  lastCommitAt: string;
  status: "missing" | "outdated" | "complete";
  newCommits: number;
  description: { text: string; impact: Impact | null; createdAt: string } | null;
};

export type DashboardPR = {
  id: number;
  title: string;
  project: { id: number; name: string };
  repo: { id: number; name: string };
  author: string;
  isComplete: boolean;
  completeCount: number;
  contributorCount: number;
  lastCommitAt: string | null;
  contributors: DashboardContributor[];
};

export type DashboardStats = {
  openPullRequests: number;
  waitingForDescriptions: number;
  descriptionsToWrite: number;
};

export type DashboardFilters = {
  projects: { id: number; name: string }[];
  repos: { id: number; name: string; projectId: number }[];
};

export type DashboardResponse = {
  stats: DashboardStats;
  filters: DashboardFilters;
  pullRequests: DashboardPR[];
};
