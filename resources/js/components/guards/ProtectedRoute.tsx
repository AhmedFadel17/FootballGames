import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppAuth } from '@/hooks/useAppAuth';

/**
 * ProtectedRoute
 *
 * Wraps routes that require an authenticated Sanctum session (admin, user, or guest).
 */
const ProtectedRoute = () => {
  const { isLoading, isAuthenticated } = useAppAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="bg-surface min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
