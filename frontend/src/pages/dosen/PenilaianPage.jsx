import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, GraduationCap } from 'lucide-react'
import useApi from '../../hooks/useApi'
import { dosenService } from '../../services/dosenService'
import PageHeader from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Table, TBody, TD, TH, THead, TR, TableWrapper } from '../../components/ui/Table'
import { RekomendasiBadge } from '../../components/ui/Badge'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import { TableSkeleton } from '../../components/ui/Loading'
import { buttonClasses } from '../../components/ui/Button'
import { formatDateTime, formatScore } from '../../utils/format'

export default function PenilaianPage() {
  const [lowonganId, setLowonganId] = useState('')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi(
    () =>
      dosenService.penilaian({
        page,
        per_page: 10,
        lowongan_id: lowonganId || undefined,
      }),
    [page, lowonganId],
  )
  const { data: lowonganData } = useApi(
    () => dosenService.lowongan({ page: 1, per_page: 50 }),
    [],
  )

  const lowonganOptions = lowonganData?.items || []

  return (
    <div>
      <PageHeader
        title="Riwayat Penilaian"
        description="Seluruh penilaian yang pernah Anda berikan beserta rekomendasinya."
        breadcrumb={[{ label: 'Dashboard', to: '/dosen' }, { label: 'Riwayat Penilaian' }]}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select
          value={lowonganId}
          onChange={(event) => {
            setLowonganId(event.target.value)
            setPage(1)
          }}
          className="field-input h-10 w-full max-w-sm"
          aria-label="Filter lowongan"
        >
          <option value="">Semua lowongan</option>
          {lowonganOptions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.kode_lowongan} — {item.judul}
            </option>
          ))}
        </select>
        {lowonganId && (
          <button
            type="button"
            onClick={() => {
              setLowonganId('')
              setPage(1)
            }}
            className={buttonClasses({ size: 'md', variant: 'secondary' })}
          >
            Reset
          </button>
        )}
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={8} />
      ) : error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data?.items?.length ? (
        <>
          <Card className="overflow-hidden">
            <TableWrapper>
              <Table minWidth="72rem">
                <THead>
                  <TR>
                    <TH>Mahasiswa</TH>
                    <TH>Lowongan</TH>
                    <TH className="text-center">Akademik</TH>
                    <TH className="text-center">Komunikasi</TH>
                    <TH className="text-center">Teknis</TH>
                    <TH className="text-center">Sikap</TH>
                    <TH className="text-center">Rata-rata</TH>
                    <TH>Rekomendasi</TH>
                    <TH>Diperbarui</TH>
                    <TH className="text-right">Aksi</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.items.map((item) => (
                    <TR key={item.id}>
                      <TD>
                        <p className="font-semibold text-slate-800">
                          {item.mahasiswa?.nama || '-'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.mahasiswa?.nim || '-'}
                        </p>
                      </TD>
                      <TD>
                        <p className="max-w-[13rem] truncate text-sm text-slate-700">
                          {item.lowongan?.judul || '-'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.lowongan?.kode_lowongan || '-'}
                        </p>
                      </TD>
                      <TD className="text-center text-sm">
                        {formatScore(item.nilai_akademik)}
                      </TD>
                      <TD className="text-center text-sm">
                        {formatScore(item.nilai_komunikasi)}
                      </TD>
                      <TD className="text-center text-sm">
                        {formatScore(item.nilai_teknis)}
                      </TD>
                      <TD className="text-center text-sm">
                        {formatScore(item.nilai_sikap)}
                      </TD>
                      <TD className="text-center">
                        <span className="font-semibold text-brand-700">
                          {formatScore(item.rata_rata)}
                        </span>
                      </TD>
                      <TD>
                        <RekomendasiBadge value={item.rekomendasi} />
                      </TD>
                      <TD className="whitespace-nowrap text-xs">
                        {formatDateTime(item.updated_at)}
                      </TD>
                      <TD className="text-right">
                        <Link
                          to={`/dosen/pendaftaran/${item.pendaftaran_id}`}
                          className={buttonClasses({ size: 'xs', variant: 'secondary' })}
                        >
                          Detail
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableWrapper>
          </Card>
          <Pagination
            page={data.pagination.page}
            pages={data.pagination.pages}
            total={data.pagination.total}
            perPage={data.pagination.per_page}
            onChange={setPage}
          />
        </>
      ) : (
        <Card>
          <EmptyState
            icon={ClipboardCheck}
            title="Belum ada penilaian"
            description={
              lowonganId
                ? 'Anda belum memberikan penilaian pada lowongan yang dipilih.'
                : 'Penilaian yang Anda simpan akan tampil di sini.'
            }
            action={
              <Link
                to="/dosen/tugas"
                className={buttonClasses({ size: 'sm' })}
              >
                <GraduationCap className="h-4 w-4" />
                Lihat Tugas Seleksi
              </Link>
            }
          />
        </Card>
      )}
    </div>
  )
}
