-- ============================================================
-- مركز الرفاه — قاعدة البيانات
-- Wellbeing Center PostgreSQL Schema
-- IT-BUILD-04
-- ============================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. USERS & AUTH
-- ============================================================
CREATE TYPE user_role AS ENUM ('admin', 'therapist', 'reception');
CREATE TYPE account_status AS ENUM ('active', 'suspended', 'terminated');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    is_2fa_enabled BOOLEAN DEFAULT FALSE,
    failed_login_attempts INT DEFAULT 0,
    locked_until TIMESTAMPTZ,
    last_login TIMESTAMPTZ,
    remember_token VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE login_log (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    login_at TIMESTAMPTZ DEFAULT NOW(),
    device VARCHAR(255),
    browser VARCHAR(255),
    ip_address INET,
    success BOOLEAN NOT NULL,
    failure_reason VARCHAR(255)
);

-- ============================================================
-- 2. STAFF (المختصون)
-- ============================================================
CREATE TYPE employment_status AS ENUM ('active', 'suspended', 'terminated');
CREATE TYPE degree_type AS ENUM ('bachelors', 'masters', 'doctorate');

CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    full_name VARCHAR(255) NOT NULL,
    degree degree_type NOT NULL,
    speciality VARCHAR(500),
    commission_rate DECIMAL(5,2) NOT NULL DEFAULT 50.00, -- Noor = 60
    session_types TEXT[] NOT NULL DEFAULT '{"individual"}',
    work_days INT[] NOT NULL, -- 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu
    preferred_room VARCHAR(50),
    photo_url VARCHAR(500),
    phone VARCHAR(20),
    email VARCHAR(255),
    iban VARCHAR(50),
    contract_type VARCHAR(100) DEFAULT 'independent_contractor',
    contract_start DATE,
    contract_end DATE,
    status employment_status DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. ROOMS (الغرف)
-- ============================================================
CREATE TABLE rooms (
    id VARCHAR(50) PRIMARY KEY, -- 'being', 'beyond', 'holistic'
    name VARCHAR(100) NOT NULL,
    supported_types TEXT[] DEFAULT '{"individual","couples","family"}',
    is_active BOOLEAN DEFAULT TRUE
);

INSERT INTO rooms VALUES
    ('being', 'Being', '{"individual","couples","family"}', TRUE),
    ('beyond', 'Beyond', '{"individual","couples","family"}', TRUE),
    ('holistic', 'Holistic', '{"individual","couples","family"}', TRUE);

-- ============================================================
-- 4. PATIENTS (المراجعون)
-- ============================================================
CREATE TYPE patient_status AS ENUM ('active', 'paused', 'completed');
CREATE TYPE risk_level AS ENUM ('low', 'medium', 'high');
CREATE TYPE gender_type AS ENUM ('male', 'female');
CREATE TYPE marital_status AS ENUM ('single', 'married', 'divorced', 'widowed', 'separated');

