-- Table privileges for the Data API roles.
-- RLS decides which rows a role may see; these grants decide whether a role may use the table at all.

-- Frontend (anon/authenticated): read only, rows limited by the "Public read" policies
grant usage on schema public to anon, authenticated, service_role;
grant select on projects, repositories, authors, pull_requests, commits, comments
  to anon, authenticated;

-- Backend (service_role, bypasses RLS): read and upsert
grant select, insert, update on projects, repositories, authors, pull_requests, commits, comments
  to service_role;
grant usage, select on all sequences in schema public to service_role;
