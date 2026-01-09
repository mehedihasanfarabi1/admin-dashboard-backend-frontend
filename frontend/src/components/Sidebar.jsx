import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "../contexts/TranslationContext";
import { UserAPI, UserPermissionAPI } from "../api/permissions";
import "../styles/main.css";
import { useAuth } from "../contexts/AuthContexts";

export default function Sidebar({ collapsed, showMobile, closeMobile }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { hasPermission } = useAuth()

  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState({});

  // User permissions fetch
  useEffect(() => {
    (async () => {
      try {
        const user = await UserAPI.me();
        const userPerms = await UserPermissionAPI.getByUser(user.id);
        setPermissions(userPerms || []);
      } catch (err) {
        console.error("Permission load error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Open menu auto-detect
  useEffect(() => {
    const menuPaths = {
      user_permissions: ["/admin/users", "/admin/users/roles", "/admin/users/permissions", "/admin/permission-designer"],
      company_info: ["/admin/companies", "/admin/business-types", "/admin/factories"],
      settings: ["/admin/settings/session/list"],
    };

    const newOpen = {};
    for (const key in menuPaths) {
      newOpen[key] = menuPaths[key].some(p => location.pathname.startsWith(p));
    }
    setOpen(newOpen);
  }, [location.pathname]);

  const toggle = key => setOpen(s => ({ ...s, [key]: !s[key] }));
  const linkClicked = path => { navigate(path); showMobile && closeMobile(); };
  const isActive = path => location.pathname === path;
  const isSubmenuActive = paths => paths.some(p => location.pathname.startsWith(p));
  const hasPerms = module => permissions.some(perm => {
    if (!perm[module]) return false;
    if (typeof perm[module] === "object") return Object.keys(perm[module]).length > 0;
    if (Array.isArray(perm[module])) return perm[module].length > 0;
    return !!perm[module];
  });

  if (loading) return <div className="sidebar">Loading...</div>;

  // Menu configuration
  const menus = [
    { label: "dashboard", icon: "fa-house", path: "/admin" },
    {
      label: "Users", icon: "fa-user", key: "user_permissions", permission: "user_module",
      sub: [
        { label: "Roles", icon: "fa-list-check", path: "/admin/users/roles", permission: "roles_view" },
        { label: "User List", icon: "fa-users", path: "/admin/users", permission: "users_view" },
        { label: "Permissions", icon: "fa-file", path: "/admin/users/permissions", permission: "permissions_view" },
      ]
    },
    // {
    //   label: "Company", icon: "fa-building", key: "company_info", permission: "company_module",
    //   sub: [
    //     { label: "Company List", icon: "fa-city", path: "/admin/companies" },
    //     { label: "Business Types", icon: "fa-briefcase", path: "/admin/business-types" },
    //     { label: "Factory", icon: "fa-industry", path: "/admin/factories" },
    //   ]
    // },
    
    // Essential Setting
    {
      label: "Settings", icon: "fa-box", key: "settings", permission: "settings_module",
      sub: [
        { label: "Session", icon: "fa-sliders", path: "/admin/settings/session/list", permission: "session_view" },
      ]
    },
   
  ];

  return (
    <>
      <div className={`overlay ${showMobile ? "active" : ""}`} onClick={closeMobile}></div>
      <div className={`sidebar ${collapsed ? "collapsed" : "expanded"} ${showMobile ? "show" : ""}`}>
        <ul style={{ marginTop: "50px" }}>
          {menus.map((menu, i) => {
            if (menu.permission && !hasPerms(menu.permission)) return null;

            if (menu.sub) {
              return (
                <React.Fragment key={i}>
                  <li
                    onClick={() => toggle(menu.key)}
                    className={isSubmenuActive(menu.sub.map(s => s.path)) ? "active-parent" : ""}
                  >
                    <i className={`fa-solid ${menu.icon} me-2`}></i>
                    <span className="menu-label">
                      {collapsed ? t(menu.label).slice(0, 5) : t(menu.label)}
                    </span>
                    {collapsed && <span className="tooltip">{t(menu.label)}</span>}
                    <i className="fa-solid fa-chevron-down ms-auto"></i>
                  </li>
                  <ul className={`submenu ms-4 ${open[menu.key] ? "" : "d-none"}`}>
                    {menu.sub.map((sub, j) => {
                      if (sub.permission && !hasPermission(sub.permission)) return null;
                      return (
                        <li
                          key={j}
                          className={isActive(sub.path) ? "active" : ""}
                          onClick={() => linkClicked(sub.path)}
                        >
                          <i className={`fa-solid ${sub.icon} me-2`}></i>
                          <span className="menu-label">
                            {collapsed ? t(sub.label).slice(0, 7) : t(sub.label)}
                          </span>
                          {collapsed && <span className="tooltip">{t(sub.label)}</span>}
                        </li>
                      );
                    })}
                  </ul>
                </React.Fragment>
              );
            }

            return (
              <li
                key={i}
                className={isActive(menu.path) ? "active" : ""}
                onClick={() => linkClicked(menu.path)}
              >
                <i className={`fa-solid ${menu.icon} me-2`}></i>
                <span className="menu-label">
                  {collapsed ? t(menu.label).slice(0, 3) : t(menu.label)}
                </span>
                {collapsed && <span className="tooltip">{t(menu.label)}</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );

}
