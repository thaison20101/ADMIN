create table if not exists card_progress (
  owner text not null,
  card_id text not null,
  owned boolean not null,
  updated_at timestamptz not null default now(),
  primary key (owner, card_id)
);
