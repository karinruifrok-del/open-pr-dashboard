create table projects (
    id int generated always as identity primary key,
    gh_id bigint not null unique,
    name text not null,
    description text
);

create table repositories (
    id int generated always as identity primary key,
    gh_id bigint not null unique,
    name text not null,
    description text,
    project_id int not null references projects(id) on delete cascade
);

create table authors (
    id int generated always as identity primary key,
    gh_id bigint not null unique,
    username text not null,
    profile_picture text
);

create table pull_requests (
    id int generated always as identity primary key,
    gh_id bigint not null unique,
    repository_id int not null references repositories(id) on delete cascade,
    title text not null,
    description text,
    author_id int not null references authors(id)
);

create table commits (
    id int generated always as identity primary key,
    gh_id text not null,
    description text,
    committed_at timestamptz not null,
    author_id int not null references authors(id),
    author_name text not null,
    pull_request_id int not null references pull_requests(id) on delete cascade,
    unique (gh_id, pull_request_id)
);

create table comments (
    id int generated always as identity primary key,
    gh_id bigint not null unique,
    description text,
    created_at timestamptz not null,
    author_id int not null references authors(id),
    pull_request_id int not null references pull_requests(id) on delete cascade
);

-- Row Level Security(RLS): everyone may read, only the backend (service role) may write
alter table projects      enable row level security;
alter table repositories  enable row level security;
alter table authors       enable row level security;
alter table pull_requests enable row level security;
alter table commits       enable row level security;
alter table comments      enable row level security;

create policy "Public read" on projects
  for select to anon, authenticated using (true);

create policy "Public read" on repositories
  for select to anon, authenticated using (true);

create policy "Public read" on authors
  for select to anon, authenticated using (true);

create policy "Public read" on pull_requests
  for select to anon, authenticated using (true);

create policy "Public read" on commits
  for select to anon, authenticated using (true);

create policy "Public read" on comments
  for select to anon, authenticated using (true);
