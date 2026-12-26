begin;
alter table public.ml_cases add column creator_country text check(creator_country ~ '^[A-Z]{2}$' and creator_country <> 'XX');
create or replace function public.ml_action(p_action text,p_code text,p_hash text default null,p_data jsonb default '{}')
returns jsonb language plpgsql security invoker set search_path='' as $$
declare c public.ml_cases%rowtype; owner_ok boolean; is_open boolean; g jsonb; now_at timestamptz;
begin
 if p_action='create' then
   if not exists(select 1 from pg_catalog.pg_timezone_names where name=p_data->>'zone') then raise exception 'invalid_zone'; end if;
   insert into public.ml_cases(code,secret_hash,design,zone,unlock_at,creator_country)
   values(p_code,p_hash,p_data-'creator_country',p_data->>'zone',timestamp '2027-01-01 00:00:00' at time zone (p_data->>'zone'),
   case when p_data->>'creator_country' ~ '^[A-Z]{2}$' and p_data->>'creator_country' <> 'XX' then p_data->>'creator_country' else null end) returning * into c;
 else
   select * into c from public.ml_cases where code=p_code for update;
   if not found then return jsonb_build_object('error','not_found'); end if;
 end if;
 now_at:=clock_timestamp();
 owner_ok:=coalesce(c.secret_hash=p_hash,false);
 is_open:=now_at>=c.unlock_at;
 if p_action in ('owner','edit','unpack','read') and not owner_ok then return jsonb_build_object('error','unauthorized'); end if;
 if p_action='create' and is_open then raise exception 'closed';
 elsif p_action='edit' then
   update public.ml_cases set design=(p_data-'creator_country')||jsonb_build_object('zone',c.zone) where code=p_code returning * into c;
 elsif p_action='send' then
   if is_open then return jsonb_build_object('error','closed'); end if;
   insert into public.ml_gifts(case_code,kind,color,sender,message)
   values(p_code,p_data->>'type',p_data->>'color',p_data->>'sender',p_data->>'message');
 elsif p_action='unpack' then
   if not is_open then return jsonb_build_object('error','sealed'); end if;
   update public.ml_cases set unpacked=true where code=p_code returning * into c;
 elsif p_action='read' then
   if not is_open or not c.unpacked then return jsonb_build_object('error','sealed'); end if;
   update public.ml_gifts set opened=true where case_code=p_code and id=(p_data->>'id')::uuid;
   if not found then return jsonb_build_object('error','not_found'); end if;
 elsif p_action not in ('create','public','owner') then return jsonb_build_object('error','bad_request');
 end if;
 select coalesce(jsonb_agg(
   jsonb_build_object('id',id,'type',kind,'color',color,'opened',case when owner_ok and is_open and c.unpacked then opened else false end)
   ||case when owner_ok and p_action in ('owner','unpack','read','edit') and is_open and c.unpacked then jsonb_build_object('sender',sender,'message',message) else '{}'::jsonb end
   order by created_at,id),'[]'::jsonb)
 into g from public.ml_gifts where case_code=p_code;
 return c.design || jsonb_build_object('code',c.code,'zone',c.zone,'unlockAt',extract(epoch from c.unlock_at)*1000,'serverNow',extract(epoch from now_at)*1000,'closed',is_open,'unpacked',owner_ok and c.unpacked,'gifts',g);
end;
$$;
revoke all on function public.ml_action(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.ml_action(text,text,text,jsonb) to service_role;
commit;
