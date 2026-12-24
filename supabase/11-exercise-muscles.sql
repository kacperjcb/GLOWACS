begin;

alter table glowacs.catalog add column if not exists muscles text not null default '' check (length(muscles) <= 200);

create or replace function public.glowacs_catalog() returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id','global-'||id::text,'name',title,
 'mode',mode,'desc',details,'muscles',muscles,'mine',coalesce(creator=auth.uid(),false)) order by created desc,id),'[]'::jsonb)
 from glowacs.catalog
$$;

create or replace function public.glowacs_publish(op text,args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid();
 admin_ok boolean;
 item uuid;
 title_in text:=btrim(regexp_replace(args->>'name','[[:space:]]+',' ','g'));
begin
 select p.kind='admin' into admin_ok from glowacs.people p join auth.users u on u.id=p.id
 where p.id=me and u.email_confirmed_at is not null;
 if not found then raise exception 'verified_account_required'; end if;
 if op='create' then
  perform pg_advisory_xact_lock(hashtext(me::text));
  if (select count(*) from glowacs.catalog where creator=me and created>now()-interval '1 hour')>=30 then raise exception 'catalog_limit'; end if;
  insert into glowacs.catalog(creator,title,mode,details,muscles)
  values(me,title_in,args->>'mode',btrim(coalesce(args->>'desc','')),btrim(coalesce(args->>'muscles',''))) returning id into item;
  return (select jsonb_build_object('id','global-'||id::text,'name',title,'mode',mode,'desc',details,'muscles',muscles,'mine',true) from glowacs.catalog where id=item);
 elsif op='remove' then
  delete from glowacs.catalog where id=(args->>'id')::uuid and (creator=me or admin_ok);
  if not found then raise exception 'forbidden'; end if;
  return '{"ok":true}'::jsonb;
 end if;
 raise exception 'forbidden';
end $$;

notify pgrst,'reload schema';

commit;

