create table profiles(id uuid primary key references auth.users on delete cascade, display_name text, role text not null check(role in('admin','moderator')), created_at timestamptz default now());
create table submissions(id uuid primary key default gen_random_uuid(), kind text not null check(kind in('wish','question','memory')),
 display_name text not null check(char_length(display_name) between 1 and 40), body text not null check(char_length(body) between 2 and 500),
 status text not null default 'pending' check(status in('pending','approved','rejected')), is_featured boolean not null default false,
 created_at timestamptz not null default now(), approved_at timestamptz);
create index on submissions(kind,status,created_at desc);
create table event_config(id boolean primary key default true check(id), event_title text not null, event_description text not null,
 event_date date not null, event_time time, livestream_url text not null check(livestream_url ~ '^https://'),
 event_status text not null default 'upcoming' check(event_status in('upcoming','live','ended')), updated_at timestamptz default now());
insert into event_config(event_title,event_description,event_date,livestream_url) values('A Night Between Two Years','One birthday. One community. Countless memories.','2026-12-31','https://www.tiktok.com/@sionseoryuu/live');
create table admin_logs(id uuid primary key default gen_random_uuid(), actor_id uuid, action text not null, target_type text, target_id text, created_at timestamptz default now());
create table rate_limits(key text primary key, hits int not null, reset_at timestamptz not null);

create function staff_role() returns text language sql stable security definer set search_path=public as $$select role from profiles where id=auth.uid()$$;
create function hit_limit(k text) returns boolean language sql security definer set search_path=public as $$
 insert into rate_limits values(k,1,now()+interval '10 minutes')
 on conflict(key) do update set hits=case when rate_limits.reset_at<now() then 1 else rate_limits.hits+1 end,
 reset_at=case when rate_limits.reset_at<now() then excluded.reset_at else rate_limits.reset_at end
 returning hits<=5$$;
revoke execute on function hit_limit(text) from public,anon,authenticated; grant execute on function hit_limit(text) to service_role;

create function stamp() returns trigger language plpgsql as $$begin
 if new.status='approved' and old.status<>'approved' then new.approved_at=now(); end if; return new; end$$;
create trigger stamp before update on submissions for each row execute function stamp();
create function audit() returns trigger language plpgsql security definer set search_path=public as $$begin
 insert into admin_logs(actor_id,action,target_type,target_id) values(auth.uid(),
 case when tg_op='DELETE' then 'delete' else 'update:'||coalesce(to_jsonb(new)->>'status',to_jsonb(new)->>'event_status') end,
 tg_table_name,to_jsonb(old)->>'id'); return null; end$$;
create trigger audit after update or delete on submissions for each row execute function audit();
create trigger audit after update on event_config for each row execute function audit();

alter table profiles enable row level security; alter table submissions enable row level security;
alter table event_config enable row level security; alter table admin_logs enable row level security; alter table rate_limits enable row level security;
revoke all on profiles,submissions,event_config,admin_logs,rate_limits from anon,authenticated;
grant select on submissions,event_config to anon,authenticated;
grant update(status,is_featured),delete on submissions to authenticated;
grant update on event_config to authenticated; grant select on admin_logs,profiles to authenticated;
grant all on submissions,event_config,profiles to service_role;
create policy read_approved on submissions for select using(status='approved');
create policy staff_read on submissions for select to authenticated using(staff_role() is not null);
create policy staff_update on submissions for update to authenticated using(staff_role() is not null) with check(staff_role() is not null);
create policy staff_delete on submissions for delete to authenticated using(staff_role() is not null);
create policy read_config on event_config for select using(true);
create policy admin_config on event_config for update to authenticated using(staff_role()='admin') with check(staff_role()='admin');
create policy staff_logs on admin_logs for select to authenticated using(staff_role() is not null);
create policy own_profile on profiles for select to authenticated using(id=auth.uid());
