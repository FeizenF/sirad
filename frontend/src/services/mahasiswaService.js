import api from './api'

export const mahasiswaService = {
  dashboard: () => api.get('/mahasiswa/dashboard').then((res) => res.data),
  profil: () => api.get('/mahasiswa/profil').then((res) => res.data),
  updateProfil: (payload) => api.put('/mahasiswa/profil', payload).then((res) => res.data),
  lowongan: (params) => api.get('/mahasiswa/lowongan', { params }).then((res) => res.data),
  detailLowongan: (id) => api.get(`/mahasiswa/lowongan/${id}`).then((res) => res.data),
  daftar: (payload) => api.post('/mahasiswa/pendaftaran', payload).then((res) => res.data),
  pendaftaran: (params) => api.get('/mahasiswa/pendaftaran', { params }).then((res) => res.data),
  detailPendaftaran: (id) => api.get(`/mahasiswa/pendaftaran/${id}`).then((res) => res.data),
  uploadDokumen: (id, formData) =>
    api
      .post(`/mahasiswa/pendaftaran/${id}/dokumen`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data),
  hapusDokumen: (id) => api.delete(`/mahasiswa/dokumen/${id}`).then((res) => res.data),
  hasil: () => api.get('/mahasiswa/hasil').then((res) => res.data),
}
