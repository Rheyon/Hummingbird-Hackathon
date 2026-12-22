-- JEEVAN Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor to create the incidents table

-- Enable UUID extension for generated IDs (optional, we use custom IDs)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create the incidents table
CREATE TABLE IF NOT EXISTS incidents (
  -- Primary identifier (custom format: inc-{timestamp}-{random})
  id TEXT PRIMARY KEY,

  -- Core incident data
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  hazard_category TEXT NOT NULL CHECK (hazard_category IN (
    'EARTHQUAKE', 'FLOOD', 'LANDSLIDE', 'FIRE', 'STORM', 'LIGHTNING',
    'THUNDERBOLT', 'HAILSTORM', 'COLD_WAVE', 'HEAT_WAVE', 'DROUGHT',
    'EPIDEMIC', 'ANIMAL_ATTACK', 'BOAT_CAPSIZE', 'ROAD_ACCIDENT',
    'STRUCTURAL_COLLAPSE', 'CHEMICAL_SPILL', 'RADIATION', 'AVALANCHE',
    'GLACIAL_LAKE_OUTBURST', 'OTHER'
  )),
  severity INTEGER NOT NULL CHECK (severity >= 1 AND severity <= 5),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN (
    'PENDING', 'AI_PROCESSING', 'AI_COMPLETE', 'UNDER_VERIFICATION',
    'VERIFIED', 'REJECTED', 'ARCHIVED'
  )),
  urgency TEXT NOT NULL CHECK (urgency IN ('CRITICAL', 'HIGH', 'MODERATE', 'LOW')),

  -- Location data
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  location_name TEXT NOT NULL,
  province TEXT NOT NULL,
  district TEXT NOT NULL,
  local_level TEXT NOT NULL,
  ward_number INTEGER,

  -- Reporter info
  reporter_name TEXT NOT NULL,
  reporter_phone TEXT,
  reporter_email TEXT,
  image_url TEXT,

  -- Timestamps
  occurred_at TIMESTAMPTZ NOT NULL,
  reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_at TIMESTAMPTZ,

  -- Verification
  verification_status TEXT CHECK (verification_status IN ('PENDING', 'APPROVED', 'REJECTED', 'NEEDS_MORE_INFO')),
  verification_notes TEXT,

  -- AI Analysis (stored as JSONB for flexibility)
  ai_analysis JSONB,
  ai_processed_at TIMESTAMPTZ
);

-- Create indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_incidents_reported_at ON incidents(reported_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_hazard_category ON incidents(hazard_category);
CREATE INDEX IF NOT EXISTS idx_incidents_urgency ON incidents(urgency);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_incidents_province ON incidents(province);
CREATE INDEX IF NOT EXISTS idx_incidents_district ON incidents(district);
CREATE INDEX IF NOT EXISTS idx_incidents_verified_at ON incidents(verified_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_location ON incidents(latitude, longitude);

-- Composite indexes for common filter combinations
CREATE INDEX IF NOT EXISTS idx_incidents_status_urgency ON incidents(status, urgency);
CREATE INDEX IF NOT EXISTS idx_incidents_province_hazard ON incidents(province, hazard_category);

-- GIN index for JSONB ai_analysis queries
CREATE INDEX IF NOT EXISTS idx_incidents_ai_analysis ON incidents USING GIN (ai_analysis);

-- Enable Row Level Security (RLS)
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

-- Policy: Public read access ONLY for verified incidents
-- Anonymous users can only see incidents with status = 'VERIFIED'
CREATE POLICY "Public read verified incidents" ON incidents
  FOR SELECT
  USING (status = 'VERIFIED');

-- Policy: Service role has full access (for admin operations via API routes)
-- This bypasses RLS for server-side operations using SUPABASE_SERVICE_ROLE_KEY
CREATE POLICY "Service role full access" ON incidents
  FOR ALL
  USING (auth.role() = 'service_role');

-- Note: No public INSERT/UPDATE/DELETE policies - all write operations
-- must go through authenticated API routes using the service role client.
-- Public users CANNOT create, update, verify, or delete incidents directly.

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_incidents_updated_at ON incidents;
CREATE TRIGGER update_incidents_updated_at
  BEFORE UPDATE ON incidents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE incidents IS 'JEEVAN disaster incidents with AI analysis and verification workflow';
COMMENT ON COLUMN incidents.id IS 'Custom ID format: inc-{timestamp}-{random}';
COMMENT ON COLUMN incidents.ai_analysis IS 'Full AI analysis including classification, extraction, summary, and triage as JSONB';
COMMENT ON COLUMN incidents.hazard_category IS 'BIPAD 20 hazard categories';
COMMENT ON COLUMN incidents.status IS 'Verification workflow: PENDING -> AI_PROCESSING -> AI_COMPLETE -> UNDER_VERIFICATION -> VERIFIED/REJECTED';
COMMENT ON COLUMN incidents.urgency IS 'CRITICAL, HIGH, MODERATE, LOW';