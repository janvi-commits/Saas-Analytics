import { Navigate, Outlet } from 'react-router-dom';

interface ProtectedRouteProps {
  allowedRoles: string[];
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const token = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');

  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    user = null;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const role = user?.role?.toLowerCase().trim();

  if (!allowedRoles.includes(role)) {
    return (
      <Navigate
        to={role === 'admin' ? '/admin/overview' : '/user/dashboard'}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;