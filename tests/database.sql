begin;
do $$
declare a jsonb; b jsonb; k text:=repeat('a',64); fixture_code text:=translate(upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),'01','AB'); fixture_code2 text:=translate(upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)),'01','AB'); gid text;
begin
 if has_table_privilege('anon','public.ml_cases','select') or has_table_privilege('authenticated','public.ml_gifts','select') or has_function_privilege('anon','public.ml_action(text,text,text,jsonb)','execute') or has_function_privilege('authenticated','public.ml_action(text,text,text,jsonb)','execute') then raise exception 'public privileges leak'; end if;
 if (select count(*) from pg_class where oid in ('public.ml_cases'::regclass,'public.ml_gifts'::regclass) and relrowsecurity)<>2 then raise exception 'missing RLS'; end if;
 a:=public.ml_action('create',fixture_code,k,'{"zone":"America/Tegucigalpa","name":"Beta test"}');
 if to_timestamp((a->>'unlockAt')::double precision/1000)<>timestamptz '2027-01-01 06:00:00+00' then raise exception 'Honduras midnight wrong'; end if;
 b:=public.ml_action('create',fixture_code2,k,'{"zone":"America/New_York","name":"Beta test"}');
 if to_timestamp((b->>'unlockAt')::double precision/1000)<>timestamptz '2027-01-01 05:00:00+00' then raise exception 'NY midnight wrong'; end if;
 -- test fixture uses dates relative to server, rollback restores everything
 update public.ml_cases set unlock_at=clock_timestamp()+interval '1 day' where ml_cases.code=fixture_code;
 a:=public.ml_action('send',fixture_code,null,'{"type":"carta","color":"#f6dca9","sender":"TEST_SENDER","message":"TEST_SECRET"}');
 gid:=a->'gifts'->0->>'id';
 if gid is null or a::text like '%TEST_SECRET%' or a::text like '%TEST_SENDER%' then raise exception 'send response leak'; end if;
 a:=public.ml_action('owner',fixture_code,k);
 if a::text like '%TEST_SECRET%' or a::text like '%TEST_SENDER%' then raise exception 'early owner leak'; end if;
 if public.ml_action('owner',fixture_code,repeat('b',64))->>'error'<>'unauthorized' then raise exception 'bad private key accepted'; end if;
 if public.ml_action('unpack',fixture_code,k)->>'error'<>'sealed' then raise exception 'early unpack accepted'; end if;
 if public.ml_action('read',fixture_code,k,jsonb_build_object('id',gid))->>'error'<>'sealed' then raise exception 'early read accepted'; end if;
 update public.ml_cases set unlock_at=clock_timestamp()-interval '1 second' where ml_cases.code=fixture_code;
 if public.ml_action('send',fixture_code,null,'{"type":"carta","color":"#f6dca9","sender":"TEST","message":"late"}')->>'error'<>'closed' then raise exception 'late submission accepted'; end if;
 a:=public.ml_action('owner',fixture_code,k);if a::text like '%TEST_SECRET%' then raise exception 'leak before unpack'; end if;
 a:=public.ml_action('unpack',fixture_code,k);if a->'gifts'->0->>'message'<>'TEST_SECRET' then raise exception 'owner cannot reveal'; end if;
 a:=public.ml_action('public',fixture_code,null);if a::text like '%TEST_SECRET%' or a::text like '%TEST_SENDER%' then raise exception 'public reveal'; end if;
 a:=public.ml_action('read',fixture_code,k,jsonb_build_object('id',gid));if a->'gifts'->0->>'opened'<>'true' then raise exception 'read state not persisted'; end if;
 if public.ml_action('read',fixture_code2,k,jsonb_build_object('id',gid))->>'error' is null then raise exception 'cross-case read'; end if;
 -- Confirm new gifts can be accepted without changing old types.
 update public.ml_cases set unlock_at=clock_timestamp()+interval '1 day' where ml_cases.code=fixture_code2;
 a:=public.ml_action('send',fixture_code2,null,'{"type":"frase","color":"#f6dca9","sender":"TEST","message":"fixture"}');
 if a->>'error' is not null or not exists (select 1 from jsonb_array_elements(a->'gifts') x where x->>'type'='frase') then raise exception 'frase rejected'; end if;
 a:=public.ml_action('send',fixture_code2,null,'{"type":"regalito","color":"#f6dca9","sender":"TEST","message":"fixture"}');
 if a->>'error' is not null or not exists (select 1 from jsonb_array_elements(a->'gifts') x where x->>'type'='regalito') then raise exception 'regalito rejected'; end if;
end $$;
rollback;
select 'PASS: timestamps, RLS/grants, anonymous/owner sealing, cutoff, ownership, read state and new gift types' as result;
