-- 001_initial_schema.sql
-- Campus Resource Booking Platform — initial schema
-- Run against a fresh PostgreSQL database.

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Application settings (platform configuration)
CREATE TABLE app_settings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key             TEXT UNIQUE NOT NULL,
    value           JSONB NOT NULL DEFAULT '{}'::jsonb,
    description     TEXT,
    updated_by      UUID,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Users (students, administrators, superadministrators)
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           TEXT UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    full_name       TEXT NOT NULL,
    student_id      TEXT UNIQUE,              -- nullable for admin/superadmin
    role            TEXT NOT NULL CHECK (role IN ('student','admin','superadmin')) DEFAULT 'student',
    department      TEXT,
    academic_year   INTEGER,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    booking_suspended BOOLEAN NOT NULL DEFAULT false,
    suspension_reason TEXT,
    suspended_until  TIMESTAMPTZ,
    email_verified  BOOLEAN NOT NULL DEFAULT false,
    avatar_url      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Resource categories (extensible by admins)
CREATE TABLE resource_categories (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    slug            TEXT UNIQUE NOT NULL,
    description     TEXT,
    icon            TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Resources (classrooms, courts, laboratories, equipment)
CREATE TABLE resources (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id     UUID REFERENCES resource_categories(id) ON DELETE SET NULL,
    name            TEXT NOT NULL,
    code            TEXT UNIQUE NOT NULL,       -- e.g. CR-101, COURT-A, LAB-3, EQ-MICROSCOPE-01
    type            TEXT NOT NULL CHECK (type IN ('classroom','court','laboratory','equipment')),
    building        TEXT NOT NULL,
    room            TEXT,
    capacity        INTEGER,
    description     TEXT,
    facilities      TEXT[] DEFAULT '{}',
    operating_hours JSONB NOT NULL DEFAULT '{}'::jsonb,  -- { "mon": {"open":"08:00","close":"18:00"}, ... }
    slot_interval   INTEGER NOT NULL DEFAULT 30,          -- minutes
    max_booking_duration INTEGER NOT NULL DEFAULT 180,    -- minutes
    min_booking_duration INTEGER NOT NULL DEFAULT 30,     -- minutes
    advance_booking_days INTEGER NOT NULL DEFAULT 14,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    is_maintenance  BOOLEAN NOT NULL DEFAULT false,
    maintenance_note TEXT,
    owner_visibility JSONB NOT NULL DEFAULT '{"show_name":true,"show_department":false,"show_student_id":false}'::jsonb,
    images          TEXT[] DEFAULT '{}',
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Resource availability blocks (maintenance, holidays, closures)
CREATE TABLE resource_blocks (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_id     UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    start_at        TIMESTAMPTZ NOT NULL,
    end_at          TIMESTAMPTZ NOT NULL,
    is_recurring    BOOLEAN NOT NULL DEFAULT false,
    recurrence_rule TEXT,           -- e.g. "FREQ=WEEKLY;BYDAY=MO"
    reason          TEXT,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bookings
CREATE TABLE bookings (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_id     UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_at        TIMESTAMPTZ NOT NULL,
    end_at          TIMESTAMPTZ NOT NULL,
    status          TEXT NOT NULL CHECK (status IN ('pending','confirmed','active','completed','expired','cancelled')) DEFAULT 'pending',
    booking_code    TEXT UNIQUE NOT NULL,
    duration_min    INTEGER NOT NULL,
    hold_expires_at TIMESTAMPTZ,             -- temporary hold expiry
    cancelled_at    TIMESTAMPTZ,
    cancellation_reason TEXT,
    cancelled_by    UUID REFERENCES users(id),
    checked_out_at  TIMESTAMPTZ,             -- equipment checkout
    returned_at       TIMESTAMPTZ,           -- equipment return
    return_condition TEXT,                   -- equipment return condition
    metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT booking_valid_range CHECK (end_at > start_at),
    CONSTRAINT booking_duration_matches CHECK (duration_min = EXTRACT(EPOCH FROM (end_at - start_at)) / 60)
);

-- Double-booking prevention: EXCLUDE constraint on overlapping confirmed/active bookings per resource
-- We use a partial unique index via EXCLUDE with a range type.
CREATE TYPE tstzrange_compound AS RANGE (subtype = timestamptz);

-- Actually PostgreSQL has built-in tstzrange. Use EXCLUDE constraint.
ALTER TABLE bookings
    ADD CONSTRAINT bookings_no_overlap
    EXCLUDE USING gist (
        resource_id WITH =,
        tstzrange(start_at, end_at) WITH &&
    )
    WHERE (status IN ('confirmed','active'));

-- Booking holds (temporary holds during confirmation flow)
CREATE TABLE booking_holds (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id      UUID REFERENCES bookings(id) ON DELETE CASCADE,
    resource_id     UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_at        TIMESTAMPTZ NOT NULL,
    end_at          TIMESTAMPTZ NOT NULL,
    expires_at      TIMESTAMPTZ NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Waitlist entries
CREATE TABLE waitlist_entries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_id     UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    desired_start   TIMESTAMPTZ NOT NULL,
    desired_end     TIMESTAMPTZ NOT NULL,
    notified_at     TIMESTAMPTZ,
    fulfilled       BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Equipment inventory (individual items)
CREATE TABLE equipment_inventory (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_id     UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
    serial          TEXT UNIQUE,
    condition       TEXT NOT NULL CHECK (condition IN ('available','reserved','checked_out','overdue','maintenance','damaged','retired')) DEFAULT 'available',
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User restrictions
CREATE TABLE user_restrictions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type            TEXT NOT NULL CHECK (type IN ('booking_suspension','resource_ban','account_restriction')),
    resource_id     UUID REFERENCES resources(id) ON DELETE SET NULL,
    reason          TEXT NOT NULL,
    applied_by      UUID REFERENCES users(id),
    expires_at      TIMESTAMPTZ,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Notifications
CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    message         TEXT NOT NULL,
    type            TEXT NOT NULL DEFAULT 'info',
    related_type    TEXT,            -- booking, resource, equipment, system
    related_id      UUID,
    is_read         BOOLEAN NOT NULL DEFAULT false,
    read_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit logs (immutable record of significant actions)
CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id        UUID REFERENCES users(id) ON DELETE SET NULL,
    action          TEXT NOT NULL,
    target_type     TEXT NOT NULL,
    target_id       UUID,
    details         JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address      INET,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_student_id ON users(student_id);
CREATE INDEX idx_resources_category ON resources(category_id);
CREATE INDEX idx_resources_type ON resources(type);
CREATE INDEX idx_resources_building ON resources(building);
CREATE INDEX idx_bookings_resource ON bookings(resource_id);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_range ON bookings(start_at, end_at);
CREATE INDEX idx_booking_holds_resource ON booking_holds(resource_id);
CREATE INDEX idx_booking_holds_user ON booking_holds(user_id);
CREATE INDEX idx_waitlist_resource ON waitlist_entries(resource_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_audit_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE waitlist_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_restrictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Helper: security definer function to check current user role
-- We pass the authenticated user id via a session variable (app.current_user_id) and role (app.current_user_role)
CREATE OR REPLACE FUNCTION current_app_user_id() RETURNS UUID AS $$
DECLARE
    v TEXT;
BEGIN
    v := current_setting('app.current_user_id', true);
    IF v IS NULL THEN RETURN NULL; END IF;
    RETURN v::UUID;
END;
$$ LANGUAGE plpgsql STRICT;

CREATE OR REPLACE FUNCTION current_app_user_role() RETURNS TEXT AS $$
DECLARE
    v TEXT;
BEGIN
    v := current_setting('app.current_user_role', true);
    IF v IS NULL THEN RETURN NULL; END IF;
    RETURN v;
END;
$$ LANGUAGE plpgsql STRICT;

-- RLS: users
CREATE POLICY users_own_profile ON users
    FOR SELECT USING (id = current_app_user_id());

CREATE POLICY users_admin_all ON users
    FOR ALL USING (current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (current_app_user_role() IN ('admin','superadmin'));

CREATE POLICY users_self_update ON users
    FOR UPDATE USING (id = current_app_user_id())
    WITH CHECK (id = current_app_user_id());

-- RLS: resource_categories — readable by all
CREATE POLICY categories_read_all ON resource_categories
    FOR SELECT USING (true);

-- RLS: resources — readable by all (active), full CRUD for admins
CREATE POLICY resources_read_active ON resources
    FOR SELECT USING (is_active = true);

CREATE POLICY resources_admin_all ON resources
    FOR ALL USING (current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (current_app_user_role() IN ('admin','superadmin'));

-- RLS: resource_blocks — readable by all, full CRUD for admins
CREATE POLICY blocks_read_all ON resource_blocks
    FOR SELECT USING (true);

CREATE POLICY blocks_admin_all ON resource_blocks
    FOR ALL USING (current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (current_app_user_role() IN ('admin','superadmin'));

-- RLS: bookings — students read own, admins read all, insert own
CREATE POLICY bookings_read_own ON bookings
    FOR SELECT USING (user_id = current_app_user_id() OR current_app_user_role() IN ('admin','superadmin'));

CREATE POLICY bookings_insert_own ON bookings
    FOR INSERT WITH CHECK (user_id = current_app_user_id());

CREATE POLICY bookings_update_own ON bookings
    FOR UPDATE USING (user_id = current_app_user_id() OR current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (
        (user_id = current_app_user_id() AND status IN ('cancelled'))
        OR current_app_user_role() IN ('admin','superadmin')
    );

-- RLS: booking_holds — same visibility as bookings
CREATE POLICY holds_read_own ON booking_holds
    FOR SELECT USING (user_id = current_app_user_id() OR current_app_user_role() IN ('admin','superadmin'));

CREATE POLICY holds_insert_own ON booking_holds
    FOR INSERT WITH CHECK (user_id = current_app_user_id());

CREATE POLICY holds_admin_all ON booking_holds
    FOR ALL USING (current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (current_app_user_role() IN ('admin','superadmin'));

-- RLS: waitlist_entries — own or admin
CREATE POLICY waitlist_read_own ON waitlist_entries
    FOR SELECT USING (user_id = current_app_user_id() OR current_app_user_role() IN ('admin','superadmin'));

CREATE POLICY waitlist_insert_own ON waitlist_entries
    FOR INSERT WITH CHECK (user_id = current_app_user_id());

CREATE POLICY waitlist_admin_all ON waitlist_entries
    FOR ALL USING (current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (current_app_user_role() IN ('admin','superadmin'));

-- RLS: equipment_inventory — readable by all, admin writes
CREATE POLICY equipment_read_all ON equipment_inventory
    FOR SELECT USING (true);

CREATE POLICY equipment_admin_all ON equipment_inventory
    FOR ALL USING (current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (current_app_user_role() IN ('admin','superadmin'));

-- RLS: user_restrictions — admins full, users read own
CREATE POLICY restrictions_read_own ON user_restrictions
    FOR SELECT USING (user_id = current_app_user_id() OR current_app_user_role() IN ('admin','superadmin'));

CREATE POLICY restrictions_admin_all ON user_restrictions
    FOR ALL USING (current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (current_app_user_role() IN ('admin','superadmin'));

-- RLS: notifications — own read/update
CREATE POLICY notifications_own ON notifications
    FOR ALL USING (user_id = current_app_user_id())
    WITH CHECK (user_id = current_app_user_id());

-- RLS: audit_logs — admins read only
CREATE POLICY audit_admin_read ON audit_logs
    FOR SELECT USING (current_app_user_role() IN ('admin','superadmin'));

-- RLS: app_settings — admins read/write
CREATE POLICY settings_admin_all ON app_settings
    FOR ALL USING (current_app_user_role() IN ('admin','superadmin'))
    WITH CHECK (current_app_user_role() IN ('admin','superadmin'));

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_resources_updated_at BEFORE UPDATE ON resources FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_equipment_inventory_updated_at BEFORE UPDATE ON equipment_inventory FOR EACH ROW EXECUTE FUNCTION set_updated_at();
