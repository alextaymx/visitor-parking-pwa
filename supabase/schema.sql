-- Visitor Parking Management System Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE user_role AS ENUM ('admin', 'resident', 'guard');
CREATE TYPE pass_status AS ENUM ('active', 'expired', 'cancelled');
CREATE TYPE charge_status AS ENUM ('pending', 'paid');
CREATE TYPE slot_type AS ENUM ('visitor', 'reserved', 'handicap');

-- Profiles table (extends Supabase auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'resident',
    unit_number TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Parking passes table
CREATE TABLE parking_passes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resident_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    visitor_name TEXT NOT NULL,
    license_plate TEXT NOT NULL,
    vehicle_description TEXT,
    valid_from TIMESTAMPTZ NOT NULL,
    valid_until TIMESTAMPTZ NOT NULL,
    qr_code TEXT NOT NULL UNIQUE,
    status pass_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Check-ins table
CREATE TABLE check_ins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pass_id UUID NOT NULL REFERENCES parking_passes(id) ON DELETE CASCADE,
    guard_id UUID NOT NULL REFERENCES profiles(id),
    checked_in_at TIMESTAMPTZ DEFAULT NOW(),
    checked_out_at TIMESTAMPTZ,
    notes TEXT
);

-- Parking slots table
CREATE TABLE parking_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slot_number TEXT NOT NULL UNIQUE,
    slot_type slot_type NOT NULL DEFAULT 'visitor',
    is_available BOOLEAN NOT NULL DEFAULT true
);

-- System settings table
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT NOT NULL UNIQUE,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Parking charges table
CREATE TABLE parking_charges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    check_in_id UUID NOT NULL REFERENCES check_ins(id) ON DELETE CASCADE,
    resident_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    charge_type TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status charge_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default system settings
INSERT INTO system_settings (key, value) VALUES 
    ('overnight_parking_rate', '10.00'),
    ('overnight_start_hour', '0'),
    ('overnight_end_hour', '6'),
    ('max_pass_duration_days', '7');

-- Create indexes for better query performance
CREATE INDEX idx_parking_passes_resident ON parking_passes(resident_id);
CREATE INDEX idx_parking_passes_status ON parking_passes(status);
CREATE INDEX idx_parking_passes_license ON parking_passes(license_plate);
CREATE INDEX idx_parking_passes_qr ON parking_passes(qr_code);
CREATE INDEX idx_check_ins_pass ON check_ins(pass_id);
CREATE INDEX idx_check_ins_guard ON check_ins(guard_id);
CREATE INDEX idx_parking_charges_resident ON parking_charges(resident_id);
CREATE INDEX idx_parking_charges_status ON parking_charges(status);

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE parking_charges ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
    ON profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Guards can view resident profiles"
    ON profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'guard'
        )
        AND role = 'resident'
    );

CREATE POLICY "Users can update their own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id AND role = (SELECT role FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can update any profile"
    ON profiles FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can insert profiles"
    ON profiles FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
        OR auth.uid() = id
    );

CREATE POLICY "Admins can delete profiles"
    ON profiles FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Parking passes policies
CREATE POLICY "Residents can view their own passes"
    ON parking_passes FOR SELECT
    USING (resident_id = auth.uid());

CREATE POLICY "Guards can view all active passes"
    ON parking_passes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'guard'
        )
    );

CREATE POLICY "Admins can view all passes"
    ON parking_passes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Residents can create their own passes"
    ON parking_passes FOR INSERT
    WITH CHECK (
        resident_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'resident'
        )
    );

CREATE POLICY "Residents can update their own passes"
    ON parking_passes FOR UPDATE
    USING (resident_id = auth.uid());

CREATE POLICY "Residents can delete their own passes"
    ON parking_passes FOR DELETE
    USING (resident_id = auth.uid());

-- Check-ins policies
CREATE POLICY "Guards can manage check-ins"
    ON check_ins FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'guard'
        )
    );

CREATE POLICY "Admins can view all check-ins"
    ON check_ins FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Residents can view check-ins for their passes"
    ON check_ins FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM parking_passes 
            WHERE parking_passes.id = check_ins.pass_id 
            AND parking_passes.resident_id = auth.uid()
        )
    );

-- Parking slots policies
CREATE POLICY "Anyone can view parking slots"
    ON parking_slots FOR SELECT
    USING (true);

CREATE POLICY "Admins can manage parking slots"
    ON parking_slots FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- System settings policies
CREATE POLICY "Anyone can view system settings"
    ON system_settings FOR SELECT
    USING (true);

CREATE POLICY "Admins can manage system settings"
    ON system_settings FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Parking charges policies
CREATE POLICY "Residents can view their own charges"
    ON parking_charges FOR SELECT
    USING (resident_id = auth.uid());

CREATE POLICY "Admins can manage all charges"
    ON parking_charges FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Guards can create charges"
    ON parking_charges FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role = 'guard'
        )
    );

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'resident')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update expired passes
CREATE OR REPLACE FUNCTION update_expired_passes()
RETURNS void AS $$
BEGIN
    UPDATE parking_passes 
    SET status = 'expired' 
    WHERE status = 'active' 
    AND valid_until < NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to calculate overnight charges
CREATE OR REPLACE FUNCTION calculate_overnight_charge(
    p_check_in_time TIMESTAMPTZ,
    p_check_out_time TIMESTAMPTZ
)
RETURNS DECIMAL AS $$
DECLARE
    overnight_rate DECIMAL;
    overnight_start INT;
    overnight_end INT;
    current_hour TIMESTAMPTZ;
    overnight_hours INT := 0;
BEGIN
    -- Get settings
    SELECT value::DECIMAL INTO overnight_rate FROM system_settings WHERE key = 'overnight_parking_rate';
    SELECT value::INT INTO overnight_start FROM system_settings WHERE key = 'overnight_start_hour';
    SELECT value::INT INTO overnight_end FROM system_settings WHERE key = 'overnight_end_hour';
    
    -- Default values if settings not found
    overnight_rate := COALESCE(overnight_rate, 10.00);
    overnight_start := COALESCE(overnight_start, 0);
    overnight_end := COALESCE(overnight_end, 6);
    
    -- Count overnight hours
    current_hour := p_check_in_time;
    WHILE current_hour < p_check_out_time LOOP
        IF EXTRACT(HOUR FROM current_hour) >= overnight_start 
           AND EXTRACT(HOUR FROM current_hour) < overnight_end THEN
            overnight_hours := overnight_hours + 1;
        END IF;
        current_hour := current_hour + INTERVAL '1 hour';
    END LOOP;
    
    -- Return charge (one flat rate if any overnight hours)
    IF overnight_hours > 0 THEN
        RETURN overnight_rate;
    ELSE
        RETURN 0;
    END IF;
END;
$$ LANGUAGE plpgsql;
