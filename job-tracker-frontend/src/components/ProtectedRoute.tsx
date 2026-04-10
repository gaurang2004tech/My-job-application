import { Navigate } from 'react-router-dom';

// This component wraps any route that needs to be locked
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');

  // If there is no token, kick them back to the login page
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If they have a token, let them see the page
  return <>{children}</>;
};

export default ProtectedRoute;