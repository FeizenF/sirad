import api from './api'

export const adminService = {
  dashboard: () => api.get('/admin/dashboard').then((res) => res.data),
  mahasiswa: (params) => api.get('/admin/mahasiswa', { params }).then((res) => res.data),
  createMahasiswa: (payload) => api.post('/admin/mahasiswa', payload).then((res) => res.data),
  updateMahasiswa: (id, payload) =>
    api.put(`/admin/mahasiswa/${id}`, payload).then((res) => res.data),
  deleteMahasiswa: (id) => api.delete(`/admin/mahasiswa/${id}`).then((res) => res.data),
  dosen: (params) => api.get('/admin/dosen', { params }).then((res) => res.data),
  createDosen: (payload) => api.post('/admin/dosen', payload).then((res) => res.data),
  updateDosen: (id, payload) => api.put(`/admin/dosen/${id}`, payload).then((res) => res.data),
  deleteDosen: (id) => api.delete(`/admin/dosen/${id}`).then((res) => res.data),
  lowongan: (params) => api.get('/admin/lowongan', { params }).then((res) => res.data),
  pengajuan: (params) => api.get('/admin/pengajuan', { params }).then((res) => res.data),
  detailPengajuan: (id) => api.get(`/admin/pengajuan/${id}`).then((res) => res.data),
  setujuiPengajuan: (id) =>
    api.put(`/admin/pengajuan/${id}/setujui`).then((res) => res.data),
  tolakPengajuan: (id, payload) =>
    api.put(`/admin/pengajuan/${id}/tolak`, payload).then((res) => res.data),
  detailLowongan: (id) => api.get(`/admin/lowongan/${id}`).then((res) => res.data),
  createLowongan: (payload) => api.post('/admin/lowongan', payload).then((res) => res.data),
  updateLowongan: (id, payload) =>
    api.put(`/admin/lowongan/${id}`, payload).then((res) => res.data),
  deleteLowongan: (id) => api.delete(`/admin/lowongan/${id}`).then((res) => res.data),
  createPersyaratan: (lowonganId, payload) =>
    api.post(`/admin/lowongan/${lowonganId}/persyaratan`, payload).then((res) => res.data),
  updatePersyaratan: (id, payload) =>
    api.put(`/admin/persyaratan/${id}`, payload).then((res) => res.data),
  deletePersyaratan: (id) => api.delete(`/admin/persyaratan/${id}`).then((res) => res.data),
  assignDosen: (lowonganId, dosenIds) =>
    api
      .put(`/admin/lowongan/${lowonganId}/dosen`, { dosen_ids: dosenIds })
      .then((res) => res.data),
  pendaftaran: (params) => api.get('/admin/pendaftaran', { params }).then((res) => res.data),
  detailPendaftaran: (id) => api.get(`/admin/pendaftaran/${id}`).then((res) => res.data),
  verifikasi: (id, payload) =>
    api.put(`/admin/pendaftaran/${id}/verifikasi`, payload).then((res) => res.data),
  ubahStatus: (id, payload) =>
    api.put(`/admin/pendaftaran/${id}/status`, payload).then((res) => res.data),
  seleksi: (params) => api.get('/admin/seleksi', { params }).then((res) => res.data),
  createSeleksi: (payload) => api.post('/admin/seleksi', payload).then((res) => res.data),
  updateSeleksi: (id, payload) =>
    api.put(`/admin/seleksi/${id}`, payload).then((res) => res.data),
  deleteSeleksi: (id) => api.delete(`/admin/seleksi/${id}`).then((res) => res.data),
  pengumuman: (params) => api.get('/admin/pengumuman', { params }).then((res) => res.data),
  createPengumuman: (payload) => api.post('/admin/pengumuman', payload).then((res) => res.data),
  updatePengumuman: (id, payload) =>
    api.put(`/admin/pengumuman/${id}`, payload).then((res) => res.data),
  publishPengumuman: (id, isPublished) =>
    api
      .put(`/admin/pengumuman/${id}/publish`, { is_published: isPublished })
      .then((res) => res.data),
  deletePengumuman: (id) => api.delete(`/admin/pengumuman/${id}`).then((res) => res.data),
  users: (params) => api.get('/admin/users', { params }).then((res) => res.data),
  updateUserStatus: (id, isActive) =>
    api.put(`/admin/users/${id}/status`, { is_active: isActive }).then((res) => res.data),
  resetPassword: (id, password) =>
    api.put(`/admin/users/${id}/password`, { password }).then((res) => res.data),
  laporan: (params) => api.get('/admin/laporan', { params }).then((res) => res.data),
}
