// deno-lint-ignore-file no-explicit-any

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
