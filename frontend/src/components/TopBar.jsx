import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "../contexts/TranslationContext";
import { UserAPI, UserPermissionAPI } from "../api/permissions";
import { useAuth } from "../contexts/AuthContexts";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import "../styles/Admin/topbar.css";
import logo from "../assets/legendit.png"

export default function TopBar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const { hasPermission, currentUser } = useAuth();

    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [openProfileDropdown, setOpenProfileDropdown] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const dropdownRef = useRef(null);
    const profileDropdownRef = useRef(null);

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

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpenDropdown(null);
            }
            if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
                setOpenProfileDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    // Logout function
    const handleLogout = async () => {
        try {
            const token = localStorage.getItem("token");
            const refresh = localStorage.getItem("refresh");

            if (!refresh) {
                toast.error("No refresh token found");
                return;
            }

            const res = await fetch("http://127.0.0.1:8000/api/logout/", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ refresh }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Logout failed");
            }

            // Clear localStorage
            localStorage.removeItem("token");
            localStorage.removeItem("refresh");
            localStorage.removeItem("token_exp");

            toast.success("Logout successful!", { position: "top-right", autoClose: 2000 });
            setTimeout(() => navigate("/"), 500);

        } catch (err) {
            console.error("Logout failed:", err);
            toast.error(err.message || "Logout failed");
        }
    };

    const hasPerms = (module) => {
        return permissions.some(perm => {
            if (!perm[module]) return false;
            if (typeof perm[module] === "object") return Object.keys(perm[module]).length > 0;
            if (Array.isArray(perm[module])) return perm[module].length > 0;
            return !!perm[module];
        });
    };

    const toggleDropdown = (key, e) => {
        if (e) e.stopPropagation();
        setOpenDropdown(openDropdown === key ? null : key);
    };

    const toggleProfileDropdown = (e) => {
        if (e) e.stopPropagation();
        setOpenProfileDropdown(!openProfileDropdown);
    };

    const handleNavigation = (path) => {
        navigate(path);
        setOpenDropdown(null);
        setOpenProfileDropdown(false);
        setShowMobileMenu(false);
    };

    const isActive = (path) => location.pathname === path;
    const isSubmenuActive = (paths) => paths.some(p => location.pathname.startsWith(p));

    // Menu configuration
    const menus = [
        {
            label: "dashboard",
            path: "/admin",
            permission: null
        },
        {
            label: "Users",
            key: "user_permissions",
            permission: "user_module",
            sub: [
                { label: "Roles", icon: "fa-list-check", path: "/admin/users/roles", permission: "roles_view" },
                { label: "User List", icon: "fa-user-friends", path: "/admin/users", permission: "users_view" },
                { label: "Permissions", icon: "fa-key", path: "/admin/users/permissions", permission: "permissions_view" },
            ]
        },
        {
            label: "Settings", key: "settings", permission: "settings_module",
            sub: [
                { label: "Session", icon: "fa-sliders", path: "/admin/settings/session/list",permission:"session_view" },
            ]
        }
    ];

    if (loading) {
        return (
            <div className="topbar">
                <div className="container-fluid">
                    <div className="topbar-content">
                        <div className="spinner-border spinner-border-sm text-light" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="topbar" ref={dropdownRef}>
            <div className="container-fluid">
                <div className="topbar-content">
                    {/* Desktop Navigation */}
                    <nav className="topbar-nav d-none d-lg-flex">
                        <img
                            src={logo}
                            alt="Legend IT"
                            className="topbar-brand"
                        />

                        <ul className="topbar-menu">
                            {menus.map((menu, i) => {
                                if (menu.permission && !hasPerms(menu.permission)) return null;

                                if (menu.sub) {
                                    const hasSubPermission = menu.sub.some(sub =>
                                        !sub.permission || hasPermission(sub.permission)
                                    );
                                    if (!hasSubPermission) return null;

                                    return (
                                        <li
                                            key={i}
                                            className={`topbar-item dropdown ${openDropdown === menu.key ? 'open' : ''
                                                } ${isSubmenuActive(menu.sub.map(s => s.path)) ? 'active' : ''
                                                }`}
                                            onMouseEnter={() => setOpenDropdown(menu.key)}
                                            onMouseLeave={() => setOpenDropdown(null)}
                                        >
                                            <div
                                                className="topbar-link dropdown-toggle"
                                                onClick={(e) => toggleDropdown(menu.key, e)}
                                            >

                                                <span>{t(menu.label)}</span>
                                                {/* <i className="fa-solid fa-chevron-down ms-1 dropdown-icon"></i> */}
                                            </div>
                                            {openDropdown === menu.key && (
                                                <div className="dropdown-menu show">
                                                    {menu.sub.map((sub, j) => {
                                                        if (sub.permission && !hasPermission(sub.permission)) return null;
                                                        return (
                                                            <a
                                                                key={j}
                                                                className={`dropdown-item ${isActive(sub.path) ? 'active' : ''}`}
                                                                href={sub.path}
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    handleNavigation(sub.path);
                                                                }}
                                                            >
                                                                <i className={`fa-solid ${sub.icon} me-2`}></i>
                                                                {t(sub.label)}
                                                            </a>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </li>
                                    );
                                }

                                return (
                                    <li key={i} className="topbar-item">
                                        <a
                                            className={`topbar-link ${isActive(menu.path) ? 'active' : ''}`}
                                            href={menu.path}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleNavigation(menu.path);
                                            }}
                                        >
                                            {/* <i className={`fa-solid ${menu.icon} me-1`}></i> */}
                                            <span>{t(menu.label)}</span>
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="mobile-toggle d-lg-none"
                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                    >
                        <i className={`fa-solid ${showMobileMenu ? 'fa-times' : 'fa-bars'}`}></i>
                    </button>

                    {/* User Profile Dropdown */}
                    <div className="topbar-user" ref={profileDropdownRef}>
                        <div className="user-dropdown">
                            <div
                                className="user-dropdown-toggle"
                                onClick={toggleProfileDropdown}
                            >
                                <i className="fa-solid fa-user-circle"></i>
                                <span>{currentUser?.username || "Admin"}</span>
                                <i className={`fa-solid fa-chevron-${openProfileDropdown ? 'up' : 'down'} ms-1`}></i>
                            </div>
                            {openProfileDropdown && (
                                <div className="user-dropdown-menu show">
                                    <a
                                        className="user-dropdown-item"
                                        href="/admin/profile"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleNavigation("/admin/profile");
                                        }}
                                    >
                                        <i className="fa-solid fa-id-badge"></i>
                                        {t("profile")}
                                    </a>
                                    <a
                                        className="user-dropdown-item"
                                        href="/admin/user_setting"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleNavigation("/admin/user_setting");
                                        }}
                                    >
                                        <i className="fa-solid fa-gear"></i>
                                        {t("user_setting")}
                                    </a>
                                    <a
                                        className="user-dropdown-item"
                                        href="/admin/translations"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleNavigation("/admin/translations");
                                        }}
                                    >
                                        <i className="fa-solid fa-gear"></i>
                                        {t("translations")}
                                    </a>
                                    <a
                                        className="user-dropdown-item logout-item"
                                        href="/admin/logout"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleLogout();
                                        }}
                                    >
                                        <i className="fa-solid fa-sign-out-alt"></i>
                                        {t("logout")}
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mobile Navigation */}
                {showMobileMenu && (
                    <div className="mobile-menu d-lg-none">
                        <ul className="mobile-menu-list">
                            {menus.map((menu, i) => {
                                if (menu.permission && !hasPerms(menu.permission)) return null;

                                if (menu.sub) {
                                    const hasSubPermission = menu.sub.some(sub =>
                                        !sub.permission || hasPermission(sub.permission)
                                    );
                                    if (!hasSubPermission) return null;

                                    return (
                                        <div key={i} className="mobile-menu-group">
                                            <div
                                                className="mobile-menu-header"
                                                onClick={() => toggleDropdown(`mobile-${menu.key}`)}
                                            >
                                                <i className={`fa-solid ${menu.icon} me-2`}></i>
                                                <span>{t(menu.label)}</span>
                                                <i className={`fa-solid fa-chevron-${openDropdown === `mobile-${menu.key}` ? 'up' : 'down'} ms-auto`}></i>
                                            </div>
                                            {openDropdown === `mobile-${menu.key}` && (
                                                <div className="mobile-submenu">
                                                    {menu.sub.map((sub, j) => {
                                                        if (sub.permission && !hasPermission(sub.permission)) return null;
                                                        return (
                                                            <a
                                                                key={j}
                                                                className={`mobile-menu-item ${isActive(sub.path) ? 'active' : ''}`}
                                                                href={sub.path}
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    handleNavigation(sub.path);
                                                                }}
                                                            >
                                                                <i className={`fa-solid ${sub.icon} me-2`}></i>
                                                                {t(sub.label)}
                                                            </a>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                }

                                return (
                                    <a
                                        key={i}
                                        className={`mobile-menu-item ${isActive(menu.path) ? 'active' : ''}`}
                                        href={menu.path}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            handleNavigation(menu.path);
                                        }}
                                    >
                                        <i className={`fa-solid ${menu.icon} me-2`}></i>
                                        {t(menu.label)}
                                    </a>
                                );
                            })}

                            {/* Mobile Profile Menu */}
                            <div className="mobile-menu-group">
                                <div
                                    className="mobile-menu-header"
                                    onClick={() => toggleDropdown('mobile-profile')}
                                >
                                    <i className="fa-solid fa-user-circle me-2"></i>
                                    <span>{currentUser?.username || "Admin"}</span>
                                    <i className={`fa-solid fa-chevron-${openDropdown === 'mobile-profile' ? 'up' : 'down'} ms-auto`}></i>
                                </div>
                                {openDropdown === 'mobile-profile' && (
                                    <div className="mobile-submenu">
                                        <a
                                            className="mobile-menu-item"
                                            href="/admin/profile"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleNavigation("/admin/profile");
                                            }}
                                        >
                                            <i className="fa-solid fa-id-badge me-2"></i>
                                            {t("profile")}
                                        </a>
                                        <a
                                            className="mobile-menu-item"
                                            href="/admin/user_setting"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleNavigation("/admin/user_setting");
                                            }}
                                        >
                                            <i className="fa-solid fa-gear me-2"></i>
                                            {t("user_setting")}
                                        </a>
                                        <a
                                            className="mobile-menu-item"
                                            href="/admin/translations"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleNavigation("/admin/translations");
                                            }}
                                        >
                                            <i className="fa-solid fa-gear me-2"></i>
                                            {t("translations")}
                                        </a>
                                        <a
                                            className="mobile-menu-item"
                                            href="#"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleLogout();
                                            }}
                                        >
                                            <i className="fa-solid fa-sign-out-alt me-2"></i>
                                            {t("logout")}
                                        </a>
                                    </div>
                                )}
                            </div>
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}