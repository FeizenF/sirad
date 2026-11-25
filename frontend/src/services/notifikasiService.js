import api from './api'

export const notifikasiService = {
  list: (params) => api.get('/notifikasi', { params }).then((res) => res.data),
  markRead: (id) => api.put(`/notifikasi/${id}/read`).then((res) => res.data),
  markAllRead: () => api.put('/notifikasi/read-all').then((res) => res.data),
  remove: (id) => api.delete(`/notifikasi/${id}`).then((res) => res.data),
}
