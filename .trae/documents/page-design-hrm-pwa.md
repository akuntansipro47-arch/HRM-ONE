# Spesifikasi Desain Halaman (Desktop-first) – HRM PWA

## Global Styles (Design Tokens)
- Layout grid: CSS Grid 12 kolom (container max-width 1200px), gap 24px; komponen detail memakai Flexbox.
- Warna:
  - Background: #F7F8FA
  - Surface/Card: #FFFFFF
  - Primary: #2563EB
  - Success: #16A34A
  - Warning: #F59E0B
  - Danger: #DC2626
  - Text utama: #111827, Text sekunder: #6B7280, Border: #E5E7EB
- Tipografi: Inter/system-ui; skala: 12/14/16/20/24/32.
- Komponen:
  - Button: primary/secondary/ghost; hover = gelap 6–10%; disabled 40% opacity.
  - Input: tinggi 40px; focus ring 2px primary.
  - Card: radius 12px, shadow halus.
- Responsif:
  - Desktop: sidebar tetap (240px) + content.
  - Tablet: sidebar menjadi drawer.
  - Mobile: bottom nav untuk modul utama (Dashboard, Absensi, Pengajuan, Approval*) (*muncul bila role approver).
- PWA:
  - Install prompt (banner ringan) saat kriteria terpenuhi.
  - Offline state: tampilkan halaman “Koneksi Terputus” + retry (untuk halaman yang butuh data).

---

## 1) Halaman Login
### Layout
- Centered card (max 420px) di atas background netral; Flexbox kolom.

### Meta Information
- Title: “Login – HRM”
- Description: “Masuk ke aplikasi HRM untuk akses absensi, pengajuan, dan payroll.”
- OG: title/description sama; og:type website.

### Page Structure
1. Brand header (logo + nama aplikasi)
2. Form login
3. Link “Lupa password”

### Sections & Components
- Form:
  - Input Email/Username
  - Input Password + toggle show/hide
  - Button “Masuk”
  - Error banner (invalid credentials)
- Footer kecil: versi aplikasi / hak cipta.

---

## 2) Halaman Dashboard (Home)
### Layout
- Grid 2 kolom (kiri konten utama, kanan panel notifikasi) pada desktop.

### Meta Information
- Title: “Dashboard – HRM”
- Description: “Ringkasan aktivitas HR hari ini.”

### Page Structure
1. Top bar: judul halaman + pencarian cepat (opsional) + menu user
2. KPI cards (ringkas)
3. Shortcut actions
4. Aktivitas terbaru + notifikasi

### Sections & Components
- KPI cards (3–4 card): Status absensi hari ini, sisa cuti, pengajuan menunggu, payroll periode terakhir.
- Shortcut:
  - Tombol “Check-in / Check-out” (stateful)
  - Tombol “Ajukan Cuti/Izin/Lembur”
  - Tombol “Approval” (hanya role approver/admin)
- Panel Notifikasi:
  - List item: jenis, status, waktu, CTA ke detail.

---

## 3) Halaman Absensi
### Layout
- Header actions + dua tab (Hari ini / Riwayat). Riwayat memakai tabel.

### Meta Information
- Title: “Absensi – HRM”
- Description: “Check-in/out dan lihat riwayat absensi.”

### Page Structure
1. Header: status hari ini
2. Card check-in/out
3. Riwayat (table + filter periode)

### Sections & Components
- Card “Hari Ini”:
  - Badge status (Present/Late/Not yet)
  - Waktu check-in/out
  - Tombol check-in/out (disabled bila tidak valid)
- Filter:
  - Date range picker (mingguan/bulanan)
  - Dropdown status
- Tabel riwayat:
  - Kolom: Tanggal, Check-in, Check-out, Status, Sumber
  - Row click → modal detail.

---

## 4) Halaman Pengajuan (Cuti/Izin/Lembur)
### Layout
- Split view desktop: kiri daftar pengajuan, kanan detail / form.

