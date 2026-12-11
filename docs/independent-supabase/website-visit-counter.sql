create table public.website_visit_events (
 visit_day date not null default ((now() at time zone 'Africa/Kigali')::date),
 visit_token uuid not null,
 primary key (visit_day,visit_token)
);
alter table public.website_visit_events enable row level security;
revoke all on public.website_visit_events from public,anon,authenticated;
grant insert (visit_token) on public.website_visit_events to anon,authenticated;
create policy website_visit_insert_today on public.website_visit_events for insert to anon,authenticated
 with check (visit_day=(now() at time zone 'Africa/Kigali')::date);
create table public.website_visit_totals (
 id integer primary key check (id=1),
 total_visits bigint not null default 0 check(total_visits>=0),
 latest_day date not null default ((now() at time zone 'Africa/Kigali')::date),
 daily_visits bigint not null default 0 check(daily_visits>=0)
);
insert into public.website_visit_totals(id) values(1);
alter table public.website_visit_totals enable row level security;
revoke all on public.website_visit_totals from public,anon,authenticated;
grant select on public.website_visit_totals to anon,authenticated;
create policy website_visit_totals_public_read on public.website_visit_totals for select to anon,authenticated using (id=1);
create function braf_private.count_website_visit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.website_visit_totals set
 total_visits=total_visits+1,
 daily_visits=case when new.visit_day>latest_day then 1 when new.visit_day=latest_day then daily_visits+1 else daily_visits end,
 latest_day=greatest(latest_day,new.visit_day)
 where id=1;
 return new;
end;
$$;
revoke all on function braf_private.count_website_visit() from public,anon,authenticated;
create trigger count_website_visit after insert on public.website_visit_events for each row execute function braf_private.count_website_visit();
comment on table public.website_visit_events is 'Daily rotating random browser token for approximate visit counts; no account identifier, page history, or IP field. Public roles may insert only the token, and cannot read or edit event rows.';
comment on table public.website_visit_totals is 'Public approximate daily browser visits and accumulated daily browser visits, starting at installation. No historical estimates.';
