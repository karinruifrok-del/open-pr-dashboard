// deno-lint-ignore-file no-explicit-any
import type { ReadData } from "../types.ts";

// Shape: has the object the fields we need?
const isNumber = (v: any) => typeof v === "number";
const isString = (v: any) => typeof v === "string";

const isValidUser = (u: any) => isNumber(u?.id) && isString(u?.login);

const isValidAccount = ({ account }: any) => isNumber(account?.id) && isString(account?.login);

const isValidRepo = ({ repo }: any) => isNumber(repo?.id) && isString(repo?.name);

const isValidPull = ({ pr }: any) =>
  isNumber(pr?.id) && isString(pr?.title) && isValidUser(pr?.user);

const isValidCommit = ({ commit }: any) =>
  isString(commit?.sha) &&
  isString(commit?.commit?.message) &&
  isString(commit?.commit?.author?.name) &&
  isString(commit?.commit?.author?.date) &&
  Array.isArray(commit?.parents) &&
  isValidUser(commit?.author);

const isValidComment = ({ comment }: any) =>
  isNumber(comment?.id) && isString(comment?.created_at) && isValidUser(comment?.user);

// Contents: does it fit our requirements?
export function isDescription(body: string): boolean {
  return body.includes("**What did you do?**") && body.includes("**What is the impact?**");
}

const isContributorCommit = ({ commit }: any) =>
  commit.author.type !== "Bot" && // no bot
  commit.parents.length <= 1; // no merge-commit

const isDescriptionComment = ({ comment }: any) => isDescription(comment.body ?? "");

// Parse: keep only the data that is valid
export function parse(data: ReadData): ReadData {
  return {
    accounts: data.accounts.filter(isValidAccount),
    repos: data.repos.filter(isValidRepo),
    pulls: data.pulls.filter(isValidPull),
    commits: data.commits.filter(isValidCommit).filter(isContributorCommit),
    comments: data.comments.filter(isValidComment).filter(isDescriptionComment),
  };
}