### Meta Information
- Title: “Pengajuan – HRM”
- Description: “Buat dan pantau pengajuan cuti/izin/lembur.”

### Page Structure
1. Toolbar: tombol “Buat Pengajuan” + filter status
2. List pengajuan
3. Detail / Form pengajuan

### Sections & Components
- Filter chips: Draft / Pending / Approved / Rejected / Cancelled.
- List item:
  - Type badge, tanggal, status, ringkasan alasan.
- Form buat/edit:
  - Type selector (Cuti/Izin/Lembur)
  - Date picker (start/end) + input durasi/jam (jika relevan)
  - Textarea alasan
  - Upload lampiran (opsional) → tersimpan ke storage
  - Tombol Submit / Save Draft / Cancel
- Detail:
  - Timeline approval (mengambil dari approval_actions)
  - Tombol “Batalkan” (jika masih pending).

---

## 5) Halaman Approval
### Layout
- Tabel inbox + drawer/detail panel.

### Meta Information
- Title: “Approval – HRM”
- Description: “Proses persetujuan pengajuan tim.”

### Page Structure
1. Filter (type, status, periode)
2. Tabel pengajuan masuk
3. Panel detail + aksi

### Sections & Components
- Tabel:
  - Kolom: Pemohon, Tipe, Periode, Durasi, Status, Dibuat
- Panel detail:
  - Ringkasan pemohon + departemen/jabatan
  - Detail alasan + lampiran
  - Tombol: Approve (primary) / Reject (danger)
  - Input catatan keputusan

---

## 6) Halaman Data Karyawan & Master
### Layout
- Desktop: sidebar submenu (Karyawan, Departemen, Jabatan, Shift) + konten tabel.

### Meta Information
- Title: “Data Karyawan – HRM”
- Description: “Kelola data karyawan dan master organisasi.”

### Page Structure
1. Tabs/submenu modul master
2. Toolbar: tambah data + search
3. Tabel + form modal

### Sections & Components
- Direktori karyawan:
  - Search: nama/employee_no
  - Filter: departemen, jabatan, status
  - Tabel: No, Nama, Dept, Jabatan, Shift, Status
  - Detail drawer: info pribadi, penempatan, tanggal bergabung, akun user
- Master departemen/jabatan/shift:
  - CRUD sederhana via modal
  - Validasi kode unik.

---

## 7) Halaman Payroll & Slip Gaji
### Layout
- Payroll: layout master-detail (periode → daftar karyawan → detail).

### Meta Information
- Title: “Payroll – HRM”
- Description: “Hitung payroll per periode dan publikasikan slip gaji.”

### Page Structure
1. Picker periode + status periode
2. Daftar payroll runs
3. Detail per karyawan + aksi final/publish

### Sections & Components
- Periode:
  - Dropdown period_code + tombol “Buat Periode” (admin)
  - Badge status (open/locked/published)
- Runs table:
  - Kolom: Karyawan, Gross, Deduction, Net, Status
- Detail:
  - Ringkasan komponen (gross/deduction/net)
  - Tombol “Finalisasi” (mengubah status run)
  - Tombol “Publikasikan Slip” (mengisi payslips.published_at + file_url)
- Halaman /payslips:
  - List slip per periode; karyawan hanya lihat miliknya.

---

## 8) Halaman Pengaturan
### Layout
- Dua kolom: menu setting kiri, konten kanan.

### Meta Information
- Title: “Pengaturan – HRM”
- Description: “Kelola profil, akses, dan konfigurasi aplikasi.”

### Page Structure
1. Profil
2. Keamanan
3. Role & akses (admin)

### Sections & Components
- Profil:
  - Nama, email (read-only bila dari auth), info dasar.
- Keamanan:
  - Ganti password (via Supabase auth)
  - Logout
- Role & akses (admin):
  - Tabel user + role selector (employee/approver/admin)
  - Toggle status aktif/nonaktif.
