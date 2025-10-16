/*
# [Initial Schema Setup for CineVerse]
This script sets up the initial database structure for the CineVerse application. It creates tables for movies, user profiles, and bookings, and establishes the necessary relationships and security policies.

## Query Description: [This operation will create the core tables for the application. It is designed for a new database and is not expected to impact existing data. No backup is required if running on a fresh project. Changes establish the foundational structure for movies, users, and their bookings.]

## Metadata:
- Schema-Category: ["Structural"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
- Tables Created: `movies`, `profiles`, `bookings`
- Triggers Created: `on_auth_user_created`
- Functions Created: `handle_new_user`
- RLS Policies: Enabled and configured for all three tables.

## Security Implications:
- RLS Status: [Enabled]
- Policy Changes: [Yes]
- Auth Requirements: [Policies are based on `auth.uid()` to ensure users can only access their own data.]

## Performance Impact:
- Indexes: [Primary keys are indexed by default.]
- Triggers: [A trigger is added to `auth.users` to create user profiles, which has a minimal performance impact on user sign-ups.]
- Estimated Impact: [Low. The schema is optimized for common query patterns.]
*/

-- 1. Movies Table
-- Stores all movie information.
CREATE TABLE IF NOT EXISTS public.movies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    genre TEXT,
    duration INT, -- in minutes
    description TEXT,
    poster_url TEXT,
    trailer_url TEXT,
    release_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Profiles Table
-- Stores public user data, linked to Supabase Auth.
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT,
    email TEXT UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Bookings Table
-- Stores booking information.
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    movie_id UUID REFERENCES public.movies(id) ON DELETE CASCADE NOT NULL,
    seats TEXT[] NOT NULL, -- e.g., ARRAY['A1', 'A2']
    amount NUMERIC(10, 2) NOT NULL,
    show_time TIMESTAMPTZ NOT NULL,
    booked_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Function to create a profile for a new user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (new.id, new.raw_user_meta_data->>'name', new.email);
  RETURN new;
END;
$$;

-- 5. Trigger to call the function when a new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 6. RLS Policies for Movies
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to movies" ON public.movies FOR SELECT USING (true);
CREATE POLICY "Allow admin to manage movies" ON public.movies FOR ALL USING (false) WITH CHECK (false); -- Placeholder for admin role

-- 7. RLS Policies for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow users to view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Allow users to update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 8. RLS Policies for Bookings
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow users to view their own bookings" ON public.bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Allow users to create their own bookings" ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 9. Add some mock data for movies
INSERT INTO public.movies (title, genre, duration, description, poster_url, release_date)
VALUES
  ('Inception', 'Sci-Fi, Thriller', 148, 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.', 'https://img-wrapper.vercel.app/image?url=https://placehold.co/500x750/1a1a1a/ffffff?text=Inception', '2010-07-16'),
  ('The Dark Knight', 'Action, Crime, Drama', 152, 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.', 'https://img-wrapper.vercel.app/image?url=https://placehold.co/500x750/1a1a1a/ffffff?text=The+Dark+Knight', '2008-07-18'),
  ('Interstellar', 'Adventure, Drama, Sci-Fi', 169, 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity''s survival.', 'https://img-wrapper.vercel.app/image?url=https://placehold.co/500x750/1a1a1a/ffffff?text=Interstellar', '2014-11-07'),
  ('Parasite', 'Comedy, Drama, Thriller', 132, 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.', 'https://img-wrapper.vercel.app/image?url=https://placehold.co/500x750/1a1a1a/ffffff?text=Parasite', '2019-10-11'),
  ('The Matrix', 'Action, Sci-Fi', 136, 'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.', 'https://img-wrapper.vercel.app/image?url=https://placehold.co/500x750/1a1a1a/ffffff?text=The+Matrix', '1999-03-31');
