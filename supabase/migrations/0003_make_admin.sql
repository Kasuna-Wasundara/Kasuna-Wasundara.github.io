-- Run AFTER creating the admin user in Authentication > Users
-- (email: blitzz@studio.example.com, auto-confirm on, password set there).
insert into public.admins (user_id)
select id from auth.users where email = 'blitzz@studio.example.com'
on conflict do nothing;
