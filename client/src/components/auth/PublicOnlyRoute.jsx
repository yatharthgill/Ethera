import { Navigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

export function PublicOnlyRoute({ children }) {
  const { token } = useAuth();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

