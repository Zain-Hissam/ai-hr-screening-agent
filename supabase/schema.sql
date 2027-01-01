-- Run this SQL in your Supabase SQL Editor to create the candidates table
CREATE TABLE IF NOT EXISTS public.candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  position TEXT NOT NULL,
  skills TEXT[] NOT NULL DEFAULT '{}',
  match_score INTEGER NOT NULL DEFAULT 0 CHECK (match_score >= 0 AND match_score <= 100),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'shortlisted', 'rejected')),
  cv_url TEXT NOT NULL,
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for faster ranking and filtering by position
CREATE INDEX IF NOT EXISTS idx_candidates_position ON public.candidates (position);
CREATE INDEX IF NOT EXISTS idx_candidates_match_score ON public.candidates (match_score DESC);

-- Grant permissions for Supabase API roles
GRANT ALL ON TABLE public.candidates TO service_role;
GRANT ALL ON TABLE public.candidates TO anon, authenticated;
