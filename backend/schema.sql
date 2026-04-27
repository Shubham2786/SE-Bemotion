-- Database Schema for BeMotion Media EMS

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) CHECK (role IN ('Admin', 'HR', 'Employee')) NOT NULL,
    employee_id VARCHAR(50) UNIQUE,
    phone_number VARCHAR(20),
    address TEXT,
    gender VARCHAR(20),
    dob DATE,
    department VARCHAR(100),
    designation VARCHAR(100),
    emergency_contact_name VARCHAR(100),
    emergency_contact_number VARCHAR(20),
    profile_image_url TEXT,
    work_mode VARCHAR(50),
    reporting_manager_id INT REFERENCES users(id),
    joining_date DATE,
    employment_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Attendance Table
CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    date DATE DEFAULT CURRENT_DATE,
    clock_in TIMESTAMP,
    clock_out TIMESTAMP,
    total_hours DECIMAL(5, 2),
    late_status VARCHAR(50), -- 'on-time', 'late'
    lates_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Breaks Table
CREATE TABLE breaks (
    id SERIAL PRIMARY KEY,
    attendance_id INT REFERENCES attendance(id) ON DELETE CASCADE,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    duration_minutes INT
);

-- 4. Tasks Table
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    deadline TIMESTAMP,
    assigned_to INT REFERENCES users(id) ON DELETE CASCADE,
    assigned_by INT REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
    submitted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Leave Requests Table
CREATE TABLE leave_requests (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Shifts Table
CREATE TABLE shifts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL
);

-- 7. Employee Shifts Table
CREATE TABLE employee_shifts (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    shift_id INT REFERENCES shifts(id) ON DELETE CASCADE,
    work_date DATE NOT NULL,
    UNIQUE(user_id, work_date)
);

-- 8. Shift Swaps Table
CREATE TABLE shift_swaps (
    id SERIAL PRIMARY KEY,
    requesting_user_id INT REFERENCES users(id) ON DELETE CASCADE,
    target_user_id INT REFERENCES users(id) ON DELETE CASCADE,
    requesting_shift_id INT REFERENCES employee_shifts(id),
    target_shift_id INT REFERENCES employee_shifts(id),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Global Settings Table
CREATE TABLE global_settings (
    key VARCHAR(50) PRIMARY KEY,
    value JSONB NOT NULL
);

