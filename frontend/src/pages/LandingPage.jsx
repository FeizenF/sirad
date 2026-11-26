import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BellRing,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  FileText,
  LayoutDashboard,
  LockKeyhole,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import useApi from '../hooks/useApi'
import useLandingMotion from '../hooks/useLandingMotion'
import { publicService } from '../services/publicService'
import HeroDotField from '../components/HeroDotField'
import { buttonClasses } from '../components/ui/Button'
import { LowonganStatusBadge } from '../components/ui/Badge'
import { formatDate, formatNumber } from '../utils/format'

const TAHAPAN = [
  {
    title: 'Publikasi lowongan',
    text: 'Admin membuka posisi beserta periode, kuota, dan persyaratan.',
    role: 'Admin',
    icon: Briefcase,
  },
  {
    title: 'Pendaftaran mahasiswa',
    text: 'Mahasiswa memilih lowongan dan mengunggah dokumen pendukung.',
    role: 'Mahasiswa',
    icon: FileText,
  },
  {
    title: 'Verifikasi administrasi',
    text: 'Admin memeriksa kelengkapan berkas dan status pendaftaran.',
    role: 'Admin',
    icon: FileCheck2,
  },
  {
    title: 'Penjadwalan seleksi',
    text: 'Jadwal dibuat dan dosen penilai ditugaskan pada lowongan.',
    role: 'Admin',
    icon: CalendarClock,
  },
  {
    title: 'Penilaian dosen',
    text: 'Dosen menilai empat kriteria dan memberi rekomendasi.',
    role: 'Dosen',
    icon: ClipboardCheck,
  },
  {
    title: 'Pengumuman hasil',
    text: 'Admin mempublikasikan hasil yang dapat dilihat pendaftar.',
    role: 'Admin',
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
    text: 'Mahasiswa memantau progres, admin mengelola alur, dosen fokus menilai kandidat.',
  },
  {
    title: 'Hasil tidak tampil lebih awal',
    text: 'Nilai akhir tetap tertutup sampai admin mempublikasikan pengumuman resmi.',
  },
  {
    title: 'Data yang dapat dipertanggungjawabkan',
    text: 'Setiap perubahan status tercatat, sehingga keputusan seleksi memiliki jejak jelas.',
  },
]

const PERAN = [
  {
    role: 'Mahasiswa',
    label: 'Pendaftar',
    title: 'Pantau status tanpa menebak.',
    text: 'Pilih lowongan, unggah berkas, dan lihat tahap seleksi yang sedang berjalan.',
    points: ['Riwayat pendaftaran', 'Jadwal terdekat', 'Profil akademik'],
    icon: Users,
    to: '/register',
    cta: 'Daftar sebagai Mahasiswa',
  },
  {
    role: 'Dosen',
    label: 'Penilai',
    title: 'Nilai kandidat dengan kriteria sama.',
    text: 'Lihat calon yang ditugaskan, isi penilaian, dan berikan rekomendasi.',
    points: ['Daftar kandidat', 'Empat kriteria penilaian', 'Catatan rekomendasi'],
    icon: UserCheck,
    to: '/login',
    cta: 'Masuk sebagai Dosen',
  },
  {
    role: 'Admin',
    label: 'Pengelola',
    title: 'Jalankan rekrutmen dari satu tempat.',
    text: 'Kelola lowongan, verifikasi berkas, susun jadwal, dan publikasikan hasil.',
    points: ['Lowongan dan kuota', 'Verifikasi dokumen', 'Publikasi hasil'],
    icon: LayoutDashboard,
    to: '/login',
    cta: 'Masuk sebagai Admin',
  },
]

const FITUR = [
  { title: 'Ringkasan sesuai peran', text: 'Ringkasan kerja disusun berdasarkan tugas masing-masing peran.', icon: LayoutDashboard },
  { title: 'Akses berjenjang', text: 'JWT dan pembatasan peran menjaga data tetap pada tempatnya.', icon: LockKeyhole },
  { title: 'Berkas privat', text: 'Dokumen pendukung disimpan di lokasi yang tidak dapat diakses publik.', icon: ShieldCheck },
  { title: 'Notifikasi status', text: 'Pendaftar menerima kabar saat berkas diverifikasi atau hasil diumumkan.', icon: BellRing },
  { title: 'Penilaian terstruktur', text: 'Nilai akademik, teknis, komunikasi, dan sikap dirangkum dalam rekomendasi.', icon: ClipboardCheck },
  { title: 'Pencarian dan laporan', text: 'Penyaringan, halaman, dan ekspor membantu admin meninjau pendaftar.', icon: Search },
]

