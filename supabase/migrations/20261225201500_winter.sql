create table private.winter_mail(
 author uuid references public.profiles(id), kind text check(kind in ('letter','capsule')),
 body text not null check(length(btrim(body)) between 1 and 1500),
 primary key(author,kind)
);
create table private.winter_jokes(memory uuid primary key references public.memories(id) on delete cascade, joke text not null);
create table private.winter_items(item text primary key check(item in ('tree','lights','gifts')), visible boolean not null);
insert into private.winter_items values ('tree',true),('lights',true),('gifts',true);
alter table private.winter_mail enable row level security;
alter table private.winter_jokes enable row level security;
alter table private.winter_items enable row level security;
revoke all on private.winter_mail,private.winter_jokes,private.winter_items from public,anon,authenticated;

create function public.winter_2026(action text default '', message text default '', enabled boolean default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid := auth.uid();
 letters boolean := now() >= timestamptz '2027-01-01 00:00+03';
 capsules boolean := now() >= timestamptz '2027-12-31 00:00+03';
begin
 if not exists(select from public.profiles where id=uid and slot in(1,2)) then raise exception 'Forbidden'; end if;
 if action in ('letter','capsule') then
   if (action='letter' and letters) or (action='capsule' and capsules) then raise exception 'Closed'; end if;
   insert into private.winter_mail values(uid,action,btrim(message)) on conflict do nothing;
 elsif action<>'' then
   update private.winter_items set visible=enabled where item=action;
 end if;
 return jsonb_build_object(
   'letter',letters,'capsule',capsules,
   'mail',coalesce((select jsonb_agg(jsonb_build_object('kind',kind,'mine',author=uid,
     'body',case when (kind='letter' and letters and author<>uid) or (kind='capsule' and capsules) then body end))
     from private.winter_mail),'[]'::jsonb),
   'items',(select jsonb_object_agg(item,visible) from private.winter_items),
   'jokes',(select jsonb_object_agg(memory,joke) from private.winter_jokes)
 );
end $$;
revoke all on function public.winter_2026(text,text,boolean) from public,anon;
grant execute on function public.winter_2026(text,text,boolean) to authenticated;
