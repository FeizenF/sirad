import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Briefcase,
  ChevronDown,
  LayoutDashboard,
  RotateCw,
  UserCheck,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { AKADEMIK_CONTACT } from '../data/contact'
import { TAHAPAN } from '../data/recruitment'
import useApi from '../hooks/useApi'
import useLandingMotion, {
  refreshLandingMotion,
  scrollToLandingTarget,
} from '../hooks/useLandingMotion'
import { publicService } from '../services/publicService'
import HeroProcessMap from '../components/HeroProcessMap'
import JourneyPath from '../components/brand/JourneyPath'
import { buttonClasses } from '../components/ui/Button'
import { LowonganStatusBadge } from '../components/ui/Badge'
import { formatDate } from '../utils/format'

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
    text: 'Pilih lowongan, unggah berkas, dan pantau tahap seleksi.',
    icon: Users,
  },
  {
    role: 'Dosen',
    text: 'Lihat kandidat yang ditugaskan, isi penilaian, dan beri rekomendasi.',
    icon: UserCheck,
  },
  {
    role: 'Admin',
    text: 'Kelola lowongan, verifikasi berkas, susun jadwal, dan publikasikan hasil.',
    icon: LayoutDashboard,
  },
]

const FAQ = [
  {
    question: 'Apa itu SI RAD?',
    answer: 'SI RAD adalah Sistem Informasi Rekrutmen Asisten Dosen untuk mengelola lowongan, pendaftaran, seleksi, dan pengumuman dalam satu alur.',
  },
  {
    question: 'Siapa yang dapat mendaftar?',
    answer: 'Mahasiswa yang memenuhi syarat pada lowongan yang dibuka kampus dapat mendaftar melalui halaman registrasi.',
  },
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

function SectionIntro({ eyebrow, title, text, id, dark = false }) {
  return (
    <div data-reveal>
      {id && <span id={id} className="block scroll-mt-24" aria-hidden="true" />}
      <div className="flex items-center gap-3">
        <span className={`eyebrow-mono ${dark ? 'text-brand-300' : 'text-brand-600'}`}>
          {eyebrow}
        </span>
      </div>
      <h2 className={`section-title mt-4 ${dark ? 'section-title-light' : ''}`}>{title}</h2>
      {text && <p className={`section-lead ${dark ? 'section-lead-light' : ''}`}>{text}</p>}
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
      <div id={panelId} hidden={!open} className="faq-answer pb-4 pl-9 pr-4">
        <p className="text-sm leading-relaxed text-slate-600">{item.answer}</p>
      </div>
    </div>
  )
}

export default function LandingPage() {
  useLandingMotion()
  const [openFaq, setOpenFaq] = useState(0)
  const { user } = useAuth()
  const {
    data: lowonganData,
    loading: lowonganLoading,
    error: lowonganError,
    reload: reloadLowongan,
  } = useApi(() => publicService.lowongan({ per_page: 3 }), [])
  const lowongan = lowonganData?.items || []

  useEffect(() => {
    if (!lowonganLoading) refreshLandingMotion()
  }, [lowonganLoading, lowonganData])

  const headlineLead = 'Temukan ruang untuk berkembang, mulai dari proses rekrutmen yang'
  const headlineAccent = 'lebih terarah.'
  const words = headlineLead.split(' ')

  return (
    <div>
      <section data-nav-section="beranda" className="hero-shell relative flex min-h-[100svh] flex-col overflow-hidden bg-[#071a38] text-[#f8fbff]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="hero-glow-blue absolute -right-24 -top-32 h-[34rem] w-[34rem]" />
          <div className="hero-grid absolute inset-0" />
          <JourneyPath className="absolute inset-0 h-full w-full" />
        </div>

        <div className="relative mx-auto grid w-full max-w-content grid-cols-1 gap-8 px-4 pb-12 pt-16 sm:gap-10 sm:px-6 sm:pb-16 sm:pt-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16 lg:px-8 lg:pb-20 lg:pt-24">
          <div className="min-w-0">
            <div data-hero-eyebrow className="eyebrow-mono text-white/60">
              Sistem Rekrutmen Asisten Dosen
            </div>

            <h1 className="mt-4 max-w-[22ch] text-[1.9rem] font-medium leading-[1.06] tracking-[-0.045em] text-[#f8fbff] sm:mt-6 sm:text-[3rem] sm:leading-[1.04] lg:text-[3.5rem]">
              {words.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                  <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
                    <span data-hero-word className="word-reveal">
                      {word}
                    </span>
                  </span>{' '}
                </Fragment>
              ))}
              <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
                <span
                  data-hero-word
                  className="word-reveal hero-editorial text-[#93c5fd]"
                >
                  {headlineAccent}
                </span>
              </span>
            </h1>

            <p
              data-hero-fade
              className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:mt-6 sm:text-[1.0625rem]"
            >
              Lowongan, berkas, jadwal, penilaian, dan pengumuman bergerak dalam satu alur yang
              bisa diikuti siapa saja.
            </p>

            <div className="mt-5 flex w-full flex-row flex-wrap gap-2 sm:mt-8 sm:gap-3">
              <Link
                to="/lowongan"
                data-hero-fade
                data-magnetic
                className="hero-cta-primary group inline-flex min-h-12 items-center justify-center gap-2 px-4 text-sm font-semibold sm:px-6"
              >
                Lihat Lowongan
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <button
                type="button"
                data-hero-fade
                onClick={() => scrollToLandingTarget('alur')}
                className="hero-cta-secondary group inline-flex min-h-12 items-center justify-center gap-2 px-4 text-sm font-medium sm:px-5"
              >
                Pelajari Alur
                <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </div>
          </div>

          <div data-reveal className="relative mx-auto w-full max-w-[18rem] sm:max-w-[20rem] lg:max-w-none">
            <HeroProcessMap />
          </div>
        </div>

        <button
          type="button"
          data-hero-fade
          onClick={() => scrollToLandingTarget('alur')}
          className="group absolute bottom-10 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 text-xs font-medium text-white/70 transition-colors hover:text-white sm:inline-flex"
        >
          Gulir ke bawah
          <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
        </button>
        <div data-hero-end className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-white/10" aria-hidden="true" />
      </section>

      <section data-band="konteks" className="relative overflow-hidden bg-white">
        <div className="section-grid" aria-hidden="true" />
        <div className="section-bridge" aria-hidden="true" />
        <div className="page-section relative z-10 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
          <div data-reveal className="lg:border-r lg:border-slate-200 lg:pr-12">
            <SectionIntro
              eyebrow="Konteks sistem"
              title={
                <>
                  Proses rekrutmen tidak lagi{' '}
                  <span className="hero-editorial text-brand-700">tersebar</span> di berkas dan
                  pesan.
                </>
              }
              text="SIRAD menyimpan setiap langkah di satu tempat sehingga mahasiswa, admin, dan dosen bekerja dari data yang sama."
            />
          </div>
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

      <section
        id="alur"
        data-nav-section="alur"
        data-band="alur"
        className="relative scroll-mt-24 overflow-hidden border-b border-brand-200/30 bg-navy-900"
      >
        <div className="section-grid section-grid-dark" aria-hidden="true" />
        <div className="section-curves" aria-hidden="true" />
        <div className="page-section relative z-10">
          <SectionIntro
            dark
            eyebrow="Alur rekrutmen"
            title="Enam tahap, satu riwayat yang terus diperbarui."
            text="Setiap tahap memiliki status jelas dan dapat dipantau melalui halaman masing-masing pengguna."
          />
          <div
            data-pin-flow
            data-flow-path
            data-reveal
            className="flow-path relative mt-8"
          >
            <div className="flow-track" aria-hidden="true">
              <div data-flow-progress className="flow-progress" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-6 lg:gap-x-4">
              {TAHAPAN.map((step, index) => (
                <article
                  key={step.title}
                  data-flow-step
                  data-active={index === 0 ? 'true' : 'false'}
                  data-passed={index === 0 ? 'true' : 'false'}
                  className="flow-step relative ml-3 border-l border-brand-200/40 pb-6 pl-11 last:pb-0 lg:ml-0 lg:border-l-0 lg:pb-0 lg:pl-0 lg:pt-12"
                >
                  <span className="flow-marker absolute -left-[14px] top-0 lg:left-1/2 lg:-translate-x-1/2">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <p className="eyebrow-mono text-xs text-brand-200">{step.role}</p>
                    <h3 className="mt-1 text-sm font-medium text-white">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-brand-100 sm:text-sm">
                      {step.text}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="lowongan"
        data-nav-section="lowongan"
        data-band="lowongan"
        className="scroll-mt-16 bg-white"
      >
        <div className="page-section">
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

          <div
            data-reveal
            aria-busy={lowonganLoading}
            className="mt-8 border-t border-slate-200"
          >
            {lowonganLoading ? (
              <div className="divide-y divide-slate-200" aria-hidden="true">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="animate-pulse py-5 sm:px-3">
                    <div className="h-3 w-24 bg-slate-200" />
                    <div className="mt-3 h-4 w-2/3 bg-slate-200" />
                    <div className="mt-2 h-3 w-1/2 bg-slate-100" />
                  </div>
                ))}
                <span className="sr-only">Memuat lowongan</span>
              </div>
            ) : lowonganError ? (
              <div className="flex flex-col gap-4 border-b border-slate-200 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-3">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Lowongan belum dapat dimuat</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {lowonganError?.message || 'Periksa koneksi, lalu coba lagi.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => reloadLowongan()}
                  className={buttonClasses({ variant: 'outline', size: 'sm' })}
                >
                  <RotateCw className="h-4 w-4" aria-hidden="true" />
                  Coba lagi
                </button>
              </div>
            ) : lowongan.length > 0 ? (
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
              <div className="flex flex-col gap-3 border-b border-slate-200 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-3">
                <div className="flex items-start gap-3">
                  <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Belum ada lowongan yang ditampilkan</p>
                    <p className="mt-1 max-w-xl text-sm text-slate-600">
                      Hanya lowongan berstatus aktif atau ditutup yang tampil di halaman ini. Lowongan
                      berstatus draf tetap terlihat di dashboard admin.
                    </p>
                  </div>
                </div>
                <Link to="/lowongan" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
                  Lihat semua lowongan
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        id="peran"
        data-nav-section="peran"
        data-band="peran"
        className="scroll-mt-24 border-y border-slate-300/70 bg-[#e7f0ff]"
      >
        <div className="page-section">
          <SectionIntro
            eyebrow="Tiga peran"
            title="Satu sistem, tiga cara kerja yang saling terhubung."
            text="Setiap peran melihat informasi sesuai tugasnya, tanpa keluar dari alur rekrutmen."
          />
          <div className="lg:hidden">
            <div className="mt-10 grid gap-7">
              {PERAN.map((item) => (
                <article
                  key={`mobile-${item.role}`}
                  data-reveal
                  className="peran-mobile-card flex flex-col"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold tracking-tight text-slate-900">
                      {item.role}
                    </h3>
                    <item.icon className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">{item.text}</p>
                </article>
              ))}
            </div>
            <div data-reveal className="mt-8 flex flex-col gap-4 border-t border-slate-300/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <Link
                to="/register"
                className={buttonClasses({ variant: 'secondary', size: 'sm' })}
              >
                Daftar sebagai Mahasiswa
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="text-sm text-slate-700">
                Dosen dan admin masuk dengan akun yang diberikan kampus.{' '}
                <Link to="/login" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-700 hover:text-brand-800">
                  Masuk
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </p>
            </div>
            <p data-reveal className="mt-4 text-sm leading-relaxed text-slate-700">
              Dokumen Anda tersimpan privat, dan setiap perubahan status diberitahukan lewat notifikasi.
            </p>
          </div>

          <div className="hidden lg:block">
            <div className="peran-columns mt-8 grid lg:grid-cols-3">
              {PERAN.map((item, index) => (
                <article
                  key={`desktop-${item.role}`}
                  data-reveal
                  className={`peran-card flex flex-col py-2 ${
                    index < PERAN.length - 1 ? 'border-r border-slate-300/60 pr-8' : ''
                  } ${index > 0 ? 'pl-8' : ''}`}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                    <span className="eyebrow-mono text-brand-600">{item.role}</span>
                  </div>
                  <h3 className="peran-role mt-5">{item.role}</h3>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-700">{item.text}</p>
                  <div className="peran-access mt-auto pt-10">
                    <p className="eyebrow-mono text-slate-600">Cara akses</p>
                    {item.role === 'Mahasiswa' ? (
                      <Link
                        to="/register"
                        className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'mt-2' })}
                      >
                        Daftar sebagai Mahasiswa
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <p className="mt-2 flex min-h-11 items-center gap-2 text-sm text-slate-700">
                        Akun diberikan kampus
                        <Link to="/login" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-700 hover:text-brand-800">
                          Masuk
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <p data-reveal className="peran-privacy-note mt-8 text-sm leading-relaxed text-slate-700">
              Dokumen Anda tersimpan privat, dan setiap perubahan status diberitahukan lewat notifikasi.
            </p>
          </div>
        </div>
      </section>

      <section id="faq" data-band="faq" className="border-b border-slate-200 bg-white">
        <div className="page-section">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <SectionIntro
                eyebrow="Pertanyaan umum"
                title="Hal yang sering ditanyakan pendaftar."
              />
              <div data-reveal className="mt-8 border-t border-slate-300">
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
            <aside className="lg:col-span-5">
              <div
                data-reveal
                className="border border-slate-300 bg-white p-6 lg:sticky lg:top-24"
              >
                <p className="eyebrow-mono text-brand-600">Bantuan</p>
                <h3 className="section-title mt-3 text-xl">Belum menemukan jawaban?</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  Hubungi {AKADEMIK_CONTACT.unit} untuk informasi pendaftaran dan seleksi.
                </p>
                <ul className="mt-4 space-y-1 text-sm text-slate-700">
                  <li>{AKADEMIK_CONTACT.address}</li>
                  <li>
                    <a
                      href={`mailto:${AKADEMIK_CONTACT.email}`}
                      className="inline-flex min-h-11 items-center font-semibold text-brand-700 hover:underline"
                    >
                      {AKADEMIK_CONTACT.email}
                    </a>
                  </li>
                  <li>{AKADEMIK_CONTACT.phone}</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section
        data-band="cta"
        className="relative overflow-hidden border-t border-brand-300/70 bg-[#0b2148] text-white"
      >
        <div className="section-curves cta-curves" aria-hidden="true" />
        <div className="page-section relative z-10 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
          <div data-reveal>
            <div className="flex items-center gap-3">
              <span className="eyebrow-mono text-brand-300">Mulai dari sini</span>
            </div>
            <h2 className="section-title section-title-light mt-4 max-w-2xl">
              Siap menjadi asisten dosen{' '}
              <span className="hero-editorial text-[#93c5fd]">berikutnya</span>?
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