const FAQ = [
  {
    question: 'Apakah saya perlu membayar untuk mendaftar?',
    answer: 'Tidak. Pendaftaran asisten dosen melalui SIRAD tidak memungut biaya.',
  },
  {
    question: 'Dokumen apa saja yang perlu disiapkan?',
    answer: 'Siapkan berkas yang diminta pada detail lowongan, lalu unggah melalui halaman mahasiswa.',
  },
  {
    question: 'Kapan hasil seleksi dapat dilihat?',
    answer: 'Hasil tampil setelah admin mempublikasikan pengumuman. Sebelum itu, status belum menunjukkan lulus atau tidak lulus.',
  },
  {
    question: 'Bagaimana jika jadwal seleksi berubah?',
    answer: 'Jadwal terbaru akan diperbarui admin dan dapat dilihat pada halaman mahasiswa serta notifikasi.',
  },
  {
    question: 'Bisakah pendaftaran dibatalkan?',
    answer: 'Hubungi administrator kampus untuk perubahan atau pembatalan pendaftaran yang telah dikirim.',
  },
]

function SectionIntro({ eyebrow, title, text, id }) {
  return (
    <div data-reveal>
      {id && <span id={id} className="block scroll-mt-24" aria-hidden="true" />}
      <div className="flex items-center gap-3">
        <span className="rule-accent" aria-hidden="true" />
        <span className="eyebrow-mono text-brand-600">{eyebrow}</span>
      </div>
      <h2 className="section-title mt-4">{title}</h2>
      {text && <p className="section-lead">{text}</p>}
    </div>
  )
}

function TracePanel({ lowongan }) {
  return (
    <div className="trace-panel" data-stage-group>
      <span className="trace-corner trace-corner-tl" aria-hidden="true" />
      <span className="trace-corner trace-corner-tr" aria-hidden="true" />
      <span className="trace-corner trace-corner-bl" aria-hidden="true" />
      <span className="trace-corner trace-corner-br" aria-hidden="true" />

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
        <div>
          <p className="eyebrow-mono text-brand-300">Contoh alur</p>
          <h2 className="hero-title mt-2">Jejak Rekrutmen</h2>
        </div>
        <span className="border border-white/20 px-2 py-1 text-2xs text-slate-300">
          Enam tahap
        </span>
      </div>

      <ol className="relative mt-5 space-y-0">
        {TAHAPAN.map((step, index) => (
          <li key={step.title}>
            <div
              data-stage-node
              className={`trace-node ${index === 0 ? 'trace-node-active' : ''}`}
            >
              <span className="trace-index">{String(index + 1).padStart(2, '0')}</span>
              <step.icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-sm text-slate-100">{step.title}</span>
              <span className="shrink-0 border border-white/15 px-2 py-0.5 text-2xs text-slate-300">
                {step.role}
              </span>
            </div>
            {index < TAHAPAN.length - 1 && <div className="trace-connector" aria-hidden="true" />}
          </li>
        ))}
      </ol>

      {lowongan.length > 0 && (
        <div className="relative mt-5 border-t border-white/15 pt-4">
          <p className="eyebrow-mono text-slate-400">Lowongan terbaru</p>
          <p className="mt-2 truncate text-sm font-medium text-white">{lowongan[0].judul}</p>
          <p className="mt-0.5 text-xs text-slate-300">
            {lowongan[0].program_studi} · {formatDate(lowongan[0].periode_selesai, { short: true })}
          </p>
        </div>
      )}
    </div>
  )
}

function FaqItem({ item, open, onToggle, index }) {
  const panelId = `faq-panel-${index}`
  return (
    <div className="border-b border-slate-200">
      <h3>
        <button
          type="button"
          className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-slate-800 hover:text-brand-600"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span>
            <span className="mr-3 font-mono text-2xs text-brand-600">
              {String(index + 1).padStart(2, '0')}
            </span>
            {item.question}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div id={panelId} hidden={!open} className="pb-4 pl-9 pr-4">
        <p className="text-sm leading-relaxed text-slate-600">{item.answer}</p>
      </div>
    </div>
  )
}

