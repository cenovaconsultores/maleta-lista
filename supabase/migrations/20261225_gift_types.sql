-- Preserve legacy postal gifts; extend the allowed gift kinds without changing RLS.
begin;
alter table public.ml_gifts drop constraint ml_gifts_kind_check;
alter table public.ml_gifts add constraint ml_gifts_kind_check
  check (kind in ('postal','carta','boleto','etiqueta','recuerdo','frase','regalito'));
commit;
