/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import Overview from './pages/dashboard/Overview';
import ManageUsers from './pages/dashboard/admin/ManageUsers';
import RekapHasil from './pages/dashboard/admin/RekapHasil';
import BankSoal from './pages/dashboard/guru/BankSoal';
import ManageExams from './pages/dashboard/guru/ManageExams';
import DaftarUjian from './pages/dashboard/siswa/DaftarUjian';
import KerjakanUjian from './pages/dashboard/siswa/KerjakanUjian';
import HasilUjian from './pages/dashboard/siswa/HasilUjian';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes */}
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            
            {/* Admin Routes */}
            <Route path="users" element={<ManageUsers />} />
            <Route path="rekap" element={<RekapHasil />} />
            
            {/* Guru Routes */}
            <Route path="soal" element={<BankSoal />} />
            <Route path="ujian" element={<ManageExams />} />
            
            {/* Siswa Routes */}
            <Route path="daftar-ujian" element={<DaftarUjian />} />
            <Route path="kerjakan/:id" element={<KerjakanUjian />} />
            <Route path="hasil" element={<HasilUjian />} />
          </Route>
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

