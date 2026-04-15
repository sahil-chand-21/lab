-- db password of supabse = Sahil@2004sc

-- ============================================
-- Smart Lab Management System - Database Schema
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. PROFILES TABLE
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  roll_no TEXT,
  branch TEXT,
  employee_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Everyone can read profiles (needed for admin to see students)
CREATE POLICY "Profiles are viewable by authenticated users"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- ============================================
-- 2. LABS TABLE
-- ============================================
CREATE TABLE labs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  total_systems INT NOT NULL DEFAULT 0,
  available_systems INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for labs
ALTER TABLE labs ENABLE ROW LEVEL SECURITY;

-- Everyone can view labs
CREATE POLICY "Labs are viewable by everyone"
  ON labs FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can modify labs
CREATE POLICY "Admins can insert labs"
  ON labs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update labs"
  ON labs FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- 3. LAB ITEMS TABLE
-- ============================================
CREATE TABLE lab_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lab_id UUID NOT NULL REFERENCES labs(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  total_quantity INT NOT NULL DEFAULT 0,
  available_quantity INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for lab_items
ALTER TABLE lab_items ENABLE ROW LEVEL SECURITY;

-- Everyone can view lab items
CREATE POLICY "Lab items are viewable by everyone"
  ON lab_items FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can modify lab items
CREATE POLICY "Admins can insert lab items"
  ON lab_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update lab items"
  ON lab_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can delete lab items"
  ON lab_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- 4. TICKETS TABLE
-- ============================================
CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('seat_request', 'help_request')),
  lab_id UUID NOT NULL REFERENCES labs(id),
  subject TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'resolved')),
  assigned_seat TEXT,
  admin_notes TEXT,
  resolved_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS for tickets
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

-- Students can view their own tickets
CREATE POLICY "Students can view own tickets"
  ON tickets FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Students can create tickets
CREATE POLICY "Students can create tickets"
  ON tickets FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

-- Admins can update tickets
CREATE POLICY "Admins can update tickets"
  ON tickets FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- 5. ITEM ASSIGNMENTS TABLE
-- ============================================
CREATE TABLE item_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES lab_items(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1,
  assigned_by UUID NOT NULL REFERENCES profiles(id),
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  returned_at TIMESTAMPTZ
);

-- RLS for item_assignments
ALTER TABLE item_assignments ENABLE ROW LEVEL SECURITY;

-- Students can view their own assignments, admins can view all
CREATE POLICY "View assignments"
  ON item_assignments FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid() OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Only admins can create assignments
CREATE POLICY "Admins can create assignments"
  ON item_assignments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Only admins can update assignments (for returns)
CREATE POLICY "Admins can update assignments"
  ON item_assignments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================
-- 6. SEED DATA - Default Labs
-- ============================================
INSERT INTO labs (name, total_systems, available_systems) VALUES
  ('IoT Lab', 30, 30),
  ('CSE Lab', 50, 50),
  ('IT Lab', 40, 40);

-- ============================================
-- 7. SEED DATA - Default Lab Items
-- ============================================
INSERT INTO lab_items (lab_id, item_name, total_quantity, available_quantity)
SELECT id, 'Printer', 2, 2 FROM labs WHERE name = 'CSE Lab'
UNION ALL
SELECT id, 'Printer', 1, 1 FROM labs WHERE name = 'IT Lab'
UNION ALL
SELECT id, 'Arduino Uno', 15, 15 FROM labs WHERE name = 'IoT Lab'
UNION ALL
SELECT id, 'Raspberry Pi 4', 10, 10 FROM labs WHERE name = 'IoT Lab'
UNION ALL
SELECT id, 'ESP32 Module', 20, 20 FROM labs WHERE name = 'IoT Lab'
UNION ALL
SELECT id, 'Breadboard', 25, 25 FROM labs WHERE name = 'IoT Lab'
UNION ALL
SELECT id, 'Projector', 1, 1 FROM labs WHERE name = 'CSE Lab'
UNION ALL
SELECT id, 'Projector', 1, 1 FROM labs WHERE name = 'IT Lab';

-- ============================================
-- 8. FUNCTION: Auto-update updated_at on tickets
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tickets_updated_at
  BEFORE UPDATE ON tickets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- ADMIN SETUP INSTRUCTIONS
-- ============================================
-- To create an admin user:
-- 1. First, sign up via the app or Supabase Auth dashboard
-- 2. Then run this query (replace values):
--
-- INSERT INTO profiles (id, role, full_name, email, employee_id)
-- VALUES (
--   'USER_UUID_FROM_AUTH',
--   'admin',
--   'Dr. Admin Name',
--   'admin@college.edu',
--   'EMP001'
-- );
--
-- Or update an existing profile to admin:
-- UPDATE profiles SET role = 'admin', employee_id = 'EMP001' WHERE email = 'admin@college.edu';
