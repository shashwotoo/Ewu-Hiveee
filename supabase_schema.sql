-- EWU Hive Supabase Schema

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  student_id TEXT UNIQUE,
  name TEXT,
  dept TEXT,
  semester TEXT,
  fame_score INT DEFAULT 0,
  rating FLOAT DEFAULT 0,
  avatar_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS student_id TEXT UNIQUE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS dept TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS semester TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS fame_score INT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS rating FLOAT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Notes table
CREATE TABLE IF NOT EXISTS notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  course_code TEXT NOT NULL,
  uploader_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  downloads INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE notes ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS course_code TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS uploader_id UUID REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS file_url TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS downloads INT DEFAULT 0;

-- Faculty Reviews table
CREATE TABLE IF NOT EXISTS faculty_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  faculty_name TEXT NOT NULL,
  dept TEXT NOT NULL,
  rating_teaching INT CHECK (rating_teaching BETWEEN 1 AND 5),
  rating_marking INT CHECK (rating_marking BETWEEN 1 AND 5),
  rating_helpfulness INT CHECK (rating_helpfulness BETWEEN 1 AND 5),
  comment TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(faculty_name, user_id)
);
ALTER TABLE faculty_reviews ADD COLUMN IF NOT EXISTS faculty_name TEXT;
ALTER TABLE faculty_reviews ADD COLUMN IF NOT EXISTS dept TEXT;
ALTER TABLE faculty_reviews ADD COLUMN IF NOT EXISTS rating_teaching INT CHECK (rating_teaching BETWEEN 1 AND 5);
ALTER TABLE faculty_reviews ADD COLUMN IF NOT EXISTS rating_marking INT CHECK (rating_marking BETWEEN 1 AND 5);
ALTER TABLE faculty_reviews ADD COLUMN IF NOT EXISTS rating_helpfulness INT CHECK (rating_helpfulness BETWEEN 1 AND 5);
ALTER TABLE faculty_reviews ADD COLUMN IF NOT EXISTS comment TEXT;
ALTER TABLE faculty_reviews ADD COLUMN IF NOT EXISTS is_anonymous BOOLEAN DEFAULT FALSE;
ALTER TABLE faculty_reviews ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES profiles(id) ON DELETE CASCADE;

-- Marketplace table
CREATE TABLE IF NOT EXISTS marketplace (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  price DECIMAL NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'available',
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE marketplace ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE marketplace ADD COLUMN IF NOT EXISTS price DECIMAL;
ALTER TABLE marketplace ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE marketplace ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE marketplace ADD COLUMN IF NOT EXISTS seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE marketplace ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'available';
ALTER TABLE marketplace ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'Other',
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  price DECIMAL NOT NULL,
  status TEXT DEFAULT 'pending',
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS price DECIMAL;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS file_url TEXT;

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT,
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE messages ADD COLUMN IF NOT EXISTS sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS file_url TEXT;

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid "already exists" errors
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;

DROP POLICY IF EXISTS "Notes are viewable by everyone" ON notes;
DROP POLICY IF EXISTS "Authenticated users can upload notes" ON notes;
DROP POLICY IF EXISTS "Notes can be uploaded by authenticated users" ON notes;
DROP POLICY IF EXISTS "Users can delete their own notes" ON notes;

DROP POLICY IF EXISTS "Reviews are viewable by everyone" ON faculty_reviews;
DROP POLICY IF EXISTS "Users can add reviews" ON faculty_reviews;

DROP POLICY IF EXISTS "Marketplace items are viewable by everyone" ON marketplace;
DROP POLICY IF EXISTS "Sellers can manage their items" ON marketplace;

DROP POLICY IF EXISTS "Users can see their own tasks" ON tasks;
DROP POLICY IF EXISTS "Buyers can create tasks" ON tasks;
DROP POLICY IF EXISTS "Parties can update tasks" ON tasks;

DROP POLICY IF EXISTS "Users can see their own messages" ON messages;
DROP POLICY IF EXISTS "Users can send messages" ON messages;

-- Create Policies
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Notes are viewable by everyone" ON notes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can upload notes" ON notes FOR INSERT WITH CHECK (auth.uid() = uploader_id);

CREATE POLICY "Reviews are viewable by everyone" ON faculty_reviews FOR SELECT USING (true);
CREATE POLICY "Users can add reviews" ON faculty_reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Marketplace items are viewable by everyone" ON marketplace FOR SELECT USING (true);
CREATE POLICY "Sellers can manage their items" ON marketplace FOR ALL USING (auth.uid() = seller_id);

CREATE POLICY "Users can see their own tasks" ON tasks FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Buyers can create tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Parties can update tasks" ON tasks FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can see their own messages" ON messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Atomic increment functions
CREATE OR REPLACE FUNCTION increment_note_download(note_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE notes
  SET downloads = downloads + 1
  WHERE id = note_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION increment_fame_score(profile_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET fame_score = fame_score + 1
  WHERE id = profile_id;
END;
$$ LANGUAGE plpgsql;
