# Open PR Dashboard — Requirements V1 + V2

## 1. General description

The Open PR Dashboard is one shared dashboard that shows all open pull requests across all Framna projects, who worked on them, and whether every contributor has written a description. A contributor is a GitHub user who committed to a PR. Bots and merge commits are not counted. Every commit is expected to belong to a GitHub account.

**Goal.** Each contributor describes what they did on a PR and its impact. The descriptions and impact appear on the dashboard and in the PR on GitHub. This gives context, so the next developer who works on the code can get started faster.

On GitHub, Framna is an enterprise. Each project is a GitHub organisation within that enterprise, and each project contains repos.

**V1** is a read-only dashboard: no login, no writing. GitHub data is copied into the database and shown on the dashboard. New comments appear live. Contributors write their description as a comment in the PR on GitHub.

**V2** builds on V1: everything in V1 stays. V2 adds login with GitHub and writing descriptions in the dashboard (mirrored to the PR). Slack reminders move to V3 (section 4).

The frontend (UI) and the backend (BE) are separate applications that communicate with each other. The backend is built in Supabase and consists of:

- **GitHub job:** fetches the open PRs from GitHub once and passes the data through the handlers into the database. After that, changes come in through the webhooks.
- **Handlers:** five handlers that receive, read, parse, map and store the data. A separate webhook handler receives the webhooks from GitHub.
- **Callers:** a Supabase Edge Function that sends all open PRs to the UI in one list, with their project, repo, author, contributors and descriptions. A caller also parses the description in a comment into its parts for display. The UI does the filtering.
- **Helpers:** reusable functions for the latest commit per contributor, the 3-day check and the missing-or-outdated check.
- **Realtime:** Supabase Realtime pushes new comments to the open dashboard, so they appear without reloading.
- **Auth (V2):** login with GitHub through Supabase Auth.
- **Database:** Supabase database with projects, repos, PRs, commits, comments, authors and logins.

The backend connects to GitHub through a GitHub App, the GitHub API and GitHub webhooks. The dashboard reads only from the database, never directly from GitHub.

Vercel is only used to deploy the frontend. It is not part of the architecture.

### 1.1 Description template

The template has the same two parts in the PR comment on GitHub and in the form on the dashboard:

- **What did you do?** — the contributor's own text: what they built or fixed, and why they did it this way.
- **What is the impact?** — a number from 1 (low) to 5 (high).

Example of a description comment on GitHub (the two headings are bold):

```
**What did you do?**
Beginning of V2 of the dashboard: adding the needed data, login and saving data in the database.

**What is the impact?**
5
```

Only comments that follow this template are stored as descriptions. The impact is part of the comment body; it is not stored separately.

In this document, "comment" always means a description: a PR comment that follows this template. Other PR comments are not stored or shown.

A contributor can post several descriptions on the same PR (for example after an update). The latest description per contributor per PR counts.

Each impact score has a label:

| Score | Label |
|---|---|
| 1 | Minimal |
| 2 | Small |
| 3 | Moderate |
| 4 | Large |
| 5 | Major |

In the dashboard form, the contributor writes the text under "What did you do?" and picks the impact on a scale from 1 (Low) to 5 (High). On saving, the backend turns this into a comment that follows the template and posts it on the PR.

On the dashboard, each contributor's description is shown with:

- the text under "What did you do?";
- the impact as a scale of five dots with its label, for example "5 of 5 · Major";
- a status tag (missing, outdated or complete);
- when outdated, the number of new commits since the description, for example "4 new commits since this description (Dec 7)", and an "Update description" button.

A description is outdated when the contributor made new commits after it; the contributor then has to post a new description.

## 2. Requirements

### 2.1 Functional requirements — V1 (read-only dashboard)

**Repositories & data**

| ID | Requirement | Priority |
|---|---|---|
| FR-1.01 | The system connects to GitHub through one GitHub App, installed in the Framna organisations. All repositories of an organisation are connected by default. | Must |
| FR-1.02 | The system fetches all open pull requests from every connected repository, grouped by project (one GitHub organisation = one project). | Must |
| FR-1.03 | For each PR the system records every contributor who committed to it, with their number of commits, the time of their last commit, and the comments. | Must |
| FR-1.04 | All data is stored in the Supabase database. | Must |
| FR-1.05 | The system updates a PR in the database as soon as GitHub reports a change (new or reopened PR, new commit, new or edited comment, PR closed or merged, new repository). | Must |
| FR-1.06 | The system fetches all open PRs once (first fetch). After that, the database is kept up to date through the webhooks (FR-1.05). | Must |

