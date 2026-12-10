// deno-lint-ignore-file no-explicit-any
import type { MappedData, ReadData } from "../types.ts";

export function map(data: ReadData): MappedData {
  const authors = new Map<number, MappedData["authors"][number]>();

  // Adds an author (but only once per gh_id) and returns their gh_id
  const addAuthor = (user: any): number => {
    authors.set(user.id, {
      gh_id: user.id,
      username: user.login,
      profile_picture: user.avatar_url ?? null,
    });
    return user.id;
  };

  const projects = data.accounts.map(({ account, org }) => ({
    gh_id: account.id,
    name: account.login,
    description: org?.description ?? null,
  }));

  const repos = data.repos.map(({ repo, accountGhId }) => ({
    row: { gh_id: repo.id, name: repo.name, description: repo.description ?? null },
    accountGhId,
  }));

  const pulls = data.pulls.map(({ pr, repoGhId }) => ({
    row: { gh_id: pr.id, title: pr.title, description: pr.body ?? null },
    repoGhId,
    authorGhId: addAuthor(pr.user),
  }));

  const commits = data.commits.map(({ commit, prGhId }) => ({
    row: {
      gh_id: commit.sha,
      description: commit.commit.message,
      author_name: commit.commit.author.name,
      committed_at: commit.commit.author.date,
    },
    prGhId,
    authorGhId: addAuthor(commit.author),
  }));

  const comments = data.comments.map(({ comment, prGhId }) => ({
    row: { gh_id: comment.id, description: comment.body, created_at: comment.created_at },
    prGhId,
    authorGhId: addAuthor(comment.user),
  }));

  return { projects, repos, authors: [...authors.values()], pulls, commits, comments };
}