export default function LandingPage() {
  useLandingMotion()
  const [openFaq, setOpenFaq] = useState(0)
  const { user, loading } = useAuth()
  const { data: stats } = useApi(() => publicService.statistik(), [])
  const { data: lowonganData } = useApi(() => publicService.lowongan({ per_page: 3 }), [])
  const lowongan = lowonganData?.items || []
  const visibleStats = [
    { label: 'Lowongan aktif', value: stats?.lowongan_aktif },
    { label: 'Total pendaftar', value: stats?.total_pendaftar },
    { label: 'Mahasiswa', value: stats?.total_mahasiswa },
  ].filter((item) => Number(item.value) > 0)

  const headline = 'Satu lowongan, enam tahap, satu riwayat yang jelas.'
  const words = headline.split(' ')

  return (
    <div>
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#f7f6f2]">
        <div
          className="pointer-events-none absolute inset-0 opacity-60 sm:opacity-100"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,.14) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
          aria-hidden="true"
        />
        <HeroDotField />
        <div className="relative mx-auto grid max-w-content grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-14 lg:px-8 lg:py-20">
          <div>
            <div className="flex items-center gap-3">
              <span className="rule-accent" aria-hidden="true" />
              <span className="eyebrow-mono text-brand-600">Sistem rekrutmen asisten dosen</span>
            </div>
            <h1 className="mt-6 max-w-2xl text-[2rem] font-semibold leading-[1.1] tracking-[-0.04em] text-slate-900 sm:text-[2.75rem] lg:text-[3.25rem]">
              {words.map((word, index) => (
                <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
                  <span
                    data-hero-word
                    className={`word-reveal mr-[0.24em] ${index >= 4 ? 'text-brand-600' : ''}`}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600">
              SIRAD menyatukan lowongan, berkas, jadwal, penilaian, dan pengumuman dalam satu alur
              yang mudah diikuti oleh mahasiswa, dosen, dan admin.
            </p>
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              {!loading && user ? (
                <Link
                  to={`/${user.role}`}
                  data-magnetic
                  className={buttonClasses({ size: 'lg' })}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Buka Ringkasan
                </Link>
              ) : (
                <>
                  <Link
                    to="/lowongan"
                    data-magnetic
                    className={buttonClasses({ size: 'lg' })}
                  >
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
            {visibleStats.length > 0 ? (
              <div className="mt-9 grid max-w-lg grid-cols-1 border-t border-slate-300 pt-5 sm:grid-cols-3">
                {visibleStats.map((item) => (
                  <div key={item.label} className="sm:px-3 sm:first:pl-0">
                    <p className="text-xl font-semibold leading-none text-slate-900">
                      {formatNumber(item.value)}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-600">{item.label}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-9 border-t border-slate-300 pt-5 text-sm text-slate-600">
                Data rekrutmen akan tampil di sini saat tersedia.
              </p>
            )}
          </div>

          <div data-reveal>
            <TracePanel lowongan={lowongan} />
          </div>
        </div>
      </section>

      <section className="page-section bg-white">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <SectionIntro
            eyebrow="Konteks sistem"
            title="Proses rekrutmen tidak lagi tersebar di berkas dan pesan."
            text="SIRAD menyimpan setiap langkah di satu tempat sehingga mahasiswa, admin, dan dosen bekerja dari data yang sama."
          />
          <div data-reveal className="divide-y divide-slate-200 border-t border-slate-200">
            {KONTEKS.map((item, index) => (
              <div key={item.title} className="grid gap-2 py-5 sm:grid-cols-[3rem_1fr] sm:gap-4">
                <span className="eyebrow-mono text-brand-600">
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

      <section id="alur" className="scroll-mt-24 border-y border-slate-200 bg-[#f7f6f2] py-16 lg:py-24">
        <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
          <SectionIntro
            eyebrow="Alur rekrutmen"
            title="Enam tahap, satu riwayat yang terus diperbarui."
            text="Setiap tahap memiliki status jelas dan dapat dipantau melalui halaman masing-masing pengguna."
          />
          <div
            data-pin-flow
            data-reveal
            className="mt-10 grid gap-x-10 border-t border-slate-300 sm:grid-cols-2 lg:grid-cols-3"
          >
            {TAHAPAN.map((step, index) => (
              <div key={step.title} className="flex gap-4 border-b border-slate-300 py-5">
                <span className="w-10 shrink-0 font-mono text-2xs font-medium text-brand-600">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="eyebrow-mono text-slate-500">{step.role}</p>
                  <h3 className="mt-1 text-sm font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="lowongan" className="page-section scroll-mt-16 bg-white">
        <div data-reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionIntro
            eyebrow="Lowongan terbaru"
            title="Kesempatan menjadi asisten dosen"
            text="Lowongan yang sedang dibuka pada periode pendaftaran berjalan."
          />
          <Link to="/lowongan" className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            Semua lowongan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div data-reveal className="mt-8 border-t border-slate-200">
          {lowongan.length > 0 ? (
            lowongan.map((item) => (
              <Link
                key={item.id}
                to={`/lowongan/${item.id}`}
                className="grid min-h-11 gap-3 border-b border-slate-200 py-5 transition-colors hover:bg-slate-50 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:px-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-2xs text-brand-600">{item.kode_lowongan}</span>
                    <LowonganStatusBadge status={item.status} />
                  </div>
                  <p className="mt-1.5 text-base font-semibold text-slate-900">{item.judul}</p>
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
              <p className="mt-3 text-sm font-semibold text-slate-700">Belum ada lowongan aktif</p>
              <p className="mt-1 text-sm text-slate-600">
                Silakan periksa kembali pada periode pendaftaran berikutnya.
              </p>
            </div>
          )}
        </div>
      </section>

      <section id="peran" className="scroll-mt-24 border-y border-slate-200 bg-[#f7f6f2] py-16 lg:py-24">
        <div className="mx-auto max-w-content px-4 sm:px-6 lg:px-8">
          <SectionIntro
            eyebrow="Tiga peran"
            title="Satu sistem, tiga cara kerja yang saling terhubung."
            text="Setiap peran melihat informasi yang relevan dengan tugasnya, tanpa keluar dari alur rekrutmen."
          />
          <div className="mt-10 grid gap-px border border-slate-300 bg-slate-300 lg:grid-cols-3">
            {PERAN.map((item) => (
              <article key={item.role} data-reveal className="flex flex-col bg-white p-6">
                <div className="flex items-center justify-between">
                  <item.icon className="h-5 w-5 text-brand-600" aria-hidden="true" />
                  <span className="eyebrow-mono text-slate-500">{item.label}</span>
                </div>
                <p className="mt-6 font-mono text-2xs uppercase tracking-widest text-brand-600">
                  {item.role}
                </p>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
                <ul className="mt-5 flex-1 space-y-2 border-t border-slate-200 pt-4">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                <Link
                  to={item.to}
                  className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'mt-6 w-full' })}
                >
                  {item.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="keunggulan" className="scroll-mt-24 page-section bg-white">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionIntro
            eyebrow="Keunggulan sistem"
            title="Dirancang untuk kebutuhan operasional kampus."
            text="Fitur mengikuti alur kerja rekrutmen, bukan sekadar kumpulan modul terpisah."
          />
          <div data-reveal className="grid gap-x-8 border-t border-slate-200 sm:grid-cols-2">
            {FITUR.map((item, index) => (
              <div key={item.title} className="flex gap-3 border-b border-slate-200 py-5">
                <span className="w-6 shrink-0 font-mono text-2xs text-brand-600">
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
      </section>

      <section className="border-y border-slate-200 bg-[#f7f6f2] py-16 lg:py-24">
        <div className="mx-auto grid max-w-content gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16 lg:px-8">
          <SectionIntro
            eyebrow="Pertanyaan umum"
            title="Hal yang sering ditanyakan pendaftar."
          />
          <div data-reveal className="border-t border-slate-300">
            {FAQ.map((item, index) => (
              <FaqItem
                key={item.question}
                item={item}
                index={index}
                open={openFaq === index}
                onToggle={() => setOpenFaq(openFaq === index ? -1 : index)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy-800 text-white">
        <div className="mx-auto grid max-w-content gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:px-8">
          <div data-reveal>
            <div className="flex items-center gap-3">
              <span className="rule-accent bg-brand-400" aria-hidden="true" />
              <span className="eyebrow-mono text-brand-300">Mulai dari sini</span>
            </div>
            <h2 className="mt-4 max-w-2xl text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
              Siap menjadi asisten dosen berikutnya?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200">
              Lengkapi profil akademik, pilih lowongan yang sesuai, dan unggah dokumen persyaratan.
              Perkembangan seleksi dapat dipantau dari satu halaman ringkasan.
            </p>
          </div>
          <div data-reveal className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link
              to={user ? `/${user.role}` : '/register'}
              className={buttonClasses({ variant: 'onNavy', size: 'lg' })}
            >
              {user ? 'Buka Ringkasan' : 'Daftar Sekarang'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/lowongan" className={buttonClasses({ variant: 'onNavy-ghost', size: 'lg' })}>
              Jelajahi Lowongan
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
