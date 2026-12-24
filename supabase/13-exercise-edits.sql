begin;

create table if not exists glowacs.exercise_overrides (
  exercise_id text primary key check (exercise_id ~ '^(og-[0-9]+-[0-9]+|gym-[a-z0-9-]+)$' and length(exercise_id) <= 160),
  title text not null check (length(title) between 1 and 160),
  muscles text not null check (length(muscles) <= 200),
  details text not null check (length(details) <= 600)
);
alter table glowacs.exercise_overrides enable row level security;
revoke all on glowacs.exercise_overrides from public, anon, authenticated;

create or replace function public.glowacs_library_overrides()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(exercise_id, jsonb_build_object(
    'name', title, 'muscles', muscles, 'desc', details
  )), '{}'::jsonb) from glowacs.exercise_overrides
$$;

create or replace function public.glowacs_edit_exercise(args jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  is_admin boolean;
  exercise text := args->>'id';
  new_title text := btrim(regexp_replace(coalesce(args->>'name', ''), '[[:space:]]+', ' ', 'g'));
  new_muscles text := btrim(coalesce(args->>'muscles', ''));
  new_details text := btrim(coalesce(args->>'desc', ''));
  edited glowacs.catalog%rowtype;
begin
  select p.kind = 'admin' into is_admin
  from glowacs.people p join auth.users u on u.id = p.id
  where p.id = me and u.email_confirmed_at is not null;
  if not found then raise exception 'verified_account_required'; end if;

  if exercise ~ '^global-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
    update glowacs.catalog
    set title = new_title, muscles = new_muscles, details = new_details
    where id = substring(exercise from 8)::uuid and (creator = me or is_admin)
    returning * into edited;
    if not found then raise exception 'forbidden'; end if;
    return jsonb_build_object('id', exercise, 'name', edited.title, 'mode', edited.mode,
      'muscles', edited.muscles, 'desc', edited.details, 'mine', edited.creator = me);
  end if;

  if not is_admin or not coalesce(exercise ~ '^(og-[0-9]+-[0-9]+|gym-[a-z0-9-]+)$', false) then
    raise exception 'forbidden';
  end if;
  insert into glowacs.exercise_overrides (exercise_id, title, muscles, details)
    values (exercise, new_title, new_muscles, new_details)
    on conflict (exercise_id) do update
    set title = excluded.title, muscles = excluded.muscles, details = excluded.details;
  return jsonb_build_object('name', new_title, 'muscles', new_muscles, 'desc', new_details);
end;
$$;

revoke all on function public.glowacs_library_overrides() from public, anon, authenticated;
grant execute on function public.glowacs_library_overrides() to anon, authenticated;
revoke all on function public.glowacs_edit_exercise(jsonb) from public, anon, authenticated;
grant execute on function public.glowacs_edit_exercise(jsonb) to authenticated;

commit;
