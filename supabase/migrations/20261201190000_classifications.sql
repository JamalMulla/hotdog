create table classifications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Anonymous per-browser ID from the visitor cookie; stands in for a user until there's auth.
  user_id uuid not null,
  file_name text not null,
  image_path text not null,
  hotdog boolean not null,
  confidence real not null,
  model text not null,
  zdr boolean not null,
  latency_ms integer not null,
  -- Whether a person marked the verdict correct, and who.
  feedback boolean,
  feedback_by uuid,
  feedback_at timestamptz
);

create index classifications_created_at on classifications (created_at desc);

-- Only the server (with the secret key) reads and writes; no public access.
alter table classifications enable row level security;

insert into storage.buckets (id, name, public) values ('images', 'images', false);