**Dashboard**

| ID | Requirement | Priority |
|---|---|---|
| FR-1.07 | There is one shared dashboard for the whole team that lists all open PRs of all projects. | Must |
| FR-1.08 | For each PR the dashboard shows its title, project, repository, author, contributors and a link to the PR on GitHub. | Must |
| FR-1.09 | On a PR page the dashboard shows the description of each contributor (see section 1.1). | Must |
| FR-1.10 | Each contributor gets a status tag per PR: missing (no description yet), outdated (new commits after their last description) or complete. | Must |
| FR-1.11 | The user can filter PRs by contributor name, by project and by repository. | Must |
| FR-1.12 | A new comment placed on GitHub appears on the dashboard without reloading the page. | Must |

**Descriptions**

| ID | Requirement | Priority |
|---|---|---|
| FR-1.13 | Every contributor who committed to a PR writes a description for that PR, covering all of their changes. If a contributor has several descriptions on a PR, the latest one counts. | Must |
| FR-1.14 | A description states what the contributor did and the impact, as a number from 1 to 5 (no free text for impact). | Must |
| FR-1.15 | In V1 the contributor writes the description as a comment in the PR on GitHub, using the template (section 1.1). | Must |
| FR-1.16 | Descriptions are written by the contributor, not generated by AI. | Must |

**Database (Supabase)**

| ID | Requirement | Priority |
|---|---|---|
| FR-1.18 | The dashboard reads only from the database, never directly from GitHub. | Must |

### 2.2 Functional requirements — V2

**Login**

| ID | Requirement | Priority |
|---|---|---|
| FR-2.01 | Users log in to the dashboard with their GitHub account. | Must |
| FR-2.02 | The system links each login to the matching contributor, so it knows who writes a description. It matches the GitHub user ID from Supabase Auth with authors.gh_id. If there is no matching author, it creates one. | Must |

**Descriptions in the dashboard**

| ID | Requirement | Priority |
|---|---|---|
| FR-2.03 | On the dashboard, by a specific PR, a logged-in contributor can click on 'add description'. That opens a page where they write their description (what they did + impact 1–5). | Must |
| FR-2.04 | A description written in the dashboard is first posted as a comment on that PR in GitHub, under the contributor's own name, and then saved in the database. | Must |
| FR-2.05 | After saving, the new description appears on the dashboard right away, for everyone looking at that PR. | Must |
| FR-2.06 | A contributor can only write a description as themselves, and only on a PR they committed to, where the description is missing or outdated. | Should |
| FR-2.07 | Descriptions written directly in the PR on GitHub keep working as in V1. | Must |

**Database (Supabase) — added to V1**

| ID | Requirement | Priority |
|---|---|---|
| FR-2.16 | Each login is linked to exactly one contributor. | Must |
| FR-2.18 | Each comment stores its GitHub comment ID (never empty). | Must |

### 2.3 Backend requirements

**Platform**

| ID | Requirement | Priority |
|---|---|---|
| BE-01 | The backend is built in Supabase. | Must |
| BE-02 | The frontend and the backend are separate and communicate with each other. | Must |
| BE-03 | Vercel is only used to deploy the frontend. The backend does not run on Vercel. | Must |

**GitHub**

