import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { UserAPI } from "../api/users";

export default function OwnerMiddleware({ children }) {
  const token = localStorage.getItem("token");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      UserAPI.me()
        .then((res) => {
          setUser(res);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          toast.error("Please login first!");
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [token]);

  if (loading) return null; 

  if (!token || !user) {
    toast.error("Please login first!");
    return <Navigate to="/" replace />;
  }

  if (!user.is_superuser) {
    toast.error("You are not owner!");
    return <Navigate to="/admin" replace />;
  }

  return children;
}
