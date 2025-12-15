import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '@/pages/auth/LoginPage';
import ProtectedRoutes from '@/components/common/ProtectedRoutes';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import CreateReimbursementPage from '@/pages/reimbursement/CreateReimbursementPage';
import EditReimbursementPage from '@/pages/reimbursement/EditReimbursementPage';
import MyReimbursementsPage from '@/pages/reimbursement/MyReimbursementsPage';
import TripsPage from '@/pages/trip/TripsPage';
import ManagerDashboardPage from '@/pages/dashboard/ManagerDashboardPage';
import ManagerHistoryPage from '@/pages/dashboard/ManagerHistoryPage';
import FinanceDashboardPage from '@/pages/dashboard/FinanceDashboardPage';
import AdminDashboardPage from '@/pages/dashboard/AdminDashboardPage';
import useAuthStore from '@/store/authStore';

function App() {
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      <Route element={<ProtectedRoutes />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
           <Route index element={<DashboardPage />} />
           <Route path="requests" element={<MyReimbursementsPage />} />
           <Route path="create-claim" element={<CreateReimbursementPage />} />
           <Route path="requests/:id/edit" element={<EditReimbursementPage />} />
           <Route path="trips" element={<TripsPage />} />
           <Route path="manager" element={<ManagerDashboardPage />} />
           <Route path="manager/history" element={<ManagerHistoryPage />} />
           <Route path="finance" element={<FinanceDashboardPage />} />
           <Route path="admin" element={<AdminDashboardPage />} />
        </Route>
        
        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
