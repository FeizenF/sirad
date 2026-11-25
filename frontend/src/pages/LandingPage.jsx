import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BellRing,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import useApi from '../hooks/useApi'
import { publicService } from '../services/publicService'
import { buttonClasses } from '../components/ui/Button'
import LowonganCard from '../components/LowonganCard'
import { Card } from '../components/ui/Card'
import { formatNumber } from '../utils/format'

const ALUR = [
  {
    title: 'Publikasi lowongan',
    text: 'Admin membuat dan mempublikasikan lowongan asisten dosen beserta persyaratannya.',
    icon: Briefcase,
  },
  {
    title: 'Pendaftaran mahasiswa',
    text: 'Mahasiswa melengkapi profil, memilih lowongan, dan mengunggah dokumen persyaratan.',
    icon: FileText,
  },
  {
    title: 'Verifikasi berkas',
    text: 'Admin memeriksa kelengkapan dokumen dan menetapkan status administrasi.',
    icon: FileCheck2,
  },
  {
    title: 'Seleksi & penilaian',
    text: 'Dosen menilai calon asisten dosen sesuai penugasan dan memberikan rekomendasi.',
    icon: ClipboardCheck,
  },
  {
    title: 'Pengumuman hasil',
    text: 'Admin menetapkan hasil akhir dan mempublikasikan pengumuman kepada mahasiswa.',
    icon: Award,
  },
]

const KEUNGGULAN = [
  {
    icon: LayoutDashboard,
    title: 'Dashboard terpadu',
    text: 'Setiap peran memiliki ringkasan data, navigasi, dan tindakan yang relevan.',
  },
  {
    icon: ShieldCheck,
    title: 'Keamanan berlapis',
    text: 'JWT, hashing bcrypt, validasi berlapis, dan dokumen tersimpan di penyimpanan privat.',
  },
  {
    icon: BellRing,
    title: 'Notifikasi otomatis',
    text: 'Mahasiswa menerima pemberitahuan setiap kali status pendaftaran berubah.',
  },
  {
    icon: UserCheck,
    title: 'Penilaian terstruktur',
    text: 'Empat kriteria penilaian dengan rekomendasi dosen yang terdokumentasi.',
  },
  {
    icon: Users,
    title: 'Kontrol akses peran',
    text: 'Mahasiswa, dosen, dan admin hanya dapat mengakses data sesuai kewenangannya.',
  },
  {
    icon: Search,
    title: 'Data mudah ditelusuri',
    text: 'Pencarian, filter, pagination, dan laporan rekrutmen siap digunakan.',
  },
]

