import { Routes, Route, Navigate } from 'react-router-dom'
import { RequireAuth } from '@/components/RequireAuth'
import { LoginPage } from '@/pages/LoginPage'
import { BookingPage } from '@/pages/BookingPage'
import { PublicHomePage } from '@/pages/PublicHomePage'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { DashboardPage } from '@/pages/DashboardPage'
import { PatientsPage } from '@/pages/PatientsPage'
import { AppointmentsPage } from '@/pages/AppointmentsPage'
import { InvoicesPage } from '@/pages/InvoicesPage'
import { DoctorsPage } from '@/pages/DoctorsPage'
import { EmployeesPage } from '@/pages/EmployeesPage'
import { ServicesPage } from '@/pages/ServicesPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PublicHomePage />} />
      <Route path="/dat-lich" element={<BookingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AdminLayout />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="patients" element={<PatientsPage />} />
          <Route path="appointments" element={<AppointmentsPage />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="bac-si" element={<DoctorsPage />} />
          <Route path="nhan-vien" element={<EmployeesPage />} />
          <Route path="dich-vu" element={<ServicesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
