-- ==========================================================
-- SCRIPT STRUKTUR DATABASE (FULL SCHEMA)
-- ==========================================================

-- 1. Bersihkan Data Lama
DROP TABLE IF EXISTS public.results, public.answers, public.exam_questions, public.exams, public.questions, public.users CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- 2. Buat Tipe Role
CREATE TYPE user_role AS ENUM ('admin', 'guru', 'siswa');

-- 3. Tabel Profil User (Tertaut ke Email Auth)
CREATE TABLE public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    role user_role NOT NULL, -- Perhatikan: Tidak ada default agar trigger yang menentukan
    nis TEXT,
    class TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Tabel Bank Soal
CREATE TABLE public.questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    question TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer CHAR(1) NOT NULL,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL
);

-- 5. Tabel Ujian
CREATE TABLE public.exams (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    duration INTEGER NOT NULL, -- dalam menit
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Tabel Relasi Ujian & Soal
CREATE TABLE public.exam_questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    exam_id UUID REFERENCES public.exams(id) ON DELETE CASCADE,
    question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE
);

-- 7. Tabel Hasil Akhir
CREATE TABLE public.results (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    exam_id UUID REFERENCES public.exams(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, exam_id)
);

-- 7.5. Tabel Jawaban Detail
CREATE TABLE public.answers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    exam_id UUID REFERENCES public.exams(id) ON DELETE CASCADE,
    question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE,
    answer CHAR(1) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, exam_id, question_id)
);

-- 8. TRIGGER OTOMATIS: First User = Admin
-- Script ini tetap ada agar Anda tidak perlu repot insert manual ke profil
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  is_first_user boolean;
  default_role user_role;
BEGIN
  -- Cek apakah ini user pertama (lebih efisien dari COUNT(*))
  SELECT NOT EXISTS (SELECT 1 FROM public.users) INTO is_first_user;
  
  IF is_first_user THEN
    default_role := 'admin'::user_role;
  ELSE
    default_role := 'siswa'::user_role;
  END IF;

  INSERT INTO public.users (id, name, role)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data->>'name', 'Pengguna Baru'),
    default_role
  );
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Mencegah Auth error jika terjadi kendala pada trigger
  RAISE LOG 'Error on user trigger: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 9. Fungsi Keamanan untuk RLS (Mencegah Infinite Recursion)
CREATE OR REPLACE FUNCTION public.check_user_role(required_role user_role)
RETURNS BOOLEAN AS $$
DECLARE
  current_role user_role;
BEGIN
  SELECT role INTO current_role FROM public.users WHERE id = auth.uid();
  RETURN current_role = required_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin_or_guru()
RETURNS BOOLEAN AS $$
DECLARE
  current_role user_role;
BEGIN
  SELECT role INTO current_role FROM public.users WHERE id = auth.uid();
  RETURN current_role IN ('admin'::user_role, 'guru'::user_role);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 10. Keamanan RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Admins can update all users" ON public.users;
DROP POLICY IF EXISTS "Admins can delete all users" ON public.users;
DROP POLICY IF EXISTS "Admins manage everything" ON public.users;

CREATE POLICY "Enable read access for all" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can update all users" ON public.users FOR UPDATE USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'::user_role
);
CREATE POLICY "Admins can delete all users" ON public.users FOR DELETE USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) = 'admin'::user_role
);

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can see questions" ON public.questions;
DROP POLICY IF EXISTS "Staff can manage questions" ON public.questions;

CREATE POLICY "Authenticated users can see questions" ON public.questions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Staff can manage questions" ON public.questions FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin'::user_role, 'guru'::user_role)
) WITH CHECK (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin'::user_role, 'guru'::user_role)
);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Viewable by students" ON public.exams;
DROP POLICY IF EXISTS "Staff manage exams" ON public.exams;

CREATE POLICY "Viewable by students" ON public.exams FOR SELECT USING (true);
CREATE POLICY "Staff manage exams" ON public.exams FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin'::user_role, 'guru'::user_role)
) WITH CHECK (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin'::user_role, 'guru'::user_role)
);

ALTER TABLE public.exam_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Viewable by all" ON public.exam_questions;
DROP POLICY IF EXISTS "Staff manage exam_questions" ON public.exam_questions;

CREATE POLICY "Viewable by all" ON public.exam_questions FOR SELECT USING (true);
CREATE POLICY "Staff manage exam_questions" ON public.exam_questions FOR ALL USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin'::user_role, 'guru'::user_role)
) WITH CHECK (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin'::user_role, 'guru'::user_role)
);

ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "View self score" ON public.results;
DROP POLICY IF EXISTS "Staff view all score" ON public.results;
DROP POLICY IF EXISTS "Siswa post results" ON public.results;

CREATE POLICY "View self score" ON public.results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Staff view all score" ON public.results FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin'::user_role, 'guru'::user_role)
);
CREATE POLICY "Siswa post results" ON public.results FOR INSERT WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "View self answers" ON public.answers;
DROP POLICY IF EXISTS "Staff view all answers" ON public.answers;
DROP POLICY IF EXISTS "Siswa post answers" ON public.answers;

CREATE POLICY "View self answers" ON public.answers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Staff view all answers" ON public.answers FOR SELECT USING (
  (SELECT role FROM public.users WHERE id = auth.uid()) IN ('admin'::user_role, 'guru'::user_role)
);
CREATE POLICY "Siswa post answers" ON public.answers FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ==========================================================
-- 11. SINKRONISASI PENGGUNA LAMA (JIKA ADA)
-- Menghindari masalah di mana akun di auth.users sudah ada,
-- tapi tidak ada di public.users akibat reset tabel.
-- ==========================================================
INSERT INTO public.users (id, name, role)
SELECT id, COALESCE(raw_user_meta_data->>'name', 'Pengguna Lama'), 'admin'::user_role
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.users);

-- ==========================================================
-- 12. RELOAD SCHEMA CACHE
-- Memaksa Supabase (PostgREST) untuk mendeteksi tabel baru 
-- (seperti public.answers) agar tidak muncul error PGRST205
-- ==========================================================
NOTIFY pgrst, 'reload schema';
