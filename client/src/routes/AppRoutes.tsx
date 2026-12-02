
import { Navigate, Route, Routes } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from '../components/ProtectedRoute';
import Overview from '../pages/admin/Overview';
import Login from '../pages/auth/Login';
import Users from '../pages/admin/Users';
import Revenue from '../pages/admin/Revenue';
import Subscriptions from '../pages/admin/Subscription';

const Placeholder = ({ title }: { title: string }) => (
  <div className="rounded-xl bg-white p-6 shadow-sm">
    <h1 className="text-2xl font-semibold text-gray-800">
      {title}
    </h1>
    <p className="mt-2 text-gray-500">
      This page is under development.
    </p>
  </div>
);

const AppRoutes = () => {
  return (
    <Routes>

      {/* Login Route */}
      <Route path="/login" element={<Login />} />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Protected Admin Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route path="overview" element={<Overview />} />
         <Route path="users" element={<Users />} />
          <Route path="revenue" element={<Revenue />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="usage" element={<Placeholder title="Usage Analytics" />} />
          <Route path="transactions" element={<Placeholder title="Transactions" />} />
          <Route path="settings" element={<Placeholder title="Settings" />} />
        </Route>
      </Route>

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />

    </Routes>
  );
};

export default AppRoutes;
