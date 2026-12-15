
import { Navigate, Route, Routes } from 'react-router-dom';

import DashboardLayout from '../components/layout/DashboardLayout';
import UserDashboardLayout from '../components/layout/UserDashboardLayout';

import ProtectedRoute from '../components/ProtectedRoute';

import Overview from '../pages/admin/Overview';
import Login from '../pages/auth/Login';
import Users from '../pages/admin/Users';
import Revenue from '../pages/admin/Revenue';
import Subscriptions from '../pages/admin/Subscription';
import Usage from '../pages/admin/Usage';
import Transaction from '../pages/admin/Transaction';
import Settings from "../pages/Settings";

import Plans from '../pages/user/Plans';
import Dashboard from '../pages/user/Dashboard';
import Transactions from "../pages/user/Transactions";

import Signup from '../pages/auth/Signup';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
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

      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route path="overview" element={<Overview />} />
          <Route path="users" element={<Users />} />
          <Route path="revenue" element={<Revenue />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="usage" element={<Usage />} />
          <Route path="transaction" element={<Transaction />} />
          <Route path="/admin/settings" element={<Settings />} />

        </Route>
      </Route>

      {/* User Routes */}
<Route element={<ProtectedRoute allowedRoles={['user']} />}>
  <Route path="/user" element={<UserDashboardLayout />}>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<Dashboard />} />
    <Route path="subscription" element={<Plans />} />
    <Route path="transactions" element={<Transactions />} />
    <Route path="/user/settings" element={<Settings />} />
    
  </Route>
</Route>

<Route path="/login" element={<Login />} />
<Route path="/signup" element={<Signup />} />
<Route path="/forgot-password" element={<ForgotPassword />} />
<Route path="/reset-password" element={<ResetPassword />} />

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />

    </Routes>
  );
};

export default AppRoutes;
