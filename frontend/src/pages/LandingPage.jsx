import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BellRing,
  Briefcase,
  CalendarClock,
  ClipboardCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import useApi from '../hooks/useApi'
import useReveal from '../hooks/useReveal'
import { publicService } from '../services/publicService'
import { buttonClasses } from '../components/ui/Button'
import { LowonganStatusBadge } from '../components/ui/Badge'
import { formatDate, formatNumber } from '../utils/format'

const TAHAPAN = [
  {
    title: 'Publikasi lowongan',
    text: 'Admin membuka posisi asisten dosen beserta periode, kuota, dan persyaratan.',
    icon: Briefcase,
  },
  {
    title: 'Pendaftaran mahasiswa',
    text: 'Mahasiswa memilih lowongan dan mengunggah dokumen pendukung secara online.',
    icon: FileText,
  },
  {
    title: 'Verifikasi administrasi',
    text: 'Admin memeriksa kelengkapan berkas dan menetapkan status pendaftaran.',
    icon: FileCheck2,
  },
  {
    title: 'Penjadwalan seleksi',
    text: 'Jadwal seleksi dibuat dan dosen penilai ditugaskan pada lowongan.',
    icon: CalendarClock,
  },
  {
    title: 'Penilaian dosen',
    text: 'Dosen menilai calon pada empat kriteria dan memberikan rekomendasi.',
    icon: ClipboardCheck,
  },
  {
    title: 'Pengumuman hasil',
    text: 'Admin mempublikasikan hasil akhir yang dapat dilihat setiap pendaftar.',
    icon: Award,
  },
]

const KONTEKS = [
  {
    title: 'Satu catatan untuk setiap tahap',
    text: 'Status pendaftaran, berkas, jadwal, dan nilai tersimpan dalam satu riwayat yang dapat ditelusuri.',
  },
  {
    title: 'Peran yang jelas',
    text: 'Mahasiswa memantau progres, admin mengelola alur, dosen fokus pada penilaian kandidat.',
  },
  {
    title: 'Hasil tidak ditampilkan lebih awal',
    text: 'Nilai akhir tetap tertutup sampai pengumuman resmi dipublikasikan oleh admin.',
  },
  {
    title: 'Data yang bisa dipertanggungjawabkan',
    text: 'Setiap perubahan status tercatat, sehingga keputusan seleksi memiliki jejak yang jelas.',
  },
]

const KEMAMPUAN = [
  {
    title: 'Dashboard sesuai peran',
    text: 'Ringkasan kerja mahasiswa, admin, dan dosen disusun berdasarkan tugas masing-masing.',
    icon: LayoutDashboard,
  },
  {
    title: 'Akses dan dokumen aman',
    text: 'JWT, hashing kata sandi, pembatasan peran, serta berkas tersimpan di lokasi privat.',
    icon: ShieldCheck,
  },
  {
    title: 'Notifikasi status',
    text: 'Pendaftar menerima kabar ketika berkas diverifikasi atau hasil diumumkan.',
    icon: BellRing,
  },
  {
    title: 'Penilaian terstruktur',
    text: 'Nilai akademik, teknis, komunikasi, dan sikap dirangkum dalam satu rekomendasi.',
    icon: UserCheck,
  },
  {
    title: 'Pencarian dan laporan',
    text: 'Filter, pagination, dan ekspor laporan membantu admin meninjau rekrutmen.',
    icon: Search,
  },
  {
    title: 'Nyaman di layar kecil',
    text: 'Tabel, formulir, dan navigasi tetap dapat digunakan pada ponsel.',
    icon: Users,
  },
]

