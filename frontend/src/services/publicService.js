import api from './api'

export const publicService = {
  lowongan: (params) => api.get('/public/lowongan', { params }).then((res) => res.data),
  detailLowongan: (id) => api.get(`/public/lowongan/${id}`).then((res) => res.data),
  pengumuman: (params) => api.get('/public/pengumuman', { params }).then((res) => res.data),
  statistik: () => api.get('/public/statistik').then((res) => res.data),
  programStudi: () => api.get('/public/program-studi').then((res) => res.data),
}
