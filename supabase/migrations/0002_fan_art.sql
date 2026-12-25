create table fan_art(id uuid primary key default gen_random_uuid(), creator_name text not null check(char_length(creator_name) between 1 and 40),
 artwork_title text not null check(char_length(artwork_title) between 1 and 80), storage_path text not null unique,
 status text not null default 'pending' check(status in('pending','approved','rejected')), created_at timestamptz not null default now(), approved_at timestamptz);
create trigger stamp before update on fan_art for each row execute function stamp();
create trigger audit after update or delete on fan_art for each row execute function audit();
alter table fan_art enable row level security;
revoke all on fan_art from anon,authenticated;
grant select,delete on fan_art to authenticated; grant update(status) on fan_art to authenticated; grant all on fan_art to service_role;
create policy staff_all on fan_art for all to authenticated using(staff_role() is not null) with check(staff_role() is not null);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('fan-art','fan-art',false,4194304,array['image/jpeg','image/png','image/webp']);
create policy staff_read_art on storage.objects for select to authenticated using(bucket_id='fan-art' and public.staff_role() is not null);
create policy staff_delete_art on storage.objects for delete to authenticated using(bucket_id='fan-art' and public.staff_role() is not null);