| ID | Requirement | Priority |
|---|---|---|
| BE-04 | The backend uses a GitHub App for access to GitHub. | Must |
| BE-05 | The backend fetches data from GitHub through the GitHub API. | Must |
| BE-06 | The GitHub App listens to these webhook events: `issue_comment`, `pull_request` (including new commits) and `repository`. | Must |
| BE-07 | Webhooks are signed with a webhook secret. The backend verifies the signature of every webhook and rejects webhooks without a valid signature. | Must |
| BE-08 | The GitHub job fetches the open PRs once and passes the data through the handlers into the database. | Must |
| BE-09 | After the first fetch, the database is kept up to date through the webhooks. | Must |
| BE-10 | When the `pull_request` webhook reports that a PR is closed or merged, the PR is removed from the database together with its commits and comments. The database only holds open PRs. | Must |
| BE-11 | When the `pull_request` webhook reports that a PR is opened, reopened or has new commits, the backend fetches that PR's commits and comments through the GitHub API and passes them through the handlers into the database. The webhook itself only contains the PR, not its commits or comments. | Must |
| BE-11a | When the `issue_comment` webhook reports a new or edited comment on a PR, the backend fetches that PR through the GitHub API and passes only that comment through the handlers. The PR's commits and other comments are not fetched again. The webhook contains the issue, not the PR, so the PR is fetched to link the comment to it. Comments on issues (not PRs) are ignored. | Must |
| BE-11b | When the `issue_comment` webhook reports that a comment is deleted, the comment is removed from the database. | Must |
| BE-11c | When the `repository` webhook reports that a repo is deleted, the repo is removed from the database together with its PRs, commits and comments. When a repo is renamed or edited, the repo is updated in the database. A newly created repo is ignored, because it has no PRs yet. | Must |

**Handlers**

| ID | Requirement | Priority |
|---|---|---|
| BE-12 | The receive handler receives the data and orchestrates the other handlers: it passes the data through read → parse → map → store. | Must |
| BE-13 | The read handler reads the needed parts from the data: accounts, repos, PRs, commits and comments. | Must |
| BE-14 | The parse handler checks whether the data matches what the backend expects to receive. Data that does not match is left out. It also checks whether a comment follows the template (section 1.1). | Must |
| BE-15 | The map handler maps the data to the data models in the database. | Must |
| BE-16 | The store handler stores the data in the database. | Must |
| BE-17 | The webhook handler receives the webhooks from GitHub and passes the data to the handlers. | Must |

**Callers**

| ID | Requirement | Priority |
|---|---|---|
| BE-18 | A caller sends all open PRs to the UI in one list. Each PR comes with its project, repo, author, and its contributors with their status and description. | Must |
| BE-19 | The caller runs as a Supabase Edge Function. The frontend calls it with the publishable key, and the caller only reads from the database. | Must |
| BE-20 | Filtering by project, by the repos of that project and by contributor name (FR-1.11) happens in the UI, not in the caller. | Must |
| BE-23 | A caller parses the comment body into the text under "What did you do?" and the impact number under "What is the impact?", and returns the impact in the format the dashboard shows: score of 5 and its label (section 1.1), for example "5 of 5 · Major". | Must |

**Helpers**

| ID | Requirement | Priority |
|---|---|---|
| BE-24 | A helper returns, per PR, the list of contributors (authors) with each contributor's latest commit. | Must |
| BE-25 | A helper checks per contributor whether the description (comment) is missing or outdated. | Must |

**Realtime**

| ID | Requirement | Priority |
|---|---|---|
| BE-26 | Supabase Realtime pushes new comments to the open dashboard, so they appear without reloading (FR-1.12, FR-2.05). | Must |

**Descriptions**

| ID | Requirement | Priority |
|---|---|---|
| BE-27 | Descriptions follow the template in section 1.1. Only comments that follow the template are stored in the database. | Must |
| BE-28 | A description written in the dashboard is sent to the backend. The backend turns it into a comment that follows the template and posts it on the PR on GitHub, as the logged-in user. | Must |
| BE-29 | The webhook is the only way a description gets into the database. A description posted from the dashboard is saved when GitHub sends the `issue_comment` webhook for that comment. | Must |
| BE-29a | When a comment is edited so that it no longer follows the template, the edit is ignored and the old description stays in the database. The edit does not count as a new description, so the status of that contributor (for example outdated) does not change. | Must |
| BE-29b | When a comment that follows the template is edited on GitHub, the description is updated in the database, but its date stays the date the comment was first posted (`created_at`). Editing does not count as a new description: an outdated description stays outdated. To update a description, the contributor posts a new comment (BE-31). | Must |
| BE-30 | Updating a description starts with an empty form. The old description is not carried over. | Must |
| BE-31 | An updated description is posted on GitHub as a new comment. | Must |
| BE-32 | For an outdated description, the dashboard shows the number of commits made after that description and the description's date (for example "4 new commits since this description (Dec 7)"), not all commits. | Must |
| BE-33 | A description is outdated when the contributor made new commits after it. The contributor then has to post a new description. | Must |

