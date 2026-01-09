import React, { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "../contexts/ProtectedRoute";
import { adminRoutes } from "./adminRoutes";
import ForgotPassword from "../pages/users/ForgotPassword";
import { ownerRoutes } from "./ownerRoutes/ownerIndexRoute";
import SuperUserRedirect from "../hooks/SuperUserRedirect";

const AdminLayout = lazy(() => import("../components/AdminLayout"));
const OwnerMiddleware = lazy(() => import("../middleware/OwnerMiddleware"));
const OwnerLayout = lazy(() => import("../pages/layout/owner/OwnerLayout"));
const Login = lazy(() => import("../components/Login"));
const Register = lazy(() => import("../components/Register"));
const ErrorPages = lazy(() => import("../pages/ErrorPage"));

const Loader = () => (
  <div style={{ textAlign: "center", marginTop: "50px" }}>
    <div className="spinner-border text-primary" role="status"></div>
  </div>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Suspense fallback={<Loader />}>
        <Login />
      </Suspense>
    ),
  },
  {
    path: "/register",
    element: (
      <Suspense fallback={<Loader />}>
        <Register />
      </Suspense>
    ),
  },
  {
    path: "/forgot-password",
    element: (
      <Suspense fallback={<Loader />}>
        <ForgotPassword />
      </Suspense>
    ),
  },
  {
    path: "/owner",
    element: (
      <OwnerMiddleware>
        <Suspense fallback={<Loader />}>
          <OwnerLayout />
        </Suspense>
      </OwnerMiddleware>
    ),
    children: ownerRoutes.map((route) => ({
      ...route,
      element: (
        <>
          {route.element}
        </>
      ),
    })),
  },
  {
    path: "/admin",
    element: (
      <SuperUserRedirect>
      <ProtectedRoute>
        <Suspense fallback={<Loader />}>
          <AdminLayout />
        </Suspense>
      </ProtectedRoute>
      </SuperUserRedirect>
    ),
    children: adminRoutes.map((route) => ({
      ...route,
      element: (
        <ProtectedRoute>
          {route.element}
        </ProtectedRoute>
      ),
    })),
  },
  {
    path: "*",
    element: (
      <Suspense fallback={<Loader />}>
        <ErrorPages />
      </Suspense>
    ),
  },
]);
