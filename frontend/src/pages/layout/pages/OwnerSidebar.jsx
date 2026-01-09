import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "../../../contexts/TranslationContext";
import { UserAPI, UserPermissionAPI } from "../../../api/permissions";
import "../../../styles/main.css";

export default function OwnerSidebar({ collapsed, showMobile, closeMobile }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState({});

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

  useEffect(() => {
    const menuPaths = {
      user_permissions: ["/owner/permissions", "/owner/users", "/owner/users/roles", "/owner/users/permissions", "/owner/permission-designer"],
      company_info: ["/owner/companies", "/owner/business-types", "/owner/factories"],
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
  const hasPermission = module => permissions.some(perm => {
    if (!perm[module]) return false;
    if (typeof perm[module] === "object") return Object.keys(perm[module]).length > 0;
    if (Array.isArray(perm[module])) return perm[module].length > 0;
    return !!perm[module];
  });

  if (loading) return <div className="sidebar">Loading...</div>;

  const menus = [
    { label: "Dashboard", icon: "fa-house", path: "/owner" },

    {
      label: "Company", icon: "fa-building", key: "company_info", permission: "company_module",
      sub: [
        { label: "Company List", icon: "fa-city", path: "/owner/companies" },
        { label: "Business Types", icon: "fa-briefcase", path: "/owner/business-types" },
        { label: "Factory", icon: "fa-industry", path: "/owner/factories" },
      ]
    },
    {
      label: "Users", icon: "fa-user", key: "user_permissions", permission: "company_module",
      sub: [
        { label: "Roles", icon: "fa-list-check", path: "/owner/users/roles" },
        { label: "User List", icon: "fa-users", path: "/owner/users" },
        { label: "Permissions", icon: "fa-file", path: "/owner/permissions" },
      ]
    },

  ];

  return (
    <>
      <div className={`overlay ${showMobile ? "active" : ""}`} onClick={closeMobile}></div>
      <div className={`sidebar ${collapsed ? "collapsed" : "expanded"} ${showMobile ? "show" : ""}`}>
        <ul style={{ marginTop: "50px" }}>
          {menus.map((menu, i) => {
            if (menu.permission && !hasPermission(menu.permission)) return null;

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
