import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  LogIn,
  UserRound,
  Users,
} from 'lucide-react'
import useApi from '../hooks/useApi'
import { publicService } from '../services/publicService'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/ui/PageHeader'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import Button, { buttonClasses } from '../components/ui/Button'
import Badge, { LowonganStatusBadge } from '../components/ui/Badge'
import ErrorState from '../components/ui/ErrorState'
import { PageLoader } from '../components/ui/Loading'
import { formatDate } from '../utils/format'

export default function LowonganDetailPublikPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi(
    () => publicService.detailLowongan(id),
    [id],
  )

  if (loading) return <PageLoader label="Memuat detail lowongan..." />
  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState message={error.message} onRetry={reload} />
        <div className="mt-4 text-center">
          <Link to="/lowongan" className="inline-flex min-h-8 items-center text-sm font-semibold text-brand-600 hover:underline">
            Kembali ke daftar lowongan
          </Link>
        </div>
      </div>
    )
  }

  const lowongan = data
  if (!lowongan) return null

  const applyHref = user
    ? user.role === 'mahasiswa'
      ? `/mahasiswa/lowongan/${lowongan.id}`
      : `/${user.role}`
    : '/login'

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <PageHeader
        eyebrow="Detail Lowongan"
        title={lowongan.judul}
        description={`${lowongan.kode_lowongan} • ${lowongan.program_studi}`}
        breadcrumb={[
          { label: 'Beranda', to: '/' },
          { label: 'Lowongan', to: '/lowongan' },
          { label: lowongan.kode_lowongan },
        ]}
        actions={<LowonganStatusBadge status={lowongan.status} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Deskripsi Lowongan" icon={ClipboardList} />
            <CardBody>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {lowongan.deskripsi}
              </p>
              <div className="mt-6 grid grid-cols-1 divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="px-0 py-3 sm:px-4 sm:first:pl-0">
                  <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    Mulai
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {formatDate(lowongan.periode_mulai)}
                  </p>
                </div>
                <div className="px-0 py-3 sm:px-4">
                  <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    Selesai
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {formatDate(lowongan.periode_selesai)}
                  </p>
                </div>
                <div className="px-0 py-3 sm:px-4">
                  <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Kuota
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {lowongan.kuota} orang
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Persyaratan Pendaftaran"
              description="Siapkan dokumen berikut sebelum melakukan pendaftaran."
              icon={FileText}
            />
            <CardBody>
              {lowongan.persyaratan?.length ? (
                <ul className="divide-y divide-slate-200 border-t border-slate-200">
                  {lowongan.persyaratan.map((item) => (
                    <li key={item.id} className="flex items-start gap-3 py-3.5">
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-800">{item.nama}</p>
                          <Badge tone={item.wajib ? 'danger' : 'neutral'}>
                            {item.wajib ? 'Wajib' : 'Opsional'}
                          </Badge>
                        </div>
                        {item.deskripsi && (
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            {item.deskripsi}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">
                  Tidak ada persyaratan dokumen khusus untuk lowongan ini.
                </p>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardBody>
              <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                <GraduationCap className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500">Program studi</p>
                  <p className="text-sm font-semibold text-slate-900">{lowongan.program_studi}</p>
                </div>
              </div>

              <div className="mt-4 border-l-2 border-brand-500 bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-600">
                {lowongan.berjalan
                  ? 'Pendaftaran sedang dibuka. Pastikan profil akademik Anda sudah lengkap sebelum mendaftar.'
                  : 'Periode pendaftaran lowongan ini telah berakhir.'}
              </div>

              {lowongan.sudah_mendaftar ? (
                <Button className="mt-4 w-full" disabled>
                  <CheckCircle2 className="h-4 w-4" />
                  Sudah Mendaftar
                </Button>
              ) : lowongan.berjalan ? (
                user ? (
                  <Link to={applyHref} className={`${buttonClasses({ size: 'md' })} mt-4 w-full`}>
                    <ArrowRight className="h-4 w-4" />
                    {user.role === 'mahasiswa' ? 'Lanjut ke Pendaftaran' : 'Buka Ringkasan'}
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    state={{ from: { pathname: `/mahasiswa/lowongan/${lowongan.id}` } }}
                    className={`${buttonClasses({ size: 'md' })} mt-4 w-full`}
                  >
                    <LogIn className="h-4 w-4" />
                    Masuk untuk Mendaftar
                  </Link>
                )
              ) : (
                <Button className="mt-4 w-full" disabled>
                  Pendaftaran Ditutup
                </Button>
              )}

              {!user && lowongan.berjalan && (
                <p className="mt-3 text-center text-xs text-slate-500">
                  Belum punya akun?{' '}
                  <Link to="/register" className="inline-flex min-h-8 items-center font-semibold text-brand-600 hover:underline">
                    Daftar mahasiswa
                  </Link>
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Dosen Penilai" icon={UserRound} />
            <CardBody>
              {lowongan.dosen?.length ? (
                <ul className="space-y-3">
                  {lowongan.dosen.map((dosen) => (
                    <li key={dosen.id} className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                        {dosen.nama
                          ?.split(' ')
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join('')}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {dosen.nama}
                        </p>
                        <p className="text-xs text-slate-500">{dosen.program_studi}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-center gap-2 text-sm text-slate-500">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  Dosen penilai akan ditetapkan oleh admin.
                </p>
              )}
            </CardBody>
          </Card>

          <Link
            to="/lowongan"
            className="inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke daftar lowongan
          </Link>
        </div>
      </div>
    </div>
  )
}