function SectionIntro({ eyebrow, title, text, action, wide = false }) {
  return (
    <div className={wide ? '' : 'mx-auto max-w-2xl'}>
      <div className="flex items-center gap-2">
        <span className="h-3 w-0.5 bg-brand-600" aria-hidden="true" />
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <h2 className="section-title mt-3">{title}</h2>
      {text && <p className="section-lead">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

function RecruitmentPanel({ lowongan, stats }) {
  const items = lowongan.slice(0, 2)
  return (
    <div className="bg-navy-800 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 px-5 py-4 sm:px-6">
        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.18em] text-brand-300">
            Peta rekrutmen
          </p>
          <p className="mt-1 text-sm font-medium">Satu alur dari lowongan hingga hasil</p>
        </div>
        <span className="rounded border border-white/20 px-2 py-1 text-2xs font-medium text-slate-200">
          Data langsung
        </span>
      </div>

      <div className="px-5 py-5 sm:px-6">
        <p className="mb-3 text-2xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          Tahapan yang tercatat di sistem
        </p>
        <ol className="divide-y divide-white/10 border-y border-white/10">
          {TAHAPAN.map((step, index) => (
            <li key={step.title} className="flex items-center gap-3 py-2.5">
              <span className="w-6 shrink-0 font-mono text-xs text-brand-300">
                {String(index + 1).padStart(2, '0')}
              </span>
              <step.icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-sm text-slate-100">{step.title}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </div>

      <div className="border-t border-white/15 px-5 py-5 sm:px-6">
        <p className="mb-3 text-2xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          Lowongan terbaru
        </p>
        {items.length > 0 ? (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{item.judul}</p>
                  <p className="mt-0.5 truncate text-xs text-slate-300">
                    {item.program_studi} · {item.kuota} kuota
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-brand-300">
                  {item.status === 'aktif' ? 'Dibuka' : item.status}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-300">Belum ada lowongan aktif saat ini.</p>
        )}

        <div className="mt-5 grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-4">
          {[
            { label: 'Lowongan', value: stats?.lowongan_aktif ?? 0 },
            { label: 'Pendaftar', value: stats?.total_pendaftar ?? 0 },
            { label: 'Mahasiswa', value: stats?.total_mahasiswa ?? 0 },
          ].map((item) => (
            <div key={item.label} className="px-2 first:pl-0">
              <p className="text-lg font-semibold leading-none text-white">
                {formatNumber(item.value)}
              </p>
              <p className="mt-1.5 truncate text-2xs uppercase tracking-wide text-slate-300">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  useReveal()
  const { user, loading } = useAuth()
  const { data: stats } = useApi(() => publicService.statistik(), [])
  const { data: lowonganData } = useApi(
    () => publicService.lowongan({ per_page: 3 }),
    [],
  )
  const lowongan = lowonganData?.items || []

  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 lg:px-8 lg:py-16">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-0.5 bg-brand-600" aria-hidden="true" />
              <span className="eyebrow">Sistem rekrutmen asisten dosen</span>
            </div>
            <h1 className="mt-5 text-[2rem] font-semibold leading-[1.08] tracking-[-0.04em] text-slate-900 sm:text-[2.75rem] lg:text-[3.25rem]">
              Rekrutmen asisten dosen yang{' '}
              <span className="break-words text-brand-600">jelas dan dapat dipertanggungjawabkan.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              SIRAD menyatukan publikasi lowongan, pendaftaran, verifikasi berkas,
              penilaian dosen, dan pengumuman hasil dalam satu alur kerja kampus.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {!loading && user ? (
                <Link to={`/${user.role}`} className={buttonClasses({ size: 'lg' })}>
                  <LayoutDashboard className="h-4 w-4" />
                  Buka Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/lowongan" className={buttonClasses({ size: 'lg' })}>
                    Lihat Lowongan
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/register"
                    className={buttonClasses({ variant: 'secondary', size: 'lg' })}
                  >
                    Daftar sebagai Mahasiswa
                  </Link>
                </>
              )}
            </div>
            <div className="mt-9 grid max-w-lg grid-cols-3 border-t border-slate-200 pt-5">
              {[
                { label: 'Lowongan aktif', value: stats?.lowongan_aktif ?? 0 },
                { label: 'Total pendaftar', value: stats?.total_pendaftar ?? 0 },
                { label: 'Mahasiswa', value: stats?.total_mahasiswa ?? 0 },
              ].map((item) => (
                <div key={item.label} className="px-3 first:pl-0">
                  <p className="text-xl font-semibold leading-none text-slate-900">
                    {formatNumber(item.value)}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="reveal">
            <RecruitmentPanel lowongan={lowongan} stats={stats} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="reveal lg:sticky lg:top-24 lg:self-start">
            <SectionIntro
              eyebrow="Konteks sistem"
              title="Proses rekrutmen tidak lagi tersebar di berkas dan pesan."
              text="SIRAD menyimpan setiap langkah dalam satu tempat sehingga mahasiswa, admin, dan dosen bekerja dari data yang sama."
            />
          </div>
          <div className="reveal divide-y divide-slate-200 border-t border-slate-200">
            {KONTEKS.map((item, index) => (
              <div key={item.title} className="grid gap-2 py-5 sm:grid-cols-[3rem_1fr] sm:gap-4">
                <span className="font-mono text-xs text-brand-600">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="alur" className="border-y border-slate-200 bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="reveal">
            <SectionIntro
              eyebrow="Alur rekrutmen"
              title="Enam tahap, satu riwayat yang terus diperbarui."
              text="Setiap tahap memiliki status yang jelas dan dapat dipantau melalui dashboard masing-masing pengguna."
            />
          </div>
          <div className="mt-10 grid gap-x-10 border-t border-slate-200 sm:grid-cols-2">
            {TAHAPAN.map((step, index) => (
              <div
                key={step.title}
                className="reveal flex gap-4 border-b border-slate-200 py-5"
              >
                <span className="w-8 shrink-0 font-mono text-xs text-brand-600">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionIntro
            eyebrow="Lowongan terbaru"
            title="Kesempatan menjadi asisten dosen"
            text="Lowongan yang sedang dibuka pada periode pendaftaran berjalan."
          />
          <Link
            to="/lowongan"
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            Semua lowongan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="reveal mt-8 border-t border-slate-200">
          {lowongan.length > 0 ? (
            lowongan.map((item) => (
              <Link
                key={item.id}
                to={`/lowongan/${item.id}`}
                className="grid gap-3 border-b border-slate-200 py-5 transition-colors hover:bg-slate-50 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:px-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-2xs text-brand-600">
                      {item.kode_lowongan}
                    </span>
                    <LowonganStatusBadge status={item.status} />
                  </div>
                  <p className="mt-1.5 text-base font-semibold text-slate-900">
                    {item.judul}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {item.program_studi} · {item.kuota} kuota ·{' '}
                    {formatDate(item.periode_selesai, { short: true })}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:justify-end">
                  <span className="text-xs font-semibold text-brand-600">Lihat detail</span>
                  <ArrowRight className="h-4 w-4 text-brand-600" aria-hidden="true" />
                </div>
              </Link>
            ))
          ) : (
            <div className="border-b border-slate-200 py-12 text-center">
              <Briefcase className="mx-auto h-7 w-7 text-slate-300" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                Belum ada lowongan aktif
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Silakan periksa kembali pada periode pendaftaran berikutnya.
              </p>
            </div>
          )}
        </div>
      </section>

      <section id="keunggulan" className="border-y border-slate-200 bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="reveal grid gap-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
            <SectionIntro
              eyebrow="Kemampuan sistem"
              title="Dirancang untuk kebutuhan operasional kampus."
              text="Fitur yang tersedia mengikuti alur kerja rekrutmen, bukan sekadar kumpulan modul."
            />
            <div className="grid gap-x-8 border-t border-slate-200 sm:grid-cols-2">
              {KEMAMPUAN.map((item, index) => (
                <div key={item.title} className="flex gap-3 border-b border-slate-200 py-5">
                  <span className="w-6 shrink-0 font-mono text-xs text-brand-600">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <item.icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-navy-800 text-white">
        <div className="reveal mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:px-8 lg:py-16">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-0.5 bg-brand-400" aria-hidden="true" />
              <span className="text-2xs font-semibold uppercase tracking-[0.18em] text-brand-300">
                Mulai dari sini
              </span>
            </div>
            <h2 className="mt-4 max-w-2xl text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              Siap menjadi asisten dosen berikutnya?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200">
              Lengkapi profil akademik, pilih lowongan yang sesuai, dan unggah dokumen
              persyaratan. Seluruh perkembangan seleksi dapat dipantau dari satu dashboard.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link
              to={user ? `/${user.role}` : '/register'}
              className={buttonClasses({ variant: 'onNavy', size: 'lg' })}
            >
              {user ? 'Buka Dashboard' : 'Daftar Sekarang'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/lowongan"
              className={buttonClasses({ variant: 'onNavy-ghost', size: 'lg' })}
            >
              Jelajahi Lowongan
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
