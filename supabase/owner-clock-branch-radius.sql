-- 6.03: return branch radius so the owner location map
-- shows the radius circle instead of the not-set warning.
drop function if exists public.owner_clock_branches(uuid);
create function public.owner_clock_branches(p_org uuid)
returns table (id uuid, name text, address text,
lat double precision, lng double precision,
default_language text, timezone text, pay_period jsonb,
radius_m int)
language sql stable security definer set search_path = public as $$
select b.id, b.name, b.address, b.lat, b.lng,
b.default_language, b.timezone, b.pay_period, b.radius_m
from public.branches b
where b.org_id = p_org and public.is_owner()
order by b.name;
$$;
revoke all on function public.owner_clock_branches(uuid) from public;
grant execute on function public.owner_clock_branches(uuid)
to authenticated;
