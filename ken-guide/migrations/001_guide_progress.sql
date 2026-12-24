create table if not exists guide_progress (
  owner text not null,
  step_id text not null,
  done boolean not null,
  updated_at timestamptz not null default now(),
  primary key (owner, step_id)
);
