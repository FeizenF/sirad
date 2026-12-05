import { Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import ProtectedRoute from './ProtectedRoute'
import ScrollToTop from './ScrollToTop'
import LandingPage from '../pages/LandingPage'
import LowonganPublikPage from '../pages/LowonganPublikPage'
import LowonganDetailPublikPage from '../pages/LowonganDetailPublikPage'
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import NotifikasiPage from '../pages/NotifikasiPage'
import ProfilPage from '../pages/ProfilPage'
import UnauthorizedPage from '../pages/UnauthorizedPage'
import NotFoundPage from '../pages/NotFoundPage'

import MahasiswaDashboard from '../pages/mahasiswa/Dashboard'
import MahasiswaLowonganPage from '../pages/mahasiswa/LowonganPage'
import MahasiswaLowonganDetailPage from '../pages/mahasiswa/LowonganDetailPage'
import PendaftaranListPage from '../pages/mahasiswa/PendaftaranListPage'
import PendaftaranDetailPage from '../pages/mahasiswa/PendaftaranDetailPage'
import HasilSeleksiPage from '../pages/mahasiswa/HasilSeleksiPage'

import AdminDashboard from '../pages/admin/Dashboard'
import MahasiswaPage from '../pages/admin/MahasiswaPage'
import DosenPage from '../pages/admin/DosenPage'
import AdminLowonganPage from '../pages/admin/LowonganPage'
import AdminLowonganDetailPage from '../pages/admin/LowonganDetailPage'
import AdminPengajuanPage from '../pages/admin/PengajuanPage'
import AdminPendaftaranPage from '../pages/admin/PendaftaranPage'
import AdminPendaftaranDetailPage from '../pages/admin/PendaftaranDetailPage'
import AdminSeleksiPage from '../pages/admin/SeleksiPage'
import PengumumanPage from '../pages/admin/PengumumanPage'
import LaporanPage from '../pages/admin/LaporanPage'
import UsersPage from '../pages/admin/UsersPage'

import DosenDashboard from '../pages/dosen/Dashboard'
import TugasPage from '../pages/dosen/TugasPage'
import DosenPengajuanPage from '../pages/dosen/PengajuanPage'
import DosenLowonganDetailPage from '../pages/dosen/LowonganDetailPage'
import DosenPendaftaranDetailPage from '../pages/dosen/PendaftaranDetailPage'
import PenilaianPage from '../pages/dosen/PenilaianPage'
import DosenHasilPage from '../pages/dosen/HasilPage'

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="lowongan" element={<LowonganPublikPage />} />
          <Route path="lowongan/:id" element={<LowonganDetailPublikPage />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route
          path="/mahasiswa"
          element={
            <ProtectedRoute role="mahasiswa">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<MahasiswaDashboard />} />
          <Route path="lowongan" element={<MahasiswaLowonganPage />} />
          <Route path="lowongan/:id" element={<MahasiswaLowonganDetailPage />} />
          <Route path="pendaftaran" element={<PendaftaranListPage />} />
          <Route path="pendaftaran/:id" element={<PendaftaranDetailPage />} />
          <Route path="hasil" element={<HasilSeleksiPage />} />
          <Route path="notifikasi" element={<NotifikasiPage />} />
          <Route path="profil" element={<ProfilPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="mahasiswa" element={<MahasiswaPage />} />
          <Route path="dosen" element={<DosenPage />} />
          <Route path="lowongan" element={<AdminLowonganPage />} />
          <Route path="lowongan/:id" element={<AdminLowonganDetailPage />} />
          <Route path="pengajuan" element={<AdminPengajuanPage />} />
          <Route path="pendaftaran" element={<AdminPendaftaranPage />} />
          <Route path="pendaftaran/:id" element={<AdminPendaftaranDetailPage />} />
          <Route path="seleksi" element={<AdminSeleksiPage />} />
          <Route path="pengumuman" element={<PengumumanPage />} />
          <Route path="laporan" element={<LaporanPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="notifikasi" element={<NotifikasiPage />} />
          <Route path="profil" element={<ProfilPage />} />
        </Route>

        <Route
          path="/dosen"
          element={
            <ProtectedRoute role="dosen">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DosenDashboard />} />
          <Route path="pengajuan" element={<DosenPengajuanPage />} />
          <Route path="tugas" element={<TugasPage />} />
          <Route path="lowongan/:id" element={<DosenLowonganDetailPage />} />
          <Route path="pendaftaran/:id" element={<DosenPendaftaranDetailPage />} />
          <Route path="penilaian" element={<PenilaianPage />} />
          <Route path="hasil" element={<DosenHasilPage />} />
          <Route path="notifikasi" element={<NotifikasiPage />} />
          <Route path="profil" element={<ProfilPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}