CREATE TABLE patients (
    id VARCHAR(20) PRIMARY KEY, -- P-0001
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    date_of_birth DATE NOT NULL,
    gender gender_type NOT NULL,
    marital_status marital_status NOT NULL,
    nationality VARCHAR(100) DEFAULT 'سعودي',
    preferred_language VARCHAR(20) DEFAULT 'عربي',
    therapist_id INT REFERENCES staff(id),
    first_visit DATE,
    sessions_count INT DEFAULT 0,
    status patient_status DEFAULT 'active',
    risk_level risk_level DEFAULT 'low',
    -- Emergency contact (F-7)
    emergency_name VARCHAR(255) NOT NULL,
    emergency_phone VARCHAR(20) NOT NULL,
    emergency_relation VARCHAR(100),
    -- Optional fields (F-5, F-9)
    previous_therapy BOOLEAN DEFAULT FALSE,
    current_medications TEXT,
    referral_source VARCHAR(255),
    children_count INT DEFAULT 0,
    -- Data retention (F-1)
    last_visit DATE,
    archived_at TIMESTAMPTZ,
    deletion_requested_at TIMESTAMPTZ,
    -- Informed consent
    consent_signed BOOLEAN DEFAULT FALSE,
    consent_signed_at TIMESTAMPTZ,
    consent_method VARCHAR(50), -- 'sms' or 'in_person'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. BOOKINGS / SESSIONS (المواعيد والجلسات)
-- ============================================================
CREATE TYPE booking_status AS ENUM ('confirmed', 'completed', 'cancelled', 'no_show');
CREATE TYPE session_mode AS ENUM ('onsite', 'online');
CREATE TYPE session_type AS ENUM ('individual', 'couples', 'family');

CREATE TABLE bookings (
    id VARCHAR(20) PRIMARY KEY, -- B-0001
    ref_number VARCHAR(20) UNIQUE NOT NULL, -- REF-1001
    staff_id INT REFERENCES staff(id) NOT NULL,
    patient_id VARCHAR(20) REFERENCES patients(id),
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration_minutes INT NOT NULL CHECK (duration_minutes IN (30, 45, 60, 90)),
    end_time TIME, -- calculated by trigger
    session_type session_type NOT NULL DEFAULT 'individual',
    mode session_mode NOT NULL DEFAULT 'onsite',
    room_id VARCHAR(50) REFERENCES rooms(id), -- NULL for online
    status booking_status DEFAULT 'confirmed',
    -- Client info (for walk-ins without patient file)
    client_name VARCHAR(255),
    client_phone VARCHAR(20),
    client_email VARCHAR(255),
    -- Zoom link for online
    zoom_link VARCHAR(500),
    -- Cancellation
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    -- No-show tracking
    no_show_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    -- Constraints
    CONSTRAINT no_friday CHECK (EXTRACT(DOW FROM booking_date) != 5),
    CONSTRAINT no_saturday CHECK (EXTRACT(DOW FROM booking_date) != 6),
    CONSTRAINT online_no_room CHECK (
        (mode = 'online' AND room_id IS NULL) OR
        (mode = 'onsite' AND room_id IS NOT NULL)
    )
);

-- Prevent time conflicts for same staff
CREATE UNIQUE INDEX idx_staff_time_conflict ON bookings (staff_id, booking_date, start_time)
    WHERE status != 'cancelled';

-- ============================================================
-- 6. SESSION NOTES — SOAP (F-3)
-- ============================================================
CREATE TYPE note_type AS ENUM ('initial_assessment', 'follow_up', 'crisis', 'closure');

CREATE TABLE session_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id VARCHAR(20) REFERENCES bookings(id) NOT NULL,
    patient_id VARCHAR(20) REFERENCES patients(id) NOT NULL,
    therapist_id INT REFERENCES staff(id) NOT NULL,
    note_type note_type NOT NULL,
    -- SOAP fields
    subjective TEXT NOT NULL, -- ما أفاد به المراجع
    objective TEXT NOT NULL,  -- ملاحظات المختص
    assessment TEXT NOT NULL, -- التقييم
    plan TEXT NOT NULL,       -- الخطة
    -- Risk update
    risk_update risk_level,
    -- Attachments
    attachments JSONB DEFAULT '[]',
    -- Encryption (field-level for notes)
    encrypted BOOLEAN DEFAULT TRUE,
    -- Validation
    word_count INT DEFAULT 0, -- calculated by trigger
    created_at TIMESTAMPTZ DEFAULT NOW(),
    -- Must be written within 24 hours
    deadline TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours')
);

-- ============================================================
-- 7. TREATMENT PLANS (الخطة العلاجية)
-- ============================================================
CREATE TABLE treatment_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id VARCHAR(20) REFERENCES patients(id) NOT NULL,
    therapist_id INT REFERENCES staff(id) NOT NULL,
    initial_diagnosis TEXT,
    goals TEXT[],
    methodology VARCHAR(100), -- CBT, DBT, EMDR, etc.
    expected_sessions INT,
    next_review_date DATE,
    review_every_sessions INT DEFAULT 6,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 8. INVOICES (الفواتير — زاتكا)
-- ============================================================
CREATE TYPE invoice_status AS ENUM ('paid', 'cancelled', 'refunded');
CREATE TYPE invoice_type AS ENUM ('simplified', 'tax'); -- B2C / B2B
CREATE TYPE payment_method AS ENUM ('cash', 'transfer', 'moyasar');

CREATE TABLE invoices (
    id VARCHAR(30) PRIMARY KEY, -- INV-2026-0001
    booking_id VARCHAR(20) REFERENCES bookings(id),
    patient_id VARCHAR(20) REFERENCES patients(id),
    staff_id INT REFERENCES staff(id),
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    -- Amounts
    base_amount DECIMAL(10,2) NOT NULL,
    vat_rate DECIMAL(5,4) DEFAULT 0.15,
    vat_amount DECIMAL(10,2), -- calculated by trigger
    total_amount DECIMAL(10,2), -- calculated by trigger
    -- Details
    service_description TEXT DEFAULT 'جلسة استشارية نفسية — بدون تشخيص',
    invoice_type invoice_type DEFAULT 'simplified',
    payment_method payment_method,
    status invoice_status DEFAULT 'paid',
    -- ZATCA
    qr_code TEXT,
    tax_number VARCHAR(50) DEFAULT '0000', -- to be updated
    -- Linked data
    session_type VARCHAR(100),
    session_duration INT,
    staff_name VARCHAR(255),
    client_name VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 9. CREDIT NOTES (إشعارات الدائن — الفجوة 18)
-- ============================================================
CREATE TYPE credit_note_status AS ENUM ('issued', 'void');
CREATE TYPE refund_type AS ENUM ('full_refund', 'credit_balance', 'partial_refund');

CREATE TABLE credit_notes (
    id VARCHAR(30) PRIMARY KEY, -- CN-2026-0001
    original_invoice_id VARCHAR(30) REFERENCES invoices(id) NOT NULL,
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    base_amount DECIMAL(10,2) NOT NULL,
    vat_amount DECIMAL(10,2), -- calculated by trigger
    total_amount DECIMAL(10,2), -- calculated by trigger
    reason TEXT,
    refund_type refund_type NOT NULL,
    status credit_note_status DEFAULT 'issued',
    approved_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 10. COMMISSIONS & PAYROLL (العمولات)
-- ============================================================
CREATE TYPE payout_status AS ENUM ('pending', 'paid', 'on_hold');

CREATE TABLE monthly_payroll (
    id SERIAL PRIMARY KEY,
    staff_id INT REFERENCES staff(id) NOT NULL,
    month INT NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INT NOT NULL,
    -- Calculated
    total_sessions INT DEFAULT 0,
    completed_sessions INT DEFAULT 0,
    cancelled_sessions INT DEFAULT 0,
    no_show_sessions INT DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0,
    commission_rate DECIMAL(5,2) NOT NULL,
    commission_amount DECIMAL(10,2) DEFAULT 0,
    -- Cost share (الفجوة 34)
    work_days INT NOT NULL,
    cost_share_percentage DECIMAL(5,2),
    cost_share_amount DECIMAL(10,2) DEFAULT 0,
    -- Net
    net_center_value DECIMAL(10,2) DEFAULT 0,
    -- Payment
    payout_status payout_status DEFAULT 'pending',
    paid_at TIMESTAMPTZ,
    signed_at TIMESTAMPTZ, -- electronic signature
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(staff_id, month, year)
);

-- ============================================================
-- 11. EXPENSES (المصروفات — الفجوة 16)
-- ============================================================
CREATE TABLE expenses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    category VARCHAR(50) DEFAULT 'fixed', -- 'fixed' or 'variable'
    month INT NOT NULL,
    year INT NOT NULL,
    entered_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 12. LEAVES (الإجازات — الفجوة 23)
-- ============================================================
CREATE TYPE leave_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TABLE leaves (
    id SERIAL PRIMARY KEY,
    staff_id INT REFERENCES staff(id) NOT NULL,
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    reason TEXT,
    status leave_status DEFAULT 'pending',
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 13. WAITLIST (قائمة الانتظار — الفجوة 8)
-- ============================================================
CREATE TYPE waitlist_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE waitlist_status AS ENUM ('waiting', 'notified', 'booked', 'expired');

CREATE TABLE waitlist (
    id SERIAL PRIMARY KEY,
    patient_id VARCHAR(20) REFERENCES patients(id),
    client_name VARCHAR(255),
    client_phone VARCHAR(20) NOT NULL,
    staff_id INT REFERENCES staff(id) NOT NULL,
    priority waitlist_priority DEFAULT 'low',
    status waitlist_status DEFAULT 'waiting',
    notified_at TIMESTAMPTZ,
    confirmation_deadline TIMESTAMPTZ, -- 4 hours
    added_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 14. REFERRALS (الإحالات — الفجوة 4)
-- ============================================================
CREATE TYPE referral_type AS ENUM ('internal', 'external');
CREATE TYPE referral_status AS ENUM ('pending', 'accepted', 'completed');

CREATE TABLE referrals (
    id SERIAL PRIMARY KEY,
    patient_id VARCHAR(20) REFERENCES patients(id) NOT NULL,
    from_therapist_id INT REFERENCES staff(id) NOT NULL,
    to_therapist_id INT REFERENCES staff(id), -- NULL for external
    referral_type referral_type NOT NULL,
    external_entity VARCHAR(255), -- for external referrals
    reason TEXT NOT NULL,
    status referral_status DEFAULT 'pending',
    -- Consent required for external (F-6)
    consent_id UUID,
    report_pdf_url VARCHAR(500),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 15. SHARING CONSENTS (موافقة المشاركة — الفجوة F-6)
-- ============================================================
CREATE TABLE sharing_consents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id VARCHAR(20) REFERENCES patients(id) NOT NULL,
    consent_type VARCHAR(100) NOT NULL,
    entity VARCHAR(255) NOT NULL,
    data_shared TEXT NOT NULL,
    purpose TEXT NOT NULL,
    sign_method VARCHAR(50), -- 'sms' or 'in_person'
    status VARCHAR(50) DEFAULT 'signed',
    signed_at TIMESTAMPTZ DEFAULT NOW(),
    -- Permanent record — never deleted
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 16. FILE TRANSFERS (نقل الملفات — الفجوة F-4)
-- ============================================================
CREATE TABLE file_transfers (
    id SERIAL PRIMARY KEY,
    patient_id VARCHAR(20) REFERENCES patients(id) NOT NULL,
    from_therapist_id INT REFERENCES staff(id) NOT NULL,
    to_therapist_id INT REFERENCES staff(id) NOT NULL,
    reason TEXT,
    approved_by UUID REFERENCES users(id),
    notes_shared BOOLEAN DEFAULT FALSE,
    transferred_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 17. AUDIT LOG (سجل التدقيق — الفجوات F-8, 31)
-- ============================================================
CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    user_name VARCHAR(255),
    user_role user_role,
    action VARCHAR(255) NOT NULL,
    target_type VARCHAR(100), -- 'patient', 'booking', 'invoice', etc.
    target_id VARCHAR(100),
    details JSONB,
    device VARCHAR(255),
    ip_address INET,
    created_at TIMESTAMPTZ DEFAULT NOW()
    -- NEVER DELETED — permanent record
);

-- ============================================================
-- 18. NOTIFICATIONS (الإشعارات — الفجوة 33)
-- ============================================================
CREATE TYPE notification_channel AS ENUM ('portal', 'sms', 'both');

CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    staff_id INT REFERENCES staff(id),
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    type VARCHAR(50), -- 'booking', 'cancel', 'risk', 'referral', 'payout'
    channel notification_channel DEFAULT 'portal',
    is_read BOOLEAN DEFAULT FALSE,
    is_urgent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 19. REMINDERS (التذكيرات — الفجوة 10)
-- ============================================================
CREATE TABLE reminders (
    id SERIAL PRIMARY KEY,
    booking_id VARCHAR(20) REFERENCES bookings(id) NOT NULL,
    patient_phone VARCHAR(20) NOT NULL,
    type VARCHAR(50), -- '24h', '2h', 'payment', 'next_session'
    sent_at TIMESTAMPTZ,
    response VARCHAR(10), -- '1' confirm, '2' cancel
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 20. PACKAGES (الباقات — الفجوة 13)
-- ============================================================
CREATE TABLE packages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sessions_count INT NOT NULL,
    discount_percentage DECIMAL(5,2) NOT NULL,
    validity_months INT DEFAULT 3,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE patient_packages (
    id SERIAL PRIMARY KEY,
    patient_id VARCHAR(20) REFERENCES patients(id) NOT NULL,
    package_id INT REFERENCES packages(id) NOT NULL,
    purchased_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    sessions_remaining INT NOT NULL,
    invoice_id VARCHAR(30) REFERENCES invoices(id),
    status VARCHAR(50) DEFAULT 'active'
);

-- ============================================================
-- 21. DISCOUNT COUPONS (الفجوة 17)
-- ============================================================
CREATE TABLE coupons (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_percentage DECIMAL(5,2) NOT NULL CHECK (discount_percentage <= 25),
    valid_from DATE,
    valid_until DATE,
    max_uses INT,
    current_uses INT DEFAULT 0,
    created_by UUID REFERENCES users(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 22. BOT CONVERSATIONS (البوت — تحليل الأداء B-6)
-- ============================================================
CREATE TABLE bot_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    scenario_id INT,
    scenario_name VARCHAR(255),
    is_returning_visitor BOOLEAN,
    recommended_staff_id INT REFERENCES staff(id),
    converted_to_booking BOOLEAN DEFAULT FALSE,
    booking_id VARCHAR(20) REFERENCES bookings(id),
    drop_off_step INT,
    crisis_detected BOOLEAN DEFAULT FALSE,
    language VARCHAR(20) DEFAULT 'ar',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 23. QUESTIONNAIRES / SCALES (الفجوة 5)
-- ============================================================
CREATE TABLE questionnaire_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id VARCHAR(20) REFERENCES patients(id) NOT NULL,
    therapist_id INT REFERENCES staff(id),
    scale_name VARCHAR(50) NOT NULL, -- 'PHQ-9', 'GAD-7', 'PCL-5', 'ORS', 'SRS'
    score DECIMAL(5,2),
    responses JSONB,
    administered_at TIMESTAMPTZ DEFAULT NOW(),
    booking_id VARCHAR(20) REFERENCES bookings(id)
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_bookings_date ON bookings(booking_date);
CREATE INDEX idx_bookings_staff ON bookings(staff_id, booking_date);
CREATE INDEX idx_bookings_patient ON bookings(patient_id);
CREATE INDEX idx_bookings_room ON bookings(room_id, booking_date) WHERE mode = 'onsite';
CREATE INDEX idx_patients_therapist ON patients(therapist_id);
CREATE INDEX idx_patients_risk ON patients(risk_level) WHERE risk_level = 'high';
CREATE INDEX idx_invoices_date ON invoices(issue_date);
CREATE INDEX idx_invoices_staff ON invoices(staff_id);
CREATE INDEX idx_audit_log_date ON audit_log(created_at);
CREATE INDEX idx_audit_log_target ON audit_log(target_type, target_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_session_notes_patient ON session_notes(patient_id);
CREATE INDEX idx_payroll_month ON monthly_payroll(year, month);

-- ============================================================
-- SEED: Default staff (12 specialists)
-- ============================================================
INSERT INTO staff (id, full_name, degree, speciality, commission_rate, session_types, work_days, preferred_room, status) VALUES
(1, 'تركي المالكي', 'masters', 'الهوية، الصدمات، الوجودي', 50.00, '{"individual","couples"}', '{0,2,4}', 'being', 'active'),
(2, 'نور الخضير', 'masters', 'القلق، الهلع، الشخصية الحدية', 60.00, '{"individual"}', '{0,1,3,4}', 'being', 'active'),
(3, 'عبدالحكيم اليوسف', 'masters', 'إكلينيكي عام + زوجي', 50.00, '{"individual","couples"}', '{0,2,3}', 'holistic', 'active'),
(4, 'سلمى الوهيبة', 'masters', 'إكلينيكي عام + زوجي', 50.00, '{"individual","couples"}', '{1,3,4}', 'beyond', 'active'),
(5, 'حنان الفايز', 'doctorate', 'إكلينيكي متقدم', 50.00, '{"individual"}', '{1,3}', 'beyond', 'active'),
(6, 'إيمان الرواف', 'doctorate', 'إكلينيكي متقدم', 50.00, '{"individual"}', '{0,2}', 'beyond', 'active'),
(7, 'غادة الخضير', 'doctorate', 'إكلينيكي متقدم', 50.00, '{"individual"}', '{1,4}', 'holistic', 'active'),
(8, 'فدوى الجلبان', 'masters', 'أسري وزوجي', 50.00, '{"family","couples"}', '{1,3,4}', 'holistic', 'active'),
(9, 'رزان بن عبدان', 'masters', 'إكلينيكي عام', 50.00, '{"individual"}', '{0,2}', 'being', 'active'),
(10, 'معاذ الحقيلي', 'masters', 'إكلينيكي عام', 50.00, '{"individual"}', '{1,3,4}', 'being', 'active'),
(11, 'نورة المصيبيح', 'bachelors', 'إكلينيكي عام', 50.00, '{"individual"}', '{2,4}', 'holistic', 'active'),
(12, 'أرياف القريشي', 'bachelors', 'إكلينيكي عام', 50.00, '{"individual"}', '{1,3}', 'beyond', 'active');

-- Seed packages
INSERT INTO packages (name, sessions_count, discount_percentage, validity_months) VALUES
('باقة 4 جلسات', 4, 10.00, 3),
('باقة 8 جلسات', 8, 15.00, 3);

-- Reset sequence
SELECT setval('staff_id_seq', 12);


-- ============================================================
-- TRIGGERS (replacing GENERATED ALWAYS AS for compatibility)
-- ============================================================

-- Booking: calculate end_time
CREATE OR REPLACE FUNCTION calc_end_time() RETURNS TRIGGER AS $$
BEGIN
    NEW.end_time := NEW.start_time + (NEW.duration_minutes * INTERVAL '1 minute');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_booking_end_time
    BEFORE INSERT OR UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION calc_end_time();

-- Invoice: calculate vat and total
CREATE OR REPLACE FUNCTION calc_invoice_amounts() RETURNS TRIGGER AS $$
BEGIN
    NEW.vat_amount := NEW.base_amount * NEW.vat_rate;
    NEW.total_amount := NEW.base_amount + (NEW.base_amount * NEW.vat_rate);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_invoice_amounts
    BEFORE INSERT OR UPDATE ON invoices
    FOR EACH ROW EXECUTE FUNCTION calc_invoice_amounts();

-- Credit Note: calculate vat and total
CREATE OR REPLACE FUNCTION calc_credit_note_amounts() RETURNS TRIGGER AS $$
BEGIN
    NEW.vat_amount := NEW.base_amount * 0.15;
    NEW.total_amount := NEW.base_amount + (NEW.base_amount * 0.15);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_credit_note_amounts
    BEFORE INSERT OR UPDATE ON credit_notes
    FOR EACH ROW EXECUTE FUNCTION calc_credit_note_amounts();

-- Session Notes: calculate word count
CREATE OR REPLACE FUNCTION calc_word_count() RETURNS TRIGGER AS $$
BEGIN
    NEW.word_count := array_length(regexp_split_to_array(
        COALESCE(NEW.subjective,'') || ' ' || COALESCE(NEW.objective,'') || ' ' ||
        COALESCE(NEW.assessment,'') || ' ' || COALESCE(NEW.plan,''), '\s+'
    ), 1);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_note_word_count
    BEFORE INSERT OR UPDATE ON session_notes
    FOR EACH ROW EXECUTE FUNCTION calc_word_count();
