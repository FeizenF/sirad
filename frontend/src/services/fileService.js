import api from './api'

export function downloadDokumen(dokumen) {
  if (!dokumen?.download_url) return Promise.reject(new Error('Dokumen tidak valid'))
  const path = dokumen.download_url.replace(/^\/api/, '')
  return api
    .get(path, { responseType: 'blob' })
    .then((res) => {
      const blobUrl = URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = dokumen.nama_asli || 'dokumen'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(blobUrl)
    })
}
