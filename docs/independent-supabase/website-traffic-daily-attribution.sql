-- Applied to production via migration website_traffic_daily_attribution on 2026-12-12.
-- Existing one-per-browser/day counts and historical records are preserved.
set local lock_timeout='3s';
alter table public.website_visit_events add column if not exists landing_group text not null default 'Unclassified';
alter table public.website_visit_events add column if not exists source_group text not null default 'Unclassified';
alter table public.website_visit_events add constraint website_visit_landing_group_check check (landing_group in ('Unclassified','Home','Programs','Digital Skills','Website Development','Arts','Languages','Photography','Videography','Sports (Volleyball & Basketball)','Martial Arts (KungFu & Karate)','Business / Financial Literacy','Coaching & Refereeing','Articles','Training modules','Resources','Enrollment','Legal'));
alter table public.website_visit_events add constraint website_visit_source_group_check check(source_group in ('Unclassified','Direct / unknown','Google','Other search','WhatsApp','Facebook','Instagram','LinkedIn','YouTube','TikTok','Other referral'));
grant insert(landing_group,source_group) on public.website_visit_events to anon,authenticated;
create table public.website_traffic_daily(
 visit_day date not null, landing_group text not null,source_group text not null,visits bigint not null check(visits>=0),
 primary key(visit_day,landing_group,source_group));
alter table public.website_traffic_daily enable row level security;
revoke all on public.website_traffic_daily from public,anon,authenticated;
grant select on public.website_traffic_daily to authenticated;
create policy website_traffic_admin_read on public.website_traffic_daily for select to authenticated using ((select braf_private.is_admin()));
insert into public.website_traffic_daily(visit_day,landing_group,source_group,visits)
select visit_day,landing_group,source_group,count(*) from public.website_visit_events group by 1,2,3;
create or replace function braf_private.count_website_visit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.website_visit_totals set
 total_visits=total_visits+1,
 daily_visits=case when new.visit_day>latest_day then 1 when new.visit_day=latest_day then daily_visits+1 else daily_visits end,
 latest_day=greatest(latest_day,new.visit_day) where id=1;
 insert into public.website_traffic_daily(visit_day,landing_group,source_group,visits) values(new.visit_day,new.landing_group,new.source_group,1)
 on conflict(visit_day,landing_group,source_group) do update set visits=public.website_traffic_daily.visits+1;
 return new;
end; $$;