**Authentication**

| ID | Requirement | Priority |
|---|---|---|
| BE-34 | Login with GitHub runs through Supabase Auth. | Must |
| BE-35 | The GitHub access token of each login is stored encrypted in Supabase Vault. The login table holds a reference to that Vault secret and is linked to the contributor through the FK contributor_id. The backend finds the login of the logged-in user through their GitHub user ID: authors.gh_id → authors.id → logins.contributor_id. Only the backend can read the decrypted token; the frontend never can. The backend uses this token to post a dashboard description as the logged-in user. | Must |
| BE-36 | The access token expires after 8 hours. At login the backend stores the expiry time in logins.expires_at. Before posting, the backend checks expires_at; if the token has expired, it does not post and asks the user to log in again. | Must |

### 2.4 Data model

Relations:

- A project is a GitHub organisation within the Framna enterprise. `projects.gh_id` is the ID of that organisation.
- A project has one or more repos.
- A repo has one or more PRs.
- A PR has one or more commits.
- A PR has one or more comments.
- Commits and comments each belong to one author. An author can have many commits and comments.
- A login belongs to one contributor (author).

Tables:

| Table | Fields |
|---|---|
| projects | id (int, PK), gh_id (bigint, unique), name (text), description (text) |
| repos | id (int, PK), gh_id (bigint, unique), project_id (int, FK → projects.id), name (text), description (text) |
| pull_requests | id (int, PK), gh_id (bigint, unique), repo_id (int, FK → repos.id), title (text), description (text), author_id (int, FK → authors.id, primary author) |
| authors | id (int, PK), gh_id (bigint, unique), username (text), profile_picture (text, URL) |
| commits | id (int, PK), gh_id (text, commit SHA), description (text), author_id (int, FK → authors.id), author_name (text), pr_id (int, FK → pull_requests.id), committed_at (timestamptz) |
| comments | id (int, PK), gh_id (bigint, unique), message (text, full comment body following the template in section 1.1), author_id (int, FK → authors.id), pr_id (int, FK → pull_requests.id), created_at (timestamptz) |
| logins | id (int, PK), contributor_id (int, unique, FK → authors.id), token_secret_id (uuid, reference to the encrypted GitHub access token in Supabase Vault), expires_at (timestamptz, when the access token expires) |

`committed_at` and `created_at` come from the V1 data model. They are needed for the outdated check.

Closed and merged PRs are removed from the database with their commits and comments (BE-10), so the database only holds open PRs.

## 3. Flows

### 3.1 First fetch (GitHub job)

1. The GitHub job fetches all open PRs once from GitHub through the GitHub API.
2. The data passes through the handlers: receive → read → parse → map → store.
3. The data is in the database.
4. From then on, changes come in through the webhooks (flow 3.2).

### 3.2 Change on GitHub (webhook)

1. Something changes on GitHub and GitHub sends an `issue_comment`, `pull_request` or `repository` webhook.
2. The webhook handler receives the webhook.
3. The data passes through the handlers: receive → read → parse → map → store.
4. The data is in the database.
5. A new comment appears on the open dashboard through Supabase Realtime, without reloading.
6. If the webhook reports that a PR is opened, reopened or has new commits, the backend also fetches that PR's existing commits and comments through the GitHub API and stores them through the handlers.
7. If the webhook reports that a PR is closed or merged, the PR is removed from the database together with its commits and comments, and it disappears from the dashboard.
8. If the webhook reports a new or edited comment on a PR, the backend fetches that PR and stores only that comment through the handlers (BE-11a). An edit that no longer follows the template is ignored (BE-29a).
9. If the webhook reports that a comment is deleted, the comment is removed from the database (BE-11b).
10. If the webhook reports that a repo is deleted, the repo is removed together with its PRs, commits and comments. A renamed or edited repo is updated (BE-11c).

