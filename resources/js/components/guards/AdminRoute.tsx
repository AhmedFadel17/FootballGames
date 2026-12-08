import { Navigate, Outlet } from 'react-router-dom';
import { useAppAuth } from '@/hooks/useAppAuth';

/**
 * AdminRoute
 *
 * Wraps routes that require the `admin` role based on the server-hydrated Redux auth state.
 */
const AdminRoute = () => {
  const { isLoading, isAuthenticated, isAdmin } = useAppAuth();

  if (isLoading) {
    return (
      <div className="bg-surface min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
