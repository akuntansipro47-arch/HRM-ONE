import { useState } from 'react'
import { CalendarDays, Clock, MapPin, Plus, Upload } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useHrmStore } from '@/stores/hrmStore'
import { todayIsoDate } from '@/mock/mockData'
import type { AttendanceStatus } from '@/types/hrm'

function timeToIso(date: string, time: string) {
  if (!date || !time) return undefined
  const [hh, mm] = time.split(':')
  if (!hh || !mm) return undefined
  const d = new Date(`${date}T${hh.padStart(2, '0')}:${mm.padStart(2, '0')}:00`)
  return d.toISOString()
}

export default function Attendance() {
  const user = useAuthStore((s) => s.user)
  const attendanceLogs = useHrmStore((s) => s.attendanceLogs)
  const checkIn = useHrmStore((s) => s.checkIn)
  const checkOut = useHrmStore((s) => s.checkOut)
  const inputManualAttendance = useHrmStore((s) => s.inputManualAttendance)

  const [tab, setTab] = useState<'rekap' | 'input' | 'lembur'>('rekap')

  const [tanggal, setTanggal] = useState(todayIsoDate())
  const [jamMasuk, setJamMasuk] = useState('08:00')
  const [jamPulang, setJamPulang] = useState('17:00')
  const [status, setStatus] = useState<AttendanceStatus>('hadir')
  const [keterangan, setKeterangan] = useState('')
  const [proofFileName, setProofFileName] = useState<string | undefined>(undefined)
  const [lokasi, setLokasi] = useState('')
  const [statusLembur, setStatusLembur] = useState(false)

  const today = todayIsoDate()
  const employeeId = user?.employeeId ?? ''
  const todayLog = attendanceLogs.find((l) => l.employeeId === employeeId && l.workDate === today)
  const canCheckIn = !!employeeId && !todayLog?.checkInAt
  const canCheckOut = !!employeeId && !!todayLog?.checkInAt && !todayLog?.checkOutAt

  const myLogs = attendanceLogs
    .filter((l) => l.employeeId === employeeId)
    .slice()
    .sort((a, b) => (a.workDate < b.workDate ? 1 : -1))

  const lemburLogs = myLogs.filter((l) => l.statusLembur)

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Absensi & Kehadiran</div>
        <div className="mt-1 text-sm text-zinc-500">Rekap, input manual, dan lembur (lokal)</div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('rekap')}
          className={
            tab === 'rekap'
              ? 'rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white'
              : 'rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
          }
        >
          Rekap Absensi
        </button>
        <button
          type="button"
          onClick={() => setTab('input')}
          className={
            tab === 'input'
              ? 'rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white'
              : 'rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
          }
        >
          Input Manual
        </button>
        <button
          type="button"
          onClick={() => setTab('lembur')}
          className={
            tab === 'lembur'
              ? 'rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white'
              : 'rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
          }
        >
          Lembur
        </button>
      </div>

      {tab === 'rekap' ? (
        <>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <CalendarDays className="h-4 w-4 text-zinc-400" />
                  Hari Ini ({today})
                </div>
                <div className="mt-2 grid gap-2 text-sm text-zinc-700">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-zinc-400" />
                    Jam Masuk: {todayLog?.checkInAt ? new Date(todayLog.checkInAt).toLocaleTimeString('id-ID') : '-'}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-zinc-400" />
                    Jam Pulang: {todayLog?.checkOutAt ? new Date(todayLog.checkOutAt).toLocaleTimeString('id-ID') : '-'}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-zinc-400" />
                    Lokasi: {todayLog?.lokasi ?? '-'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => checkIn(employeeId)}
                  disabled={!canCheckIn}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Check-in
                </button>
                <button
                  type="button"
                  onClick={() => checkOut(employeeId)}
                  disabled={!canCheckOut}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Check-out
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="border-b border-zinc-200 px-5 py-4">
              <div className="text-sm font-semibold text-zinc-900">Rekap Absensi</div>
              <div className="mt-1 text-xs text-zinc-500">Tabel view (data saya)</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                  <tr>
                    <th className="px-5 py-3">Tanggal</th>
                    <th className="px-5 py-3">Jam Masuk</th>
                    <th className="px-5 py-3">Jam Pulang</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Keterangan</th>
                    <th className="px-5 py-3">Bukti</th>
                    <th className="px-5 py-3">Lokasi</th>
                    <th className="px-5 py-3">Total Jam Kerja</th>
                    <th className="px-5 py-3">Lembur</th>
                    <th className="px-5 py-3">Sumber</th>
                  </tr>
                </thead>
                <tbody>
                  {myLogs.slice(0, 30).map((l) => (
                    <tr key={l.id} className="border-t border-zinc-100">
                      <td className="px-5 py-3 font-medium text-zinc-900">{l.workDate}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.checkInAt ? new Date(l.checkInAt).toLocaleTimeString('id-ID') : '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.checkOutAt ? new Date(l.checkOutAt).toLocaleTimeString('id-ID') : '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.status}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.keterangan ?? '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.proofFileName ?? '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.lokasi ?? '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.totalJamKerja ?? '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.statusLembur ? 'Ya' : 'Tidak'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.source}</td>
                    </tr>
                  ))}
                  {myLogs.length === 0 ? (
                    <tr>
                      <td className="px-5 py-6 text-sm text-zinc-500" colSpan={10}>
                        Belum ada riwayat absensi.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}

      {tab === 'input' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-1">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold text-zinc-900">Input Manual</div>
              <Plus className="h-4 w-4 text-zinc-400" />
            </div>

            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (!employeeId) return
                const checkInAt = timeToIso(tanggal, jamMasuk)
                const checkOutAt = timeToIso(tanggal, jamPulang)
                const totalJamKerja =
                  checkInAt && checkOutAt
                    ? Math.round(((new Date(checkOutAt).getTime() - new Date(checkInAt).getTime()) / 36e5) * 100) / 100
                    : undefined
                inputManualAttendance({
                  employeeId,
                  workDate: tanggal,
                  checkInAt,
                  checkOutAt,
                  status,
                  keterangan: keterangan.trim() || undefined,
                  proofFileName,
                  lokasi: lokasi.trim() || undefined,
                  totalJamKerja: totalJamKerja && totalJamKerja > 0 ? totalJamKerja : undefined,
                  statusLembur,
                  source: 'manual',
                })
                setKeterangan('')
                setProofFileName(undefined)
                setLokasi('')
                setStatusLembur(false)
              }}
            >
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Tanggal</div>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                />
              </label>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1">
                <label className="block">
                  <div className="mb-1 text-xs font-medium text-zinc-600">Jam Masuk</div>
                  <input
                    type="time"
                    value={jamMasuk}
                    onChange={(e) => setJamMasuk(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  />
                </label>
                <label className="block">
                  <div className="mb-1 text-xs font-medium text-zinc-600">Jam Pulang</div>
                  <input
                    type="time"
                    value={jamPulang}
                    onChange={(e) => setJamPulang(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  />
                </label>
              </div>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Status</div>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AttendanceStatus)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                >
                  <option value="hadir">Hadir</option>
                  <option value="izin">Izin</option>
                  <option value="sakit">Sakit</option>
                  <option value="cuti">Cuti</option>
                  <option value="alpha">Alpha</option>
                </select>
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Keterangan</div>
                <textarea
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="h-24 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Upload Bukti (jika izin/sakit)</div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2">
                  <div className="inline-flex items-center gap-2 text-sm text-zinc-700">
                    <Upload className="h-4 w-4 text-zinc-400" />
                    <span>{proofFileName ?? 'Tidak ada file'}</span>
                  </div>
                  <input
                    type="file"
                    className="text-xs text-zinc-600"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      setProofFileName(f?.name)
                    }}
                  />
                </div>
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Lokasi (GPS / Device ID)</div>
                <input
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  placeholder="-6.2,106.8 / DEVICE-001"
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2">
                <div className="text-sm font-medium text-zinc-900">Status Lembur</div>
                <input type="checkbox" checked={statusLembur} onChange={(e) => setStatusLembur(e.target.checked)} />
              </label>
              <button type="submit" className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                Simpan
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-2">
            <div className="border-b border-zinc-200 px-5 py-4">
              <div className="text-sm font-semibold text-zinc-900">Riwayat Terbaru</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                  <tr>
                    <th className="px-5 py-3">Tanggal</th>
                    <th className="px-5 py-3">Jam Masuk</th>
                    <th className="px-5 py-3">Jam Pulang</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Lokasi</th>
                    <th className="px-5 py-3">Total Jam</th>
                    <th className="px-5 py-3">Sumber</th>
                  </tr>
                </thead>
                <tbody>
                  {myLogs.slice(0, 20).map((l) => (
                    <tr key={l.id} className="border-t border-zinc-100">
                      <td className="px-5 py-3 font-medium text-zinc-900">{l.workDate}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.checkInAt ? new Date(l.checkInAt).toLocaleTimeString('id-ID') : '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.checkOutAt ? new Date(l.checkOutAt).toLocaleTimeString('id-ID') : '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.status}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.lokasi ?? '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.totalJamKerja ?? '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{l.source}</td>
                    </tr>
                  ))}
                  {myLogs.length === 0 ? (
                    <tr>
                      <td className="px-5 py-6 text-sm text-zinc-500" colSpan={7}>
                        Belum ada riwayat.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'lembur' ? (
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="border-b border-zinc-200 px-5 py-4">
            <div className="text-sm font-semibold text-zinc-900">Lembur</div>
            <div className="mt-1 text-xs text-zinc-500">Mengambil data dari absensi yang ditandai lembur (Ya)</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                <tr>
                  <th className="px-5 py-3">Tanggal</th>
                  <th className="px-5 py-3">Jam Masuk</th>
                  <th className="px-5 py-3">Jam Pulang</th>
                  <th className="px-5 py-3">Total Jam</th>
                  <th className="px-5 py-3">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {lemburLogs.map((l) => (
                  <tr key={l.id} className="border-t border-zinc-100">
                    <td className="px-5 py-3 font-medium text-zinc-900">{l.workDate}</td>
                    <td className="px-5 py-3 text-zinc-700">{l.checkInAt ? new Date(l.checkInAt).toLocaleTimeString('id-ID') : '-'}</td>
                    <td className="px-5 py-3 text-zinc-700">{l.checkOutAt ? new Date(l.checkOutAt).toLocaleTimeString('id-ID') : '-'}</td>
                    <td className="px-5 py-3 text-zinc-700">{l.totalJamKerja ?? '-'}</td>
                    <td className="px-5 py-3 text-zinc-700">{l.keterangan ?? '-'}</td>
                  </tr>
                ))}
                {lemburLogs.length === 0 ? (
                  <tr>
                    <td className="px-5 py-6 text-sm text-zinc-500" colSpan={5}>
                      Belum ada data lembur.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  )
}
