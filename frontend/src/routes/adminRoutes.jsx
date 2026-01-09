import React, { lazy, Suspense, useEffect, useState } from "react";
import ProtectedRoute from "../contexts/ProtectedRoute";

const Loader = () => (
  <div style={{ textAlign: "center", marginTop: "50px" }}>
    <div className="spinner-border text-primary" role="status"></div>
  </div>
);

const Dashboard = lazy(() => import("../pages/admin/Dashboard"));
const Profile = lazy(() => import("../pages/admin/Profile"));
const BasicSetting = lazy(() => import("../modules/company/factory/Setting/BasicSetting"));
const GeneralSetting = lazy(() => import("../modules/company/factory/Setting/GeneralSetting"));
const TransactionSetting = lazy(() => import("../modules/company/factory/Setting/TransactionSetting"));
const HomeSettings = lazy(() => import("../pages/admin/HomeSettings"));
const PermissionPage = lazy(() => import("../pages/admin/Permissions/PermissionPage"));
const UsersPage = lazy(() => import("../pages/admin/UsersPage"));
const CreateUserPage = lazy(() => import("../pages/admin/Users/CreateUserPage"));
const EditUserPage = lazy(() => import("../pages/admin/Users/EditUserPage"));
const RolesPage = lazy(() => import("../pages/admin/Users/RolesPages"));
const SettingsForm = lazy(() => import("../pages/admin/Users/UserSettingForm"));
const ListTranslations = lazy(() => import("../pages/Translations/ListTranslations"));

import { getCurrentUser } from "../utils/currentUser";

const withSuspense = (Component, requireAuth = false, permissions = []) => {
  return (
    <Suspense fallback={<Loader />}>
      <SuperProtectedRoute permissions={permissions} requireAuth={requireAuth}>
        <Component />
      </SuperProtectedRoute>
    </Suspense>
  );
};

function SuperProtectedRoute({ children, permissions, requireAuth }) {
  const [isSuper, setIsSuper] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const user = await getCurrentUser();
        setIsSuper(user?.is_superuser === true);
      } catch (err) {
        console.error("User check failed:", err);
      } finally {
        setLoading(false);
      }
    };
    checkUser();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (isSuper) {
    return <>{children}</>;
  }

  return requireAuth ? (
    <ProtectedRoute requiredPermissions={permissions}>{children}</ProtectedRoute>
  ) : (
    <>{children}</>
  );
}

export const adminRoutes = [
  { index: true, element: withSuspense(Dashboard, true) },
  { path: "profile", element: withSuspense(Profile, true) },
  { path: "user_setting", element: withSuspense(SettingsForm, true) },
  { path: "home-settings", element: withSuspense(HomeSettings, true) },
  { path: "users/permissions", element: withSuspense(PermissionPage, true, ['permissions_view']) },
  { path: "users", element: withSuspense(UsersPage, true, ['users_view']) },
  { path: "users/create", element: withSuspense(CreateUserPage, true, ['users_create']) },
  { path: "users/edit/:id", element: withSuspense(EditUserPage, true, ['users_edit']) },
  { path: "users/roles", element: withSuspense(RolesPage, true, ['roles_view']) },
  { path: "translations/", element: withSuspense(ListTranslations, true) },
  
];
