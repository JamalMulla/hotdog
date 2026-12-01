-- What each classification actually cost and where it ran, as reported by OpenRouter.
alter table classifications add column cost_usd double precision;
alter table classifications add column generation_id text;
alter table classifications add column provider text;

create or replace function classification_stats() returns json
language sql stable as $$
  select json_build_object(
    'total', (select count(*) from classifications),
    'hotdogs', (select count(*) from classifications where hotdog),
    'reviewed', (select count(*) from classifications where feedback is not null),
    'correct', (select count(*) from classifications where feedback),
    'avgLatencyMs', (select coalesce(avg(latency_ms), 0)::int from classifications),
    'costUsd', (select coalesce(sum(cost_usd), 0) from classifications),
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
        from classifications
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
        from classifications
        group by user_id
      ) u
    ),
    'byDay', (
      select json_agg(d order by d.day)
      from (
        select day::date, count(c.id) as total
        from generate_series(current_date - 13, current_date, interval '1 day') day
        left join classifications c on (c.created_at at time zone 'utc')::date = day::date
        group by day
      ) d
    )
  );
$$;

revoke execute on function classification_stats() from public, anon, authenticated;
