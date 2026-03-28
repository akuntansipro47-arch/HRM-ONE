## 1. Product Overview
Aplikasi HRM berbasis web (PWA) untuk mengelola data karyawan dan proses HR harian (absensi, pengajuan, approval, payroll) dalam satu portal.
Membantu karyawan self-service dan membantu HR/atasan memproses administrasi dengan alur persetujuan yang jelas.

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Karyawan | Akun dibuat/diundang oleh Admin HR | Absen (check-in/out), ajukan cuti/izin/lembur, lihat status pengajuan, lihat slip gaji, kelola profil sendiri |
| Approver (Atasan/Leader) | Akun dibuat/diundang oleh Admin HR | Semua hak Karyawan + menyetujui/menolak pengajuan bawahan, melihat ringkasan tim |
| Admin HR | Akun dibuat oleh pemilik sistem | Kelola master data (karyawan/departemen/jabatan/shift), konfigurasi aturan, kelola payroll, laporan, manajemen user & role |

### 2.2 Feature Module
Kebutuhan aplikasi terdiri dari halaman utama berikut:
1. **Login**: autentikasi pengguna, lupa password.
2. **Dashboard**: ringkasan cepat (hari ini), shortcut tindakan (absen, ajukan), notifikasi status.
3. **Absensi**: check-in/out, riwayat absensi, koreksi/permohonan perubahan (jika ada pada flow).
4. **Pengajuan (Cuti/Izin/Lembur)**: buat pengajuan, unggah lampiran (opsional), pantau status.
5. **Approval**: daftar pengajuan masuk, detail pengajuan, setujui/tolak dengan catatan.
6. **Data Karyawan & Master**: direktori karyawan, detail karyawan, departemen/jabatan/shift (sesuai struktur yang diberikan).
7. **Payroll & Slip Gaji**: proses payroll periode, publikasi slip gaji, riwayat slip.
8. **Pengaturan**: profil, pengaturan organisasi/aturan HR, manajemen akun & role.

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Login | Form login | Masuk menggunakan email/username + password; tampilkan error validasi; dukung reset password. |
| Dashboard | Ringkasan | Menampilkan ringkasan absensi hari ini, sisa cuti, pengajuan terbaru, dan notifikasi. |
| Dashboard | Shortcut aksi | Memulai check-in/out dan membuat pengajuan dari tombol cepat. |
| Absensi | Check-in/out | Mencatat waktu masuk/keluar sesuai aturan shift; menampilkan status (sudah/ belum). |
| Absensi | Riwayat absensi | Menampilkan daftar absensi per tanggal/periode; filter periode; lihat detail. |
| Pengajuan | Buat pengajuan | Membuat pengajuan cuti/izin/lembur dengan tanggal, durasi/jam, alasan, dan lampiran bila dibutuhkan. |
| Pengajuan | Status pengajuan | Melihat status (draft/menunggu/diterima/ditolak) dan riwayat keputusan. |
| Approval | Inbox approval | Menampilkan daftar pengajuan yang perlu diproses; pencarian/filter. |
| Approval | Keputusan | Menyetujui/menolak pengajuan; menambahkan catatan; memicu notifikasi ke pemohon. |
| Data Karyawan & Master | Direktori karyawan | Menampilkan daftar karyawan; filter (departemen/jabatan/status); akses detail. |
| Data Karyawan & Master | Detail & pengelolaan | Membuat/mengubah data karyawan, penempatan (departemen/jabatan), shift, status aktif/nonaktif sesuai kebutuhan. |
| Payroll & Slip Gaji | Proses payroll | Menghitung payroll per periode berdasarkan data dasar yang tersedia pada struktur DB; kunci periode setelah final. |
| Payroll & Slip Gaji | Slip gaji | Mempublikasikan dan menampilkan slip gaji per karyawan; unduh/lihat detail. |
| Pengaturan | Profil & akun | Mengubah data profil dasar; ganti password; preferensi notifikasi. |
| Pengaturan | Aturan & akses | Mengelola role/permission dan pengaturan organisasi (master/aturan) sesuai flow yang diberikan. |

## 3. Core Process
**Alur Karyawan**: Login → lihat Dashboard → (A) lakukan check-in/out di Absensi atau (B) buat pengajuan cuti/izin/lembur → pantau status pengajuan → menerima notifikasi ketika diproses → melihat slip gaji ketika payroll dipublikasikan.

**Alur Approver (Atasan)**: Login → Dashboard → buka Approval → lihat detail pengajuan → setujui/tolak + catatan → sistem memperbarui status dan mengirim notifikasi ke pemohon.

**Alur Admin HR**: Login → kelola master data (karyawan/departemen/jabatan/shift) → pantau absensi & pengajuan → jalankan payroll per periode → publikasikan slip gaji → kelola user/role dan pengaturan.

```mermaid
graph TD
  A["Login"] --> B["Dashboard"]
  B --> C["Absensi"]
  B --> D["Pengajuan (Cuti/Izin/Lembur)"]
  B --> E["Approval"]
  B --> F["Data Karyawan & Master"]
  B --> G["Payroll & Slip Gaji"]
  B --> H["Pengaturan"]
  D --> E
  E --> B
  C --> B
  G --> B
  F --> B
  H --> B
```