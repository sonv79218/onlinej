import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { authUser, loading, isAdmin } = useAuth();

  if (loading) {
    return <div className="page"><p>Loading...</p></div>;
  }

  if (!authUser) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/problems" replace />;
  }

  return children;
}
