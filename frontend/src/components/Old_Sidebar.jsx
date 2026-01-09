import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "../contexts/TranslationContext";
import { UserAPI, UserPermissionAPI } from "../api/permissions";
import "../styles/main.css";

export default function Sidebar({ collapsed, showMobile, closeMobile }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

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
      user_permissions: ["/admin/permissions", "/admin/users", "/admin/users/roles", "/admin/users/permissions", "/admin/permission-designer"],
      company_info: ["/admin/companies", "/admin/business-types", "/admin/factories"],
      account_setting: ["/admin/account_setting/heads", "/admin/account_setting/subheads", "/admin/account_setting/custom_account", "/admin/account_setting/report_type", "/admin/account_setting/title_setting"],
      essential_settings: ["/admin/party-types", "/admin/party-list", "/admin/loan-types","/admin/product-types", "/admin/categories", "/admin/units", "/admin/unit-sizes", "/admin/unit-conversions", "/admin/product-size-settings"],
      products: ["/admin/products",],
      party_type: ["/admin/party-commissions", "/admin/party-ledger", "/admin/daily-stock-report", "/admin/stock-report", "/admin/stock-loan-report", "/admin/stock-loan-report-details", "/admin/unpaid-loan-report", "/admin/commission-report"],
      project_setting: ["/admin/bag-types", "/admin/conditions", "/admin/pc-settings", "/admin/shed-settings", "/admin/general-settings", "/admin/basic-settings", "/admin/transaction-settings", "/admin/translations"],
      booking: ["/admin/booking_type", "/admin/booking",],
      sr: ["/admin/sr", "/admin/add-sr"],
      pallet: ["/admin/pallet", "/admin/pallet_location", "/admin/pallet_list"],
      loan: ["/admin/loan-unpaid", "/admin/loan-adjust-item-type", "/admin/loan-adjust", "/admin/loan-adjust-item", "/admin/loan-advance-payment", "/admin/loan-advance-payment-item", "/admin/loan-advance-receive", "/admin/loan-advance-receive-item", "/admin/loan-payment-sr", "/admin/loan-payment-sr-item", "/admin/loan-receive-sr", "/admin/loan-receive-sr-item"],
      delivery: ["/admin/delivery", "/admin/add-delivery"],
      accounts: ["/admin/accounts", "/admin/account-head"],
      bank: ["/admin/bank", "/admin/add-bank"],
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

  // Menu configuration
  const menus = [
    { label: "Dashboard", icon: "fa-house", path: "/admin" },
    {
      label: "Users", icon: "fa-user", key: "user_permissions", permission: "company_module",
      sub: [
        { label: "Roles", icon: "fa-slack", path: "/admin/users/roles" },
        { label: "User List", icon: "fa-users", path: "/admin/users" },
        { label: "Permissions", icon: "fa-file", path: "/admin/permissions" },
      ]
    },
    {
      label: "Company", icon: "fa-building", key: "company_info", permission: "company_module",
      sub: [
        { label: "Company List", icon: "fa-city", path: "/admin/companies" },
        { label: "Business Types", icon: "fa-briefcase", path: "/admin/business-types" },
        { label: "Factory", icon: "fa-industry", path: "/admin/factories" },
      ]
    },
    {
      label: "account_setting", icon: "fa-building", key: "account_setting", permission: "account_setting_module",
      sub: [
        { label: "head_list", icon: "fa-book", path: "/admin/account_setting/heads" },
        { label: "subhead_list", icon: "fa-book", path: "/admin/account_setting/subheads" },
        { label: "custom_account_list", icon: "fa-book", path: "/admin/account_setting/custom_account" },
        { label: "report_type_list", icon: "fa-book", path: "/admin/account_setting/report_type" },
        { label: "title_setting", icon: "fa-book", path: "/admin/account_setting/title_setting" },
      ]
    },
    {
      label: "Essential Settings", icon: "fa-gear", key: "essential_settings", permission: "project_setting_module",
      sub: [
        { label: "Party Type", icon: "fa-plus", path: "/admin/party-types" },
        { label: "Party List", icon: "fa-list", path: "/admin/party-list" },
        { label: "Loan Type", icon: "fa-list", path: "/admin/loan-types" },
        { label: "Products Type", icon: "fa-list", path: "/admin/product-types" },
        { label: "Categories", icon: "fa-tags", path: "/admin/categories" },
        { label: "Units", icon: "fa-ruler", path: "/admin/units" },
        { label: "Unit Sizes", icon: "fa-up-right-and-down-left-from-center", path: "/admin/unit-sizes" },
        { label: "Unit Conversion", icon: "fa-right-left", path: "/admin/unit-conversions" },
        { label: "Products Size Settings", icon: "fa-sliders", path: "/admin/product-size-settings" },

      ]
    },

    {
      label: "Project Settings", icon: "fa-gear", key: "project_setting", permission: "project_setting_module",
      sub: [
        { label: "Bag Type", icon: "fa-ruler-combined", path: "/admin/bag-types" },
        { label: "Conditions", icon: "fa-circle-check", path: "/admin/conditions" },
        { label: "PC Settings", icon: "fa-computer", path: "/admin/pc-settings" },
        { label: "Shed Settings", icon: "fa-warehouse", path: "/admin/shed-settings" },
        { label: "General Settings", icon: "fa-sliders", path: "/admin/general-settings" },
        { label: "Basic Settings", icon: "fa-cogs", path: "/admin/basic-settings" },
        { label: "Transaction Settings", icon: "fa-exchange-alt", path: "/admin/transaction-settings" },
        { label: "Language Settings", icon: "fa-language", path: "/admin/translations" },
      ]
    },
    {
      label: "Party / Agent", icon: "fa-people-group", key: "party_type", permission: "party_module",
      sub: [

        // { label: "Party Commission", icon: "fa-percent", path: "/admin/party-commissions" },
        { label: "Party Ledger", icon: "fa-book", path: "/admin/party-ledger" },
        { label: "Daily Stock Report", icon: "fa-calendar-day", path: "/admin/daily-stock-report" },
        { label: "Stock Report", icon: "fa-boxes", path: "/admin/stock-report" },
        { label: "Stock And Loan Report", icon: "fa-file-invoice-dollar", path: "/admin/stock-loan-report" },
        { label: "Stock And Loan Report Details", icon: "fa-file-alt", path: "/admin/stock-loan-report-details" },
        { label: "Unpaid Loan Report", icon: "fa-money-bill-wave", path: "/admin/unpaid-loan-report" },
        { label: "Commission Report", icon: "fa-chart-line", path: "/admin/party-commissions" },
      ],
    },
    {
      label: "Products", icon: "fa-box", key: "products", permission: "product_module",
      sub: [
        { label: "Products", icon: "fa-boxes-stacked", path: "/admin/products" },

      ]
    },
    {
      label: "booking", icon: "fa-calendar-check", key: "booking", permission: "booking_module",
      sub: [
        { label: "Booking Type", icon: "fa-plus", path: "/admin/booking_type" },
        { label: "Booking & Contract ", icon: "fa-plus", path: "/admin/booking" }
      ]
    },
    {
      label: "Loan",
      icon: "fa-hand-holding-dollar",
      key: "loan",
      permission: "loan_module",
      sub: [
        { label: "Advance Payment", icon: "fa-money-bill-wave", path: "/admin/loan-advance-payment" },
        { label: "Advance Payment Item", icon: "fa-file-invoice-dollar", path: "/admin/loan-advance-payment-item" },
        { label: "Loan Adjust", icon: "fa-sliders", path: "/admin/loan-adjust" },
        { label: "Loan Adjust Item", icon: "fa-list-check", path: "/admin/loan-adjust-item" },
        { label: "Loan Adjust Item Type", icon: "fa-list-check", path: "/admin/loan-adjust-item-type" },
        { label: "Loan Unpaid", icon: "fa-clock", path: "/admin/loan-unpaid" },
        { label: "Loan Advance Receive", icon: "fa-hand-holding-usd", path: "/admin/loan-advance-receive" },
        { label: "Loan Advance Receive Item", icon: "fa-file-invoice", path: "/admin/loan-advance-receive-item" },
        { label: "Loan Payment SR", icon: "fa-credit-card", path: "/admin/loan-payment-sr" },
        { label: "Loan Payment SR Item", icon: "fa-list-ul", path: "/admin/loan-payment-sr-item" },
        { label: "Loan Receive SR", icon: "fa-stroopwafel", path: "/admin/loan-receive-sr" },
        { label: "Loan Receive SR Item", icon: "fa-file-lines", path: "/admin/loan-receive-sr-item" },
      ],
    },

    // {
    //   label: "sr", icon: "fa-user-tie", key: "sr", permission: "sr_module",
    //   sub: [
    //     { label: "sr list", icon: "fa-list", path: "/admin/sr" }
    //   ]
    // },
    // {
    //   label: "pallot", icon: "fa-location-dot", key: "pallet", permission: "pallot_module",
    //   sub: [
    //     { label: "pallot_list", icon: "fa-list", path: "/admin/pallet" },
    //     { label: "pallot_location", icon: "fa-location-dot", path: "/admin/pallet_location" },
    //     { label: "pallot", icon: "fa-calendar-check", path: "/admin/pallet_list" },
    //   ]
    // },
    // {
    //   label: "delivery", icon: "fa-truck", key: "delivery",
    //   sub: [
    //     { label: "Add Delivery", icon: "fa-plus", path: "/admin/add-delivery" },
    //     { label: "Delivery list", icon: "fa-list", path: "/admin/delivery" },
    //   ]
    // },
    // {
    //   label: "Accounts", icon: "fa-building-columns", key: "accounts", permission: "accounts_module",
    //   sub: [
    //     { label: "account head", icon: "fa-list", path: "/admin/account-head" }
    //   ]
    // },
    // {
    //   label: "bank", icon: "fa-building-columns", key: "bank",
    //   sub: [
    //     { label: "add bank", icon: "fa-plus", path: "/admin/add-bank" },
    //     { label: "bank list", icon: "fa-list", path: "/admin/bank" },
    //   ]
    // },
    // { label: "profile", icon: "fa-user", path: "/admin/profile" },
    // { label: "home_settings", icon: "fa-sliders", path: "/admin/home-settings" },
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
                  <li onClick={() => toggle(menu.key)} className={isSubmenuActive(menu.sub.map(s => s.path)) ? "active-parent" : ""}>
                    <i className={`fa-solid ${menu.icon} me-2`}></i>
                    <span>{t(menu.label)}</span>
                    <i className="fa-solid fa-chevron-down ms-auto"></i>
                  </li>
                  <ul className={`submenu ms-4 ${open[menu.key] ? "" : "d-none"}`}>
                    {menu.sub.map((sub, j) => {
                      if (sub.permission && !hasPermission(sub.permission)) return null;
                      return (
                        <li key={j} className={isActive(sub.path) ? "active" : ""} onClick={() => linkClicked(sub.path)}>
                          <i className={`fa-solid ${sub.icon} me-2`}></i> <span>{t(sub.label)}</span>
                        </li>
                      );
                    })}
                  </ul>
                </React.Fragment>
              );
            }

            return (
              <li key={i} className={isActive(menu.path) ? "active" : ""} onClick={() => linkClicked(menu.path)}>
                <i className={`fa-solid ${menu.icon} me-2`}></i> <span>{t(menu.label)}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}