import { useMemo, useState } from 'react'
import { Plus, Search, Upload } from 'lucide-react'
import { useHrmStore } from '@/stores/hrmStore'
import type { Employee, JenisDokumenKaryawan, StatusKontrak } from '@/types/hrm'

function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`
}

function nextEmployeeNo(existing: Employee[]) {
  const nums = existing
    .map((e) => Number(e.employeeNo.replace(/[^0-9]/g, '')))
    .filter((n) => Number.isFinite(n))
  const max = nums.length ? Math.max(...nums) : 0
  return `EMP-${String(max + 1).padStart(4, '0')}`
}

export default function Employees() {
  const employees = useHrmStore((s) => s.employees)
  const dokumenKaryawan = useHrmStore((s) => s.dokumenKaryawan)
  const riwayatKaryawan = useHrmStore((s) => s.riwayatKaryawan)
  const upsertEmployee = useHrmStore((s) => s.upsertEmployee)
  const setEmployeeStatusAktif = useHrmStore((s) => s.setEmployeeStatusAktif)
  const addDokumenKaryawan = useHrmStore((s) => s.addDokumenKaryawan)
  const addRiwayatKaryawan = useHrmStore((s) => s.addRiwayatKaryawan)
  const [q, setQ] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(employees[0]?.id ?? null)
  const [tab, setTab] = useState<'data' | 'dokumen' | 'riwayat' | 'edit'>('data')

  const rows = useMemo(() => {
    const qq = q.trim().toLowerCase()
    if (!qq) return employees
    return employees.filter(
      (e) =>
        e.fullName.toLowerCase().includes(qq) ||
        e.employeeNo.toLowerCase().includes(qq) ||
        e.nik.toLowerCase().includes(qq) ||
        e.department.toLowerCase().includes(qq) ||
        e.position.toLowerCase().includes(qq),
    )
  }, [employees, q])

  const selected = employees.find((e) => e.id === selectedId) ?? null

  const [form, setForm] = useState<Employee | null>(selected)

  const selectedDocs = useMemo(
    () => (selected ? dokumenKaryawan.filter((d) => d.employeeId === selected.id) : []),
    [dokumenKaryawan, selected],
  )
  const selectedHistory = useMemo(
    () => (selected ? riwayatKaryawan.filter((h) => h.employeeId === selected.id) : []),
    [riwayatKaryawan, selected],
  )

  const [docJenis, setDocJenis] = useState<JenisDokumenKaryawan>('ktp')
  const [docFileName, setDocFileName] = useState<string | undefined>(undefined)

  const [histJenis, setHistJenis] = useState<'mutasi' | 'promosi' | 'resign'>('mutasi')
  const [histDariDept, setHistDariDept] = useState('')
  const [histKeDept, setHistKeDept] = useState('')
  const [histDariJab, setHistDariJab] = useState('')
  const [histKeJab, setHistKeJab] = useState('')
  const [histTanggal, setHistTanggal] = useState('')
  const [histCatatan, setHistCatatan] = useState('')

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Data Karyawan</div>
        <div className="mt-1 text-sm text-zinc-500">Input & update data karyawan, dokumen, dan status (lokal)</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-1">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
            <div className="text-sm font-semibold text-zinc-900">Direktori</div>
            <button
              type="button"
              onClick={() => {
                const next: Employee = {
                  id: newId('emp'),
                  employeeNo: nextEmployeeNo(employees),
                  fullName: '',
                  nik: '',
                  position: '',
                  department: '',
                  joinDate: '',
                  statusKontrak: 'pkwt',
                  contractEndDate: '',
                  phone: '',
                  email: '',
                  address: '',
                  education: '',
                  statusAktif: 'aktif',
                  shift: 'Office',
                }
                setSelectedId(next.id)
                setForm(next)
                setTab('edit')
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </button>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full bg-transparent text-sm text-zinc-900 outline-none"
                placeholder="Cari nama / NIK / nomor / departemen"
              />
            </div>

            <div className="mt-3 max-h-[520px] overflow-auto">
              <div className="space-y-2">
                {rows.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(e.id)
                      setForm(e)
                      setTab('data')
                    }}
                    className={
                      [
                        'w-full rounded-xl border px-3 py-3 text-left transition',
                        e.id === selectedId ? 'border-blue-600 bg-blue-50' : 'border-zinc-200 bg-white hover:bg-zinc-50',
                      ].join(' ')
                    }
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-semibold text-zinc-900">{e.fullName || '—'}</div>
                      <div className="text-xs font-semibold text-zinc-700">{e.statusAktif}</div>
                    </div>
                    <div className="mt-1 text-xs text-zinc-500">
                      {e.employeeNo} • {e.department || '-'} • {e.position || '-'}
                    </div>
                  </button>
                ))}
                {rows.length === 0 ? <div className="px-2 py-6 text-sm text-zinc-500">Tidak ada hasil.</div> : null}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-zinc-200 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-zinc-900">Detail Karyawan</div>
                <div className="mt-1 text-xs text-zinc-500">Tab: Data Pribadi, Dokumen, Riwayat Mutasi/Promosi, Edit</div>
              </div>
              {selected ? (
                <button
                  type="button"
                  onClick={() => setEmployeeStatusAktif(selected.id, selected.statusAktif === 'aktif' ? 'nonaktif' : 'aktif')}
                  className={
                    selected.statusAktif === 'aktif'
                      ? 'rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
                      : 'rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700'
                  }
                >
                  {selected.statusAktif === 'aktif' ? 'Set Nonaktif' : 'Aktifkan'}
                </button>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {([
                ['data', 'Data Pribadi'],
                ['dokumen', 'Dokumen'],
                ['riwayat', 'Riwayat'],
                ['edit', 'Edit'],
              ] as const).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setTab(k)
                    if (k === 'edit') setForm(selected)
                  }}
                  className={
                    tab === k
                      ? 'rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white'
                      : 'rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5">
            {!selected && tab !== 'edit' ? <div className="text-sm text-zinc-500">Pilih karyawan untuk melihat detail.</div> : null}

            {selected && tab === 'data' ? (
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Nama Lengkap</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.fullName || '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">NIK / ID Karyawan</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.nik || '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Jabatan</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.position || '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Departemen</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.department || '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Tanggal Masuk</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.joinDate || '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Status Kontrak</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.statusKontrak}</div>
                  {selected.contractEndDate ? <div className="mt-1 text-xs text-zinc-500">Berakhir: {selected.contractEndDate}</div> : null}
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Kontak</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.phone || '-'}</div>
                  <div className="mt-1 text-xs text-zinc-500">{selected.email || '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Alamat</div>
                  <div className="mt-1 text-sm text-zinc-800">{selected.address || '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Pendidikan Terakhir</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.education || '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Status Aktif</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.statusAktif}</div>
                </div>
              </div>
            ) : null}

            {selected && tab === 'dokumen' ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
                  Upload dokumen (KTP, NPWP, CV, Kontrak) disimpan sebagai metadata lokal.
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Jenis Dokumen</div>
                    <select
                      value={docJenis}
                      onChange={(e) => setDocJenis(e.target.value as JenisDokumenKaryawan)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    >
                      <option value="ktp">KTP</option>
                      <option value="npwp">NPWP</option>
                      <option value="cv">CV</option>
                      <option value="kontrak">Kontrak</option>
                      <option value="lainnya">Lainnya</option>
                    </select>
                  </label>
                  <label className="block md:col-span-2">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Upload Dokumen</div>
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2">
                      <div className="inline-flex items-center gap-2 text-sm text-zinc-700">
                        <Upload className="h-4 w-4 text-zinc-400" />
                        <span>{docFileName ?? 'Tidak ada file'}</span>
                      </div>
                      <input
                        type="file"
                        className="text-xs text-zinc-600"
                        onChange={(e) => {
                          const f = e.target.files?.[0]
                          setDocFileName(f?.name)
                        }}
                      />
                    </div>
                  </label>
                </div>
                <button
                  type="button"
                  disabled={!docFileName}
                  onClick={() => {
                    if (!docFileName) return
                    addDokumenKaryawan({ employeeId: selected.id, jenis: docJenis, fileName: docFileName })
                    setDocFileName(undefined)
                  }}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Simpan Dokumen
                </button>

                <div className="overflow-x-auto rounded-2xl border border-zinc-200">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                      <tr>
                        <th className="px-5 py-3">Jenis</th>
                        <th className="px-5 py-3">File</th>
                        <th className="px-5 py-3">Upload</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedDocs.map((d) => (
                        <tr key={d.id} className="border-t border-zinc-100">
                          <td className="px-5 py-3 font-medium text-zinc-900">{d.jenis}</td>
                          <td className="px-5 py-3 text-zinc-700">{d.fileName}</td>
                          <td className="px-5 py-3 text-zinc-700">{new Date(d.uploadedAt).toLocaleString('id-ID')}</td>
                        </tr>
                      ))}
                      {selectedDocs.length === 0 ? (
                        <tr>
                          <td className="px-5 py-6 text-sm text-zinc-500" colSpan={3}>
                            Belum ada dokumen.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {selected && tab === 'riwayat' ? (
              <div className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Jenis</div>
                    <select
                      value={histJenis}
                      onChange={(e) => setHistJenis(e.target.value as typeof histJenis)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    >
                      <option value="mutasi">Mutasi</option>
                      <option value="promosi">Promosi</option>
                      <option value="resign">Resign</option>
                    </select>
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Tanggal Efektif</div>
                    <input
                      type="date"
                      value={histTanggal}
                      onChange={(e) => setHistTanggal(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Dari Departemen</div>
                    <input
                      value={histDariDept}
                      onChange={(e) => setHistDariDept(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Ke Departemen</div>
                    <input
                      value={histKeDept}
                      onChange={(e) => setHistKeDept(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Dari Jabatan</div>
                    <input
                      value={histDariJab}
                      onChange={(e) => setHistDariJab(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Ke Jabatan</div>
                    <input
                      value={histKeJab}
                      onChange={(e) => setHistKeJab(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                </div>
                <label className="block">
                  <div className="mb-1 text-xs font-medium text-zinc-600">Catatan</div>
                  <textarea
                    value={histCatatan}
                    onChange={(e) => setHistCatatan(e.target.value)}
                    className="h-24 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  />
                </label>
                <button
                  type="button"
                  disabled={!histTanggal}
                  onClick={() => {
                    if (!histTanggal) return
                    addRiwayatKaryawan({
                      employeeId: selected.id,
                      jenis: histJenis,
                      dariDepartemen: histDariDept || undefined,
                      keDepartemen: histKeDept || undefined,
                      dariJabatan: histDariJab || undefined,
                      keJabatan: histKeJab || undefined,
                      tanggalEfektif: histTanggal,
                      catatan: histCatatan.trim() || undefined,
                    })
                    setHistTanggal('')
                    setHistDariDept('')
                    setHistKeDept('')
                    setHistDariJab('')
                    setHistKeJab('')
                    setHistCatatan('')
                    setHistJenis('mutasi')
                  }}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Simpan Riwayat
                </button>

                <div className="overflow-x-auto rounded-2xl border border-zinc-200">
                  <table className="w-full min-w-[860px] text-left text-sm">
                    <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                      <tr>
                        <th className="px-5 py-3">Jenis</th>
                        <th className="px-5 py-3">Tanggal Efektif</th>
                        <th className="px-5 py-3">Departemen</th>
                        <th className="px-5 py-3">Jabatan</th>
                        <th className="px-5 py-3">Catatan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedHistory
                        .slice()
                        .sort((a, b) => (a.tanggalEfektif < b.tanggalEfektif ? 1 : -1))
                        .map((h) => (
                          <tr key={h.id} className="border-t border-zinc-100">
                            <td className="px-5 py-3 font-medium text-zinc-900">{h.jenis}</td>
                            <td className="px-5 py-3 text-zinc-700">{h.tanggalEfektif}</td>
                            <td className="px-5 py-3 text-zinc-700">{h.dariDepartemen ?? '-'} → {h.keDepartemen ?? '-'}</td>
                            <td className="px-5 py-3 text-zinc-700">{h.dariJabatan ?? '-'} → {h.keJabatan ?? '-'}</td>
                            <td className="px-5 py-3 text-zinc-700">{h.catatan ?? '-'}</td>
                          </tr>
                        ))}
                      {selectedHistory.length === 0 ? (
                        <tr>
                          <td className="px-5 py-6 text-sm text-zinc-500" colSpan={5}>
                            Belum ada riwayat.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {tab === 'edit' ? (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!form) return
                  upsertEmployee(form)
                  setTab('data')
                }}
              >
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Nama Lengkap</div>
                    <input
                      value={form?.fullName ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, fullName: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">NIK / ID Karyawan</div>
                    <input
                      value={form?.nik ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, nik: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Jabatan</div>
                    <input
                      value={form?.position ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, position: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Departemen</div>
                    <input
                      value={form?.department ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, department: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Tanggal Masuk</div>
                    <input
                      type="date"
                      value={form?.joinDate ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, joinDate: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Status Kontrak</div>
                    <select
                      value={(form?.statusKontrak ?? 'pkwt') as StatusKontrak}
                      onChange={(e) => setForm((s) => (s ? { ...s, statusKontrak: e.target.value as StatusKontrak } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    >
                      <option value="tetap">Tetap</option>
                      <option value="pkwt">PKWT</option>
                      <option value="magang">Magang</option>
                    </select>
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Kontrak Berakhir</div>
                    <input
                      type="date"
                      value={form?.contractEndDate ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, contractEndDate: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Nomor HP</div>
                    <input
                      value={form?.phone ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, phone: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Email</div>
                    <input
                      value={form?.email ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, email: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block md:col-span-2">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Alamat</div>
                    <input
                      value={form?.address ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, address: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Pendidikan Terakhir</div>
                    <input
                      value={form?.education ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, education: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Shift</div>
                    <input
                      value={form?.shift ?? ''}
                      onChange={(e) => setForm((s) => (s ? { ...s, shift: e.target.value } : s))}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                </div>
                <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                  Simpan
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