### 3.3 Viewing the dashboard

1. The user opens the dashboard.
2. The UI asks the caller for all open PRs.
3. The caller gets the data from the database and uses the helpers where needed (for example for the status tag: missing, outdated or complete).
4. The caller parses each description into "What did you do?" and the impact, and returns the impact as a score with its label (for example "5 of 5 · Major").
5. The caller sends the data to the UI.
6. The UI filters the list by project, by the repos of that project and by contributor name (FR-1.11).

### 3.4 Writing a description on GitHub

1. A contributor writes a comment in the PR on GitHub according to the template.
2. GitHub sends an `issue_comment` webhook.
3. The handlers check the comment against the template and store it in the database.
4. The description appears on the dashboard through Supabase Realtime.

### 3.5 Login (V2)

1. The user clicks "log in with GitHub" on the dashboard.
2. Supabase Auth handles the login with GitHub.
3. The backend looks up the author whose gh_id matches the GitHub user ID of the login. If there is none, it creates a new author row.
4. The backend creates the login row for that author (contributor_id) and stores the GitHub access token encrypted in Supabase Vault.
5. The backend stores the expiry time (8 hours after login) in expires_at.
6. The user is logged in. When expires_at has passed, the backend asks the user to log in again before it posts a description.

### 3.6 Writing a description in the dashboard (V2)

1. A logged-in contributor clicks "add description" on a PR.
2. A page opens with an empty form: "What did you do?" and "What is the impact?" (1 Low – 5 High).
3. The contributor clicks "Save and post to GitHub".
4. The backend turns the description into a comment that follows the template and posts it on the PR on GitHub, as the logged-in user.
5. GitHub sends an `issue_comment` webhook for the new comment.
6. The handlers store the description in the database (same as flow 3.4).
7. The new description appears on the dashboard through Supabase Realtime, for everyone looking at that PR.

### 3.7 Updating a description (V2)

1. The contributor clicks "Update description" on an outdated description.
2. An empty form opens. The old description is not carried over.
3. The contributor submits the new description.
4. The new description is posted on GitHub as a new comment and reaches the database through the webhook (same as flow 3.6, steps 4–7).

## 4. Out of scope — V3 (Slack reminders)

These requirements are moved to V3 and are not part of this version.

| ID | Requirement | Priority |
|---|---|---|
| FR-2.08 | Reminders for a contributor only start when they have had no new commits in that PR for 3 days, so people who are still working are not disturbed. | Must |
| FR-2.09 | After that, a contributor with a missing or outdated description gets a personal Slack message every day at 08:00 (Europe/Amsterdam). | Must |
| FR-2.10 | Every day at 08:00 the app posts one digest in the shared team channel: which PRs still wait for descriptions, and from whom. | Must |
| FR-2.11 | Reminders to a contributor stop as soon as their description is complete. A PR leaves the digest when all descriptions are complete. | Must |
| FR-2.12 | Each contributor is linked to their Slack user, so personal messages reach the right person. | Must |
| FR-2.13 | Contributors also get reminders by email. | Could |
| FR-2.17 | Each contributor can store their Slack user ID, so personal reminders reach the right person. | Must |
| FR-2.19 | Every sent reminder is stored: for which PR, to which contributor, via which channel (DM or team channel) and when. | Must |
| FR-2.15 | The system sets a status check on each PR that stays pending until every contributor has an up-to-date description. Branch protection or an organisation ruleset requires this check, so the PR cannot be merged before that. | Could |
| BE-V3-00 | A helper checks whether the latest commit is within or outside 3 days, and returns two lists: within 3 days and outside 3 days. | Must |
| BE-V3-01 | The cron job for the Slack reminders runs in Supabase, every day at 08:00 (Europe/Amsterdam). | Must |
| BE-V3-02 | The cron job uses the helpers to decide who gets a reminder. | Must |

## 5. Open questions

| # | Question | Related to |
|---|---|---|
| OQ-1 | Should the parse handler reject a comment that has both template headings but no valid impact (not a number from 1 to 5)? Now such a comment is stored as a description, and the caller returns it with `impact: null`. | FR-1.14, BE-14, BE-23 |
