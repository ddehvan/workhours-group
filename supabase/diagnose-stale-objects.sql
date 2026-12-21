-- Diagnostic only: READ-ONLY. Lists every live object that still
-- references a dropped prototype table/column (shifts,
-- shift_people, group_invites, group_members, workspace_id).
-- Run in Supabase SQL Editor and read the result rows; this file
-- creates, drops and updates nothing.
-- preserve-invitee-links.sql no longer depends on this list: it
-- creates empty stub tables for the dropped names first, so any
-- object below stops erroring during the migration, drops the
-- stale triggers/functions it safely can, and drops the stubs at
-- the end only if nothing below still references them.
select kind, schema_name, object_name, detail
from (
  select 'function' as kind, n.nspname as schema_name,
    p.proname || '(' ||
      pg_get_function_identity_arguments(p.oid) || ')' as object_name,
    left(regexp_replace(p.prosrc, '\s+', ' ', 'g'), 300) as detail
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname not in ('pg_catalog', 'information_schema')
    and p.prosrc ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'trigger', n.nspname,
    rel.relname || '.' || t.tgname,
    'function: ' || p.proname
  from pg_trigger t
  join pg_class rel on rel.oid = t.tgrelid
  join pg_namespace n on n.oid = rel.relnamespace
  join pg_proc p on p.oid = t.tgfoid
  where not t.tgisinternal
    and n.nspname not in ('pg_catalog', 'information_schema')
    and p.prosrc ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'event trigger', 'pg_catalog', e.evtname,
    'function: ' || p.proname
  from pg_event_trigger e
  join pg_proc p on p.oid = e.evtfoid
  where p.prosrc ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'policy', pol.schemaname,
    pol.tablename || '.' || pol.policyname,
    left(coalesce(pol.qual, '') || ' ' ||
         coalesce(pol.with_check, ''), 300)
  from pg_policies pol
  where coalesce(pol.qual, '') || ' ' ||
        coalesce(pol.with_check, '') ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'view', v.schemaname, v.viewname,
    left(regexp_replace(v.definition, '\s+', ' ', 'g'), 300)
  from pg_views v
  where v.schemaname not in ('pg_catalog', 'information_schema')
    and v.definition ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'materialized view', m.schemaname, m.matviewname,
    left(regexp_replace(m.definition, '\s+', ' ', 'g'), 300)
  from pg_matviews m
  where m.schemaname not in ('pg_catalog', 'information_schema')
    and m.definition ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'rule', n.nspname, rel.relname || '.' || rw.rulename,
    left(regexp_replace(pg_get_ruledef(rw.oid), '\s+', ' ', 'g'), 300)
  from pg_rewrite rw
  join pg_class rel on rel.oid = rw.ev_class
  join pg_namespace n on n.oid = rel.relnamespace
  where n.nspname not in ('pg_catalog', 'information_schema')
    and rw.rulename <> '_RETURN'
    and pg_get_ruledef(rw.oid) ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'check constraint', n.nspname,
    rel.relname || '.' || con.conname,
    pg_get_constraintdef(con.oid)
  from pg_constraint con
  join pg_class rel on rel.oid = con.conrelid
  join pg_namespace n on n.oid = rel.relnamespace
  where n.nspname not in ('pg_catalog', 'information_schema')
    and con.contype = 'c'
    and pg_get_constraintdef(con.oid) ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'column default / generated', n.nspname,
    rel.relname || '.' || att.attname,
    pg_get_expr(ad.adbin, ad.adrelid)
  from pg_attrdef ad
  join pg_class rel on rel.oid = ad.adrelid
  join pg_namespace n on n.oid = rel.relnamespace
  join pg_attribute att
    on att.attrelid = rel.oid and att.attnum = ad.adnum
  where n.nspname not in ('pg_catalog', 'information_schema')
    and pg_get_expr(ad.adbin, ad.adrelid) ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'index expression', n.nspname, rel.relname,
    pg_get_indexdef(rel.oid)
  from pg_class rel
  join pg_namespace n on n.oid = rel.relnamespace
  where rel.relkind = 'i'
    and n.nspname not in ('pg_catalog', 'information_schema')
    and pg_get_indexdef(rel.oid) ~*
      '\m(shifts|shift_people|group_invites|group_members|workspace_id)\M'
  union all
  select 'stub table present', 'public', c.relname,
    'rows: ' ||
      coalesce((select reltuples::bigint::text
                from pg_class where oid = c.oid), '?')
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'v', 'm')
    and c.relname in
      ('shifts', 'shift_people', 'group_invites', 'group_members')
) s
order by kind, schema_name, object_name;
