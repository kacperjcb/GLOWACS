begin;

create table if not exists glowacs.xp_ranking_members (
  person_id uuid primary key references glowacs.people(id) on delete cascade
);
alter table glowacs.xp_ranking_members enable row level security;
revoke all on glowacs.xp_ranking_members from public, anon, authenticated;

create or replace function public.glowacs_xp_ranking(op text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
begin
  if op = 'join' then
    if not exists (select 1 from glowacs.people where id = me) then
      raise exception 'account_required';
    end if;
    insert into glowacs.xp_ranking_members (person_id) values (me) on conflict do nothing;
  elsif op = 'leave' then
    delete from glowacs.xp_ranking_members where person_id = me;
  elsif op is distinct from 'list' then
    raise exception 'invalid_operation';
  end if;

  return (
    with training_days as (
      select p.id,
        case
          when btrim(p.label) = '' or p.label ~* '@|^Użytkownik\s+[0-9a-f]{8}$|^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
          then 'Anonim'
          else btrim(p.label)
        end as alias,
        count(distinct d.day) as days
      from glowacs.xp_ranking_members m
      join glowacs.people p on p.id = m.person_id
      cross join lateral jsonb_array_elements(
        case when jsonb_typeof(p.logbook->'history') = 'array' then p.logbook->'history' else '[]'::jsonb end
      ) as h(workout)
      cross join lateral (select h.workout->>'date' as day) d
      where d.day <= to_char(current_date, 'YYYY-MM-DD')
        and case
          when d.day ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' and left(d.day, 4) <> '0000'
          then to_char(make_date(left(d.day, 4)::int, substring(d.day from 6 for 2)::int, 1)
            + (right(d.day, 2)::int - 1), 'YYYY-MM-DD') = d.day
          else false
        end
        and exists (
          select 1 from jsonb_array_elements(
            case when jsonb_typeof(h.workout->'items') = 'array' then h.workout->'items' else '[]'::jsonb end
          ) as i(item)
          where case when jsonb_typeof(i.item->'sets') = 'array' then jsonb_array_length(i.item->'sets') > 0 else false end
        )
      group by p.id, p.label
      order by days desc, p.id
      limit 15
    )
    select jsonb_build_object(
      'joined', exists (select 1 from glowacs.xp_ranking_members where person_id = me),
      'rows', coalesce(jsonb_agg(jsonb_build_object(
        'alias', alias,
        'level', floor((1 + sqrt(1 + 8 * days::numeric)) / 2)::int,
        'xp', days * 50
      ) order by days desc, id), '[]'::jsonb)
    ) from training_days
  );
end;
$$;

revoke all on function public.glowacs_xp_ranking(text) from public, anon, authenticated;
grant execute on function public.glowacs_xp_ranking(text) to anon, authenticated;

commit;
