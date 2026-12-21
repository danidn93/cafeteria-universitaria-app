-- Run in the Supabase SQL Editor for the cafeteria project.
-- The app currently uses its own app_session cookie and the anon Supabase client.
-- Like get_user_last_month_rank, this endpoint accepts an opaque user UUID.
-- It returns only that UUID's aggregate position and the total number of participants,
-- not names, order data, scores, or other users' identifiers.
-- Do not use this function as an authorization check; app_session is not a signed JWT.
begin;
create or replace function public.get_user_2026_cafe_rank(p_user_id uuid)
returns table("position" bigint, participants bigint)
language sql
stable
security definer
set search_path = ''
as $$
  with totals as (
    select p.user_id, count(*) as n
    from public.pedidos_pwa p
    where p.estado = 'entregado'
      and p.created_at >= timestamptz '2026-01-01 00:00:00-05'
      and p.created_at < timestamptz '2027-01-01 00:00:00-05'
      and p.user_id is not null
    group by p.user_id
  ), ranked as (
    select user_id, rank() over(order by n desc) as "position",
      count(*) over() as participants
    from totals
  )
  select r."position", r.participants from ranked r where r.user_id = p_user_id;
$$;
revoke all on function public.get_user_2026_cafe_rank(uuid) from public;
grant execute on function public.get_user_2026_cafe_rank(uuid) to anon, authenticated;
commit;