function HeroVisual({ lowongan, stats }) {
  const items = lowongan.slice(0, 2)
  return (
    <div className="relative">
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-brand-200/60 blur-2xl" />
      <div className="absolute -bottom-6 -left-6 h-28 w-28 rounded-full bg-navy-200/50 blur-2xl" />
      <div className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Lowongan aktif
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {formatNumber(stats?.lowongan_aktif ?? 0)} posisi tersedia
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Briefcase className="h-5 w-5" />
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {items.length > 0 ? (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="line-clamp-1 text-sm font-semibold text-slate-800">
                    {item.judul}
                  </p>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    Aktif
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="h-3 w-3" />
                    {item.program_studi}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {item.kuota} kuota
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
              Belum ada lowongan aktif saat ini.
            </div>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-navy-800 p-3 text-white">
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
              Pendaftar
            </p>
            <p className="mt-1 text-xl font-bold">
              {formatNumber(stats?.total_pendaftar ?? 0)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
              Program studi
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {formatNumber(stats?.total_program_studi ?? 0)}
            </p>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-8 right-2 hidden w-56 rounded-xl border border-slate-200 bg-white p-3 shadow-card sm:block">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-slate-800">
              Status terdokumentasi
            </p>
            <p className="text-[10px] text-slate-500">Transparan & real-time</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const { user, loading } = useAuth()
  const { data: stats } = useApi(() => publicService.statistik(), [])
  const { data: lowonganData } = useApi(
    () => publicService.lowongan({ per_page: 3 }),
    [],
  )
  const lowongan = lowonganData?.items || []

  return (
    <div className="overflow-hidden">
      <section className="relative border-b border-slate-200 bg-gradient-to-b from-white via-white to-slate-50">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-100/40 via-transparent to-transparent" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" />
              Sistem Rekrutmen Asisten Dosen Terintegrasi
            </span>
            <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Rekrutmen asisten dosen lebih{' '}
              <span className="text-brand-600">terstruktur</span>, transparan, dan
              terukur.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
              SIRAD membantu perguruan tinggi mengelola publikasi lowongan,
              pendaftaran mahasiswa, verifikasi dokumen, penilaian dosen, hingga
              pengumuman hasil seleksi dalam satu platform yang aman dan mudah
              digunakan.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200 pt-6">
              {[
                { label: 'Lowongan aktif', value: stats?.lowongan_aktif ?? 0 },
                { label: 'Total pendaftar', value: stats?.total_pendaftar ?? 0 },
                { label: 'Mahasiswa', value: stats?.total_mahasiswa ?? 0 },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-2xl font-bold text-slate-900">
                    {formatNumber(item.value)}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="animate-fade-in lg:pl-6">
            <HeroVisual lowongan={lowongan} stats={stats} />
          </div>
        </div>
      </section>

      <section id="tentang" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Tentang sistem
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Menggantikan proses manual dengan alur rekrutmen digital
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Proses rekrutmen asisten dosen sering kali tersebar di berbagai berkas
              dan komunikasi manual. SIRAD menyatukan seluruh tahapan sehingga data
              pendaftar, dokumen, penilaian, dan hasil seleksi tersimpan rapi dalam
              satu database.
            </p>
            <div className="mt-6 space-y-3">
              {[
                'Pendaftaran dan unggah dokumen dilakukan secara online.',
                'Verifikasi berkas dan status seleksi tercatat pada sistem.',
                'Penilaian dosen terdokumentasi dengan empat kriteria.',
                'Hasil seleksi hanya dapat dilihat setelah dipublikasikan.',
              ].map((text) => (
                <div key={text} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" />
                  <p className="text-sm text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: ShieldCheck,
                title: 'Aman',
                text: 'Password ter-hash, JWT, RBAC, dan akses dokumen terbatas.',
              },
              {
                icon: CalendarCheck,
                title: 'Terjadwal',
                text: 'Periode lowongan dan jadwal seleksi terkelola dengan baik.',
              },
              {
                icon: FileCheck2,
                title: 'Terverifikasi',
                text: 'Kelengkapan berkas diperiksa sebelum masuk tahap seleksi.',
              },
              {
                icon: Award,
                title: 'Terukur',
                text: 'Nilai dan rekomendasi dosen menjadi dasar keputusan akhir.',
              },
            ].map((item) => (
              <Card key={item.title} className="p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.text}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="alur" className="border-y border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Alur rekrutmen
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Lima tahap dari publikasi hingga pengumuman
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Setiap tahap memiliki status yang jelas dan dapat dipantau melalui
              dashboard masing-masing pengguna.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
            {ALUR.map((step, index) => (
              <div key={step.title} className="relative">
                <div className="h-full rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
                      <step.icon className="h-5 w-5" />
                    </span>
                    <span className="text-2xl font-bold text-slate-200">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {step.text}
                  </p>
                </div>
                {index < ALUR.length - 1 && (
                  <ArrowRight className="absolute -right-4 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-slate-300 lg:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Lowongan terbaru
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Kesempatan menjadi asisten dosen
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Lowongan yang sedang dibuka pada periode pendaftaran saat ini.
            </p>
          </div>
          <Link
            to="/lowongan"
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            Lihat semua lowongan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {lowongan.length > 0 ? (
            lowongan.map((item) => (
              <LowonganCard key={item.id} lowongan={item} to={`/lowongan/${item.id}`} />
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Briefcase className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                Belum ada lowongan aktif
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Silakan periksa kembali secara berkala.
              </p>
            </div>
          )}
        </div>
      </section>

      <section id="keunggulan" className="border-y border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Keunggulan sistem
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Dirancang untuk kebutuhan nyata kampus
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {KEUNGGULAN.map((item) => (
              <div
                key={item.title}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-5 transition hover:border-brand-200 hover:bg-white hover:shadow-soft"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-navy-800 px-6 py-12 text-center shadow-card sm:px-12 lg:px-16 lg:py-16">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-brand-600/20 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <GraduationCap className="mx-auto h-8 w-8 text-brand-300" />
            <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
              Siap menjadi asisten dosen berikutnya?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Lengkapi profil akademik Anda, pilih lowongan yang sesuai, dan unggah
              dokumen persyaratan. Pantau seluruh proses seleksi dari satu dashboard.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to={user ? `/${user.role}` : '/register'}
                className={buttonClasses({ variant: 'primary', size: 'lg' })}
              >
                {user ? 'Buka Dashboard' : 'Daftar Sekarang'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/lowongan"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Jelajahi Lowongan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
