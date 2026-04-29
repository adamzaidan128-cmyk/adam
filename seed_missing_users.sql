INSERT INTO public.users (id, name, role)
SELECT id, COALESCE(raw_user_meta_data->>'name', 'Pengguna Lama'), 'admin'::user_role
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.users);
