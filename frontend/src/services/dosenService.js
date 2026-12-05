import api from './api'

export const dosenService = {
  dashboard: () => api.get('/dosen/dashboard').then((res) => res.data),
  pengajuan: (params) => api.get('/dosen/pengajuan', { params }).then((res) => res.data),
  detailPengajuan: (id) => api.get(`/dosen/pengajuan/${id}`).then((res) => res.data),
  createPengajuan: (payload) =>
    api.post('/dosen/pengajuan', payload).then((res) => res.data),
  lowongan: (params) => api.get('/dosen/lowongan', { params }).then((res) => res.data),
  detailLowongan: (id) => api.get(`/dosen/lowongan/${id}`).then((res) => res.data),
  detailPendaftaran: (id) => api.get(`/dosen/pendaftaran/${id}`).then((res) => res.data),
  createPenilaian: (payload) => api.post('/dosen/penilaian', payload).then((res) => res.data),
  updatePenilaian: (id, payload) =>
    api.put(`/dosen/penilaian/${id}`, payload).then((res) => res.data),
  penilaian: (params) => api.get('/dosen/penilaian', { params }).then((res) => res.data),
  hasil: () => api.get('/dosen/hasil').then((res) => res.data),
}
