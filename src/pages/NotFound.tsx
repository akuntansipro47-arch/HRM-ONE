import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
      <div className="text-lg font-semibold text-zinc-900">Halaman tidak ditemukan</div>
      <div className="mt-2 text-sm text-zinc-500">URL yang kamu buka tidak tersedia.</div>
      <Link
        to="/"
        className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  )
}

