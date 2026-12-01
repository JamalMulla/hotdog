-- Everyone who has signed in, and whether they're an admin.
create table members (
  id text primary key,
  name text not null,
  email text not null,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now()
);
alter table members enable row level security;

insert into members (id, name, email)
select distinct on (user_id) user_id, user_name, user_email
from classifications
order by user_id, created_at desc;

-- One row of team-wide settings, chosen by admins.
create table team_settings (
  id boolean primary key default true check (id),
  model text not null,
  zdr boolean not null default true
);
alter table team_settings enable row level security;
insert into team_settings (model) values ('anthropic/claude-haiku-5.5');

-- Stats for the whole team, or for one user when only_user is given.
drop function classification_stats();
create function classification_stats(only_user text default null) returns json
language sql stable as $$
  with c as (select * from classifications where only_user is null or user_id = only_user)
  select json_build_object(
    'total', (select count(*) from c),
    'hotdogs', (select count(*) from c where hotdog),
    'reviewed', (select count(*) from c where feedback is not null),
    'correct', (select count(*) from c where feedback),
    'avgLatencyMs', (select coalesce(avg(latency_ms), 0)::int from c),
    'costUsd', (select coalesce(sum(cost_usd), 0) from c),
    'byModel', (
      select coalesce(json_agg(m order by m.total desc), '[]')
      from (
        select
          model,
          count(*) as total,
          count(*) filter (where hotdog) as hotdogs,
          count(*) filter (where feedback is not null) as reviewed,
          count(*) filter (where feedback) as correct,
          avg(latency_ms)::int as "avgLatencyMs",
          coalesce(sum(cost_usd), 0) as "costUsd"
        from c
        group by model
      ) m
    ),
    'byUser', (
      select coalesce(json_agg(u order by u."costUsd" desc), '[]')
      from (
        select
          user_id as "userId",
          max(user_name) as name,
          max(user_email) as email,
          count(*) as total,
          coalesce(sum(cost_usd), 0) as "costUsd"
        from c
        group by user_id
      ) u
    ),
    'byDay', (
      select json_agg(d order by d.day)
      from (
        select day::date, count(c.id) as total
        from generate_series(current_date - 13, current_date, interval '1 day') day
        left join c on (c.created_at at time zone 'utc')::date = day::date
        group by day
      ) d
    )
  );
$$;

revoke execute on function classification_stats(text) from public, anon, authenticated;
