begin;
create policy ml_cases_deny_client on public.ml_cases for all to anon,authenticated using (false) with check (false);
create policy ml_gifts_deny_client on public.ml_gifts for all to anon,authenticated using (false) with check (false);
revoke execute on function public.rls_auto_enable() from public,anon,authenticated;
commit;
