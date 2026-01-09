import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContexts";

export default function SuperUserRedirect({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (currentUser?.is_superuser) {
    return <Navigate to="/owner" replace />;
  }

  return children;
}
