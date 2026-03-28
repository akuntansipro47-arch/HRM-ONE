import { useMemo, useState } from 'react'
import { Plus, Upload } from 'lucide-react'

type JobPost = {
  id: string
  title: string
  department: string
  status: 'open' | 'closed'
  createdAt: string
}

type Candidate = {
  id: string
  name: string
  positionApplied: string
  status: 'screening' | 'interview' | 'accepted' | 'rejected'
  interviewAt?: string
  interviewer?: string
  cvFileName?: string
  startDate?: string
  onboardingStatus?: 'selesai' | 'belum'
  checklist: {
    dokumen: boolean
    training: boolean
    orientasi: boolean
  }
}

function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`
}

export default function Recruitment() {
  const [tab, setTab] = useState<'lowongan' | 'kandidat'>('lowongan')
  const [jobs, setJobs] = useState<JobPost[]>([
    { id: 'job_1', title: 'Staff Administrasi', department: 'HR', status: 'open', createdAt: new Date().toISOString() },
  ])
  const [candidates, setCandidates] = useState<Candidate[]>([
    {
      id: 'cand_1',
      name: 'Rina Putri',
      positionApplied: 'Staff Administrasi',
      status: 'screening',
      checklist: { dokumen: false, training: false, orientasi: false },
      onboardingStatus: 'belum',
    },
  ])

  const [jobTitle, setJobTitle] = useState('')
  const [jobDept, setJobDept] = useState('')

  const [candName, setCandName] = useState('')
  const [candPos, setCandPos] = useState('')
  const [candStatus, setCandStatus] = useState<Candidate['status']>('screening')
  const [candInterviewAt, setCandInterviewAt] = useState('')
  const [candInterviewer, setCandInterviewer] = useState('')
  const [candCvFileName, setCandCvFileName] = useState<string | undefined>(undefined)
  const [candStartDate, setCandStartDate] = useState('')

  const orderedJobs = useMemo(() => jobs.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)), [jobs])
  const orderedCandidates = useMemo(() => candidates.slice().sort((a, b) => (a.id < b.id ? 1 : -1)), [candidates])

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Rekrutmen & Onboarding</div>
        <div className="mt-1 text-sm text-zinc-500">Kelola lowongan, screening kandidat, dan checklist onboarding (lokal)</div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('lowongan')}
          className={
            tab === 'lowongan'
              ? 'rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white'
              : 'rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
          }
        >
          Lowongan
        </button>
        <button
          type="button"
          onClick={() => setTab('kandidat')}
          className={
            tab === 'kandidat'
              ? 'rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white'
              : 'rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
          }
        >
          Kandidat & Onboarding
        </button>
      </div>

      {tab === 'lowongan' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-1">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold text-zinc-900">Tambah Lowongan</div>
              <Plus className="h-4 w-4 text-zinc-400" />
            </div>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                const title = jobTitle.trim()
                const department = jobDept.trim()
                if (!title || !department) return
                setJobs((s) => [
                  { id: newId('job'), title, department, status: 'open', createdAt: new Date().toISOString() },
                  ...s,
                ])
                setJobTitle('')
                setJobDept('')
              }}
            >
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Posisi</div>
                <input
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  placeholder="Staff Administrasi"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Departemen</div>
                <input
                  value={jobDept}
                  onChange={(e) => setJobDept(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  placeholder="HR"
                />
              </label>
              <button type="submit" className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                Simpan
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-2">
            <div className="border-b border-zinc-200 px-5 py-4">
              <div className="text-sm font-semibold text-zinc-900">Daftar Lowongan</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                  <tr>
                    <th className="px-5 py-3">Posisi</th>
                    <th className="px-5 py-3">Departemen</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Dibuat</th>
                    <th className="px-5 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orderedJobs.map((j) => (
                    <tr key={j.id} className="border-t border-zinc-100">
                      <td className="px-5 py-3 font-medium text-zinc-900">{j.title}</td>
                      <td className="px-5 py-3 text-zinc-700">{j.department}</td>
                      <td className="px-5 py-3 text-zinc-700">{j.status}</td>
                      <td className="px-5 py-3 text-zinc-700">{new Date(j.createdAt).toLocaleDateString('id-ID')}</td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => setJobs((s) => s.map((x) => (x.id === j.id ? { ...x, status: x.status === 'open' ? 'closed' : 'open' } : x)))}
                          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                        >
                          {j.status === 'open' ? 'Tutup' : 'Buka'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {orderedJobs.length === 0 ? (
                    <tr>
                      <td className="px-5 py-6 text-sm text-zinc-500" colSpan={5}>
                        Belum ada lowongan.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-1">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold text-zinc-900">Tambah Kandidat</div>
              <Plus className="h-4 w-4 text-zinc-400" />
            </div>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                const name = candName.trim()
                const positionApplied = candPos.trim()
                if (!name || !positionApplied) return
                setCandidates((s) => [
                  {
                    id: newId('cand'),
                    name,
                    positionApplied,
                    status: candStatus,
                    interviewAt: candInterviewAt || undefined,
                    interviewer: candInterviewer || undefined,
                    cvFileName: candCvFileName,
                    startDate: candStartDate || undefined,
                    onboardingStatus: 'belum',
                    checklist: { dokumen: false, training: false, orientasi: false },
                  },
                  ...s,
                ])
                setCandName('')
                setCandPos('')
                setCandInterviewAt('')
                setCandInterviewer('')
                setCandCvFileName(undefined)
                setCandStartDate('')
                setCandStatus('screening')
              }}
            >
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Nama Kandidat</div>
                <input
                  value={candName}
                  onChange={(e) => setCandName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  placeholder="Nama lengkap"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Posisi Dilamar</div>
                <input
                  value={candPos}
                  onChange={(e) => setCandPos(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  placeholder="Staff"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Status</div>
                <select
                  value={candStatus}
                  onChange={(e) => setCandStatus(e.target.value as Candidate['status'])}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                >
                  <option value="screening">Screening</option>
                  <option value="interview">Interview</option>
                  <option value="accepted">Diterima</option>
                  <option value="rejected">Ditolak</option>
                </select>
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Jadwal Interview</div>
                <input
                  type="datetime-local"
                  value={candInterviewAt}
                  onChange={(e) => setCandInterviewAt(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Interviewer</div>
                <input
                  value={candInterviewer}
                  onChange={(e) => setCandInterviewer(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  placeholder="Nama interviewer"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Upload CV / Portofolio</div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2">
                  <div className="inline-flex items-center gap-2 text-sm text-zinc-700">
                    <Upload className="h-4 w-4 text-zinc-400" />
                    <span>{candCvFileName ?? 'Tidak ada file'}</span>
                  </div>
                  <input
                    type="file"
                    className="text-xs text-zinc-600"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      setCandCvFileName(f?.name)
                    }}
                  />
                </div>
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Tanggal Mulai Kerja</div>
                <input
                  type="date"
                  value={candStartDate}
                  onChange={(e) => setCandStartDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                />
              </label>
              <button type="submit" className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                Simpan
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-2">
            <div className="border-b border-zinc-200 px-5 py-4">
              <div className="text-sm font-semibold text-zinc-900">Daftar Kandidat</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                  <tr>
                    <th className="px-5 py-3">Nama</th>
                    <th className="px-5 py-3">Posisi Dilamar</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Jadwal Interview</th>
                    <th className="px-5 py-3">Interviewer</th>
                    <th className="px-5 py-3">Checklist Onboarding</th>
                    <th className="px-5 py-3">Status Onboarding</th>
                  </tr>
                </thead>
                <tbody>
                  {orderedCandidates.map((c) => (
                    <tr key={c.id} className="border-t border-zinc-100">
                      <td className="px-5 py-3 font-medium text-zinc-900">{c.name}</td>
                      <td className="px-5 py-3 text-zinc-700">{c.positionApplied}</td>
                      <td className="px-5 py-3 text-zinc-700">{c.status}</td>
                      <td className="px-5 py-3 text-zinc-700">{c.interviewAt ? new Date(c.interviewAt).toLocaleString('id-ID') : '-'}</td>
                      <td className="px-5 py-3 text-zinc-700">{c.interviewer ?? '-'}</td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {(['dokumen', 'training', 'orientasi'] as const).map((k) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() =>
                                setCandidates((s) =>
                                  s.map((x) =>
                                    x.id === c.id
                                      ? { ...x, checklist: { ...x.checklist, [k]: !x.checklist[k] } }
                                      : x,
                                  ),
                                )
                              }
                              className={
                                c.checklist[k]
                                  ? 'rounded-full bg-green-600 px-2 py-1 text-xs font-semibold text-white'
                                  : 'rounded-full border border-zinc-200 bg-white px-2 py-1 text-xs font-semibold text-zinc-700'
                              }
                            >
                              {k}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setCandidates((s) =>
                              s.map((x) =>
                                x.id === c.id
                                  ? {
                                      ...x,
                                      onboardingStatus: x.onboardingStatus === 'selesai' ? 'belum' : 'selesai',
                                    }
                                  : x,
                              ),
                            )
                          }
                          className={
                            c.onboardingStatus === 'selesai'
                              ? 'rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white'
                              : 'rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50'
                          }
                        >
                          {c.onboardingStatus === 'selesai' ? 'Selesai' : 'Belum'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {orderedCandidates.length === 0 ? (
                    <tr>
                      <td className="px-5 py-6 text-sm text-zinc-500" colSpan={7}>
                        Belum ada kandidat.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

