## 1.Architecture design
```mermaid
graph TD
  A["User Browser (PWA)"] --> B["React Frontend Application"]
  B --> C["Supabase SDK"]
  C --> D["Supabase Service"]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Service Layer (Provided by Supabase)"
    D
  end
```

## 2.Technology Description
- Frontend: React@18 + vite + tailwindcss + PWA support (service worker, manifest)
- Backend: Supabase (Auth + PostgreSQL + Storage)

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /login | Autentikasi pengguna dan reset password |
| / | Dashboard (home) ringkasan & shortcut |
| /attendance | Halaman absensi (check-in/out & riwayat) |
| /requests | Halaman pengajuan cuti/izin/lembur & status |
| /approvals | Halaman inbox approval untuk approver/admin |
| /employees | Direktori karyawan dan detail karyawan |
| /master | Master data (departemen/jabatan/shift, dll. sesuai DB) |
| /payroll | Proses payroll per periode dan publikasi |
| /payslips | Riwayat & detail slip gaji |
| /settings | Profil, role/permission, konfigurasi |

## 6.Data model(if applicable)

### 6.1 Data model definition
> Catatan: relasi ditulis secara logis (tanpa FK fisik) agar fleksibel.

```mermaid
erDiagram
  USERS ||--o{ EMPLOYEES : "has"
  DEPARTMENTS ||--o{ EMPLOYEES : "groups"
  POSITIONS ||--o{ EMPLOYEES : "assigns"
  SHIFTS ||--o{ EMPLOYEES : "schedules"

  EMPLOYEES ||--o{ ATTENDANCE_LOGS : "records"
  EMPLOYEES ||--o{ HR_REQUESTS : "submits"
  HR_REQUESTS ||--o{ APPROVAL_ACTIONS : "tracks"

  PAYROLL_PERIODS ||--o{ PAYROLL_RUNS : "contains"
  EMPLOYEES ||--o{ PAYROLL_RUNS : "paid"
  PAYROLL_RUNS ||--o{ PAYSLIPS : "generates"

  USERS {
    uuid id
    string email
    string role
    string status
    datetime created_at
  }

  EMPLOYEES {
    uuid id
    uuid user_id
    string employee_no
    string full_name
    uuid department_id
    uuid position_id
    uuid shift_id
    string employment_status
    date join_date
  }

  DEPARTMENTS {
    uuid id
    string name
    string code
    datetime created_at
  }

  POSITIONS {
    uuid id
    string name
    string code
    datetime created_at
  }

  SHIFTS {
    uuid id
    string name
    time start_time
    time end_time
    int late_grace_minutes
  }

  ATTENDANCE_LOGS {
    uuid id
    uuid employee_id
    date work_date
    datetime check_in_at
    datetime check_out_at
    string status
    string source
  }

  HR_REQUESTS {
    uuid id
    uuid employee_id
    string type
    date start_date
    date end_date
    float duration
    string reason
    string status
    string attachment_url
    datetime created_at
  }

  APPROVAL_ACTIONS {
    uuid id
    uuid request_id
    uuid approver_user_id
    string action
    string note
    datetime acted_at
  }

  PAYROLL_PERIODS {
    uuid id
    string period_code
    date start_date
    date end_date
    string status
  }

  PAYROLL_RUNS {
    uuid id
    uuid period_id
    uuid employee_id
    float gross_amount
    float deduction_amount
    float net_amount
    string status
  }

  PAYSLIPS {
    uuid id
    uuid payroll_run_id
    string slip_no
    string file_url
    datetime published_at
  }
```

### 6.2 Data Definition Language
USERS (app_users)
```
CREATE TABLE app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(30) NOT NULL CHECK (role IN ('employee','approver','admin')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT SELECT ON app_users TO anon;
GRANT ALL PRIVILEGES ON app_users TO authenticated;
```

EMPLOYEES (employees)
```
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  employee_no VARCHAR(50) UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  department_id UUID,
  position_id UUID,
  shift_id UUID,
  employment_status VARCHAR(30) NOT NULL DEFAULT 'active',
  join_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_employees_department_id ON employees(department_id);
CREATE INDEX idx_employees_position_id ON employees(position_id);

GRANT SELECT ON employees TO anon;
GRANT ALL PRIVILEGES ON employees TO authenticated;
```

MASTER DATA
```
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(30) UNIQUE,
  name VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(30) UNIQUE,
  name VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  late_grace_minutes INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT SELECT ON departments, positions, shifts TO anon;
GRANT ALL PRIVILEGES ON departments, positions, shifts TO authenticated;
```

ATTENDANCE
```
CREATE TABLE attendance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL,
  work_date DATE NOT NULL,
  check_in_at TIMESTAMPTZ,
  check_out_at TIMESTAMPTZ,
  status VARCHAR(30) NOT NULL DEFAULT 'present',
  source VARCHAR(30) NOT NULL DEFAULT 'pwa',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_attendance_employee_date ON attendance_logs(employee_id, work_date);

GRANT SELECT ON attendance_logs TO anon;
GRANT ALL PRIVILEGES ON attendance_logs TO authenticated;
```

REQUEST & APPROVAL
```
CREATE TABLE hr_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('leave','permission','overtime')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  duration FLOAT,
  reason TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('draft','pending','approved','rejected','cancelled')),
  attachment_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_hr_requests_employee_id ON hr_requests(employee_id);
CREATE INDEX idx_hr_requests_status ON hr_requests(status);

CREATE TABLE approval_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL,
  approver_user_id UUID NOT NULL,
  action VARCHAR(20) NOT NULL CHECK (action IN ('approved','rejected')),
  note TEXT,
  acted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_approval_actions_request_id ON approval_actions(request_id);

GRANT SELECT ON hr_requests, approval_actions TO anon;
GRANT ALL PRIVILEGES ON hr_requests, approval_actions TO authenticated;
```

PAYROLL
```
CREATE TABLE payroll_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_code VARCHAR(20) UNIQUE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open','locked','published')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE payroll_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id UUID NOT NULL,
  employee_id UUID NOT NULL,
  gross_amount FLOAT NOT NULL DEFAULT 0,
  deduction_amount FLOAT NOT NULL DEFAULT 0,
  net_amount FLOAT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'calculated' CHECK (status IN ('calculated','final')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payroll_runs_period_id ON payroll_runs(period_id);
CREATE INDEX idx_payroll_runs_employee_id ON payroll_runs(employee_id);

CREATE TABLE payslips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payroll_run_id UUID NOT NULL,
  slip_no VARCHAR(50) UNIQUE,
  file_url TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT SELECT ON payroll_periods, payroll_runs, payslips TO anon;
GRANT ALL PRIVILEGES ON payroll_periods, payroll_runs, payslips TO authenticated;
```