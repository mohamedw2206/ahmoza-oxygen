-- Ahmoza Oxygen — orders schema (Supabase / Postgres)
-- Access is ONLY through the security-definer RPCs below.
-- RLS is enabled on public.orders with NO policies, so the anon role
-- cannot read or write the table directly through PostgREST.

create sequence if not exists public.order_number_seq start with 1;

create table if not exists public.orders (
  id            bigint generated always as identity primary key,
  order_number  text unique not null
                default ('AHM-' || lpad(nextval('public.order_number_seq')::text, 5, '0')),
  customer_name text,
  phone         text,
  governorate   text,
  address       text,
  notes         text,
  items         jsonb,
  subtotal      numeric,
  delivery_fee  numeric,
  total         numeric,
  payment_method text,
  status        text default 'جديد',
  created_at    timestamptz default now()
);

alter table public.orders enable row level security;
-- (intentionally no policies: direct anon access is denied)

-- ---------------------------------------------------------------------------
-- place_order: validates items against the real catalogue (5L=1399, 10L=1999)
-- and recomputes subtotal / delivery fee / total server-side.
-- Delivery: 50 EGP flat, FREE when subtotal >= 2000 EGP.
-- ---------------------------------------------------------------------------
create or replace function public.place_order(
  p_customer_name text,
  p_phone         text,
  p_governorate   text,
  p_address       text,
  p_notes         text,
  p_items         jsonb,
  p_subtotal      numeric,
  p_delivery_fee  numeric,
  p_total         numeric,
  p_payment_method text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item         jsonb;
  v_id           text;
  v_qty          int;
  v_price        numeric;
  v_subtotal     numeric := 0;
  v_delivery     numeric;
  v_total        numeric;
  v_items        jsonb := '[]'::jsonb;
  v_order_number text;
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 3 then
    raise exception 'invalid customer name';
  end if;
  if p_phone is null or trim(p_phone) !~ '^01[0-9]{9}$' then
    raise exception 'invalid phone number';
  end if;
  if p_governorate is null or length(trim(p_governorate)) = 0 then
    raise exception 'invalid governorate';
  end if;
  if p_address is null or length(trim(p_address)) < 5 then
    raise exception 'invalid address';
  end if;
  if p_payment_method is null or p_payment_method not in ('cod', 'wallet') then
    raise exception 'invalid payment method';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'empty items';
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_id  := v_item ->> 'id';
    v_qty := coalesce((v_item ->> 'qty')::int, 0);
    if v_qty < 1 or v_qty > 50 then
      raise exception 'invalid quantity';
    end if;
    if v_id = '5l' then
      v_price := 1399;
    elsif v_id = '10l' then
      v_price := 1999;
    else
      raise exception 'unknown product';
    end if;
    v_subtotal := v_subtotal + v_price * v_qty;
    v_items := v_items || jsonb_build_object(
      'id', v_id, 'qty', v_qty, 'price', v_price,
      'name_ar', case when v_id = '5l' then 'أكسجين 5 لتر' else 'أكسجين 10 لتر' end,
      'name_en', case when v_id = '5l' then 'Oxygen 5L' else 'Oxygen 10L' end
    );
  end loop;

  v_delivery := case when v_subtotal >= 2000 then 0 else 50 end;
  v_total    := v_subtotal + v_delivery;

  insert into public.orders
    (customer_name, phone, governorate, address, notes, items,
     subtotal, delivery_fee, total, payment_method)
  values
    (trim(p_customer_name), trim(p_phone), trim(p_governorate), trim(p_address),
     nullif(trim(coalesce(p_notes, '')), ''), v_items,
     v_subtotal, v_delivery, v_total, p_payment_method)
  returning order_number into v_order_number;

  return v_order_number;
end;
$$;

-- ---------------------------------------------------------------------------
-- track_order: returns the order only when BOTH number and phone match.
-- ---------------------------------------------------------------------------
create or replace function public.track_order(
  p_order_number text,
  p_phone        text
) returns table (
  order_number   text,
  status         text,
  items          jsonb,
  subtotal       numeric,
  delivery_fee   numeric,
  total          numeric,
  payment_method text,
  created_at     timestamptz,
  customer_name  text,
  governorate    text
)
language sql
security definer
set search_path = public
as $$
  select o.order_number, o.status, o.items, o.subtotal, o.delivery_fee,
         o.total, o.payment_method, o.created_at, o.customer_name, o.governorate
  from public.orders o
  where o.order_number = upper(trim(p_order_number))
    and o.phone = trim(p_phone);
$$;

-- ---------------------------------------------------------------------------
-- Admin RPCs (passcode-checked inside each function).
-- ---------------------------------------------------------------------------
create or replace function public.admin_list_orders(p_passcode text)
returns setof public.orders
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_passcode is distinct from 'Ahmoza@2026' then
    raise exception 'unauthorized';
  end if;
  return query
    select * from public.orders o order by o.created_at desc limit 100;
end;
$$;

create or replace function public.admin_update_status(
  p_passcode     text,
  p_order_number text,
  p_status       text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated int;
begin
  if p_passcode is distinct from 'Ahmoza@2026' then
    raise exception 'unauthorized';
  end if;
  if p_status not in ('جديد', 'تم التأكيد', 'جاري الشحن', 'تم التسليم', 'ملغي') then
    raise exception 'invalid status';
  end if;
  update public.orders
     set status = p_status
   where order_number = upper(trim(p_order_number));
  get diagnostics v_updated = row_count;
  if v_updated = 0 then
    raise exception 'order not found';
  end if;
  return upper(trim(p_order_number));
end;
$$;

create or replace function public.admin_delete_order(
  p_passcode     text,
  p_order_number text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted int;
begin
  if p_passcode is distinct from 'Ahmoza@2026' then
    raise exception 'unauthorized';
  end if;
  delete from public.orders
   where order_number = upper(trim(p_order_number));
  get diagnostics v_deleted = row_count;
  if v_deleted = 0 then
    raise exception 'order not found';
  end if;
  return upper(trim(p_order_number));
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants: anon may execute the RPCs (and nothing else on the table).
-- ---------------------------------------------------------------------------
grant execute on function public.place_order(text, text, text, text, text, jsonb, numeric, numeric, numeric, text) to anon;
grant execute on function public.track_order(text, text) to anon;
grant execute on function public.admin_list_orders(text) to anon;
grant execute on function public.admin_update_status(text, text, text) to anon;
grant execute on function public.admin_delete_order(text, text) to anon;

notify pgrst, 'reload schema';
