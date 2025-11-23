-- Supabase SQL Schema for Diabetes Companion
-- Run this in the Supabase SQL Editor
-- Complete schema for setting up from scratch

-- =============================================
-- TABLE 1: Reports
-- =============================================

CREATE TABLE IF NOT EXISTS reports (
  id bigint generated always as identity primary key,
  disease text,
  age integer,
  report_text text,
  report_date date,
  created_at timestamptz default now()
);

-- =============================================
-- TABLE 2: AI Summaries
-- =============================================

CREATE TABLE IF NOT EXISTS ai_summaries (
  id bigint generated always as identity primary key,
  report_id bigint references reports(id) on delete cascade,
  summary text,
  advice text,
  created_at timestamptz default now()
);

-- =============================================
-- TABLE 3: HbA1c Readings
-- =============================================

CREATE TABLE IF NOT EXISTS hba1c_readings (
  id bigint generated always as identity primary key,
  report_id bigint references reports(id) on delete set null,
  summary_id bigint references ai_summaries(id) on delete set null,
  disease text,
  reading_date date not null,
  value numeric(4,1),
  created_at timestamptz default now()
);

-- Index for better query performance
CREATE INDEX IF NOT EXISTS hba1c_readings_disease_date_idx ON hba1c_readings (disease, reading_date);

-- =============================================
-- TABLE 4: Daily Updates (optional)
-- =============================================

CREATE TABLE IF NOT EXISTS daily_updates (
  id bigint generated always as identity primary key,
  disease text,
  title text,
  summary text,
  created_at timestamptz default now()
);

-- =============================================
-- TABLE 5: Chat Messages
-- =============================================

CREATE TABLE IF NOT EXISTS chat_messages (
  id bigint generated always as identity primary key,
  report_id bigint references reports(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  message text not null,
  created_at timestamptz default now()
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_chat_messages_report_id ON chat_messages(report_id);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Enable RLS on all tables
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE hba1c_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Allow all operations (adjust for production with proper auth)
CREATE POLICY "Allow all" ON reports FOR ALL USING (true);
CREATE POLICY "Allow all" ON ai_summaries FOR ALL USING (true);
CREATE POLICY "Allow all" ON hba1c_readings FOR ALL USING (true);
CREATE POLICY "Allow all" ON daily_updates FOR ALL USING (true);
CREATE POLICY "Allow all" ON chat_messages FOR ALL USING (true);
