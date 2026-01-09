import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../contexts/TranslationContext";
import "../../styles/dashboard.css";
import { UserAPI, UserPermissionAPI } from "../../api/permissions";

export default function Dashboard() {
  const { t } = useTranslation("");
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const user = await UserAPI.me();
        const userPerms = await UserPermissionAPI.getByUser(user.id);
        setPermissions(userPerms || []);

      } catch (err) {
        console.error("❌ Permission load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPermissions();
  }, []);

  const hasPermission = (module) => {
    if (!permissions.length) return false;

    return permissions.some((perm) => {
      const val = perm[module];

      if (!val) return false;

      if (typeof val === "object") {
        return Object.keys(val).length > 0;
      }

      if (Array.isArray(val)) {
        return val.length > 0;
      }

      return !!val;
    });
  };

  // Dashboard Cards
  const cards = [
    { title: t("products"), icon: "fa-solid fa-box-open", link: "/admin/products", module: "product_module" },
    { title: t("Party Type"), icon: "fa-solid fa-users-gear", link: "/admin/party/types", module: "party_module" },
    { title: t("pallot"), icon: "fa-solid fa-warehouse", link: "/admin/pallot/list", module: "pallot_module" },
    { title: t("sr"), icon: "fa-solid fa-hand-holding-dollar", link: "/admin/sr/list", module: "sr_module" },
    { title: t("Loan"), icon: "fa-solid fa-money-check-dollar", link: "/admin/loan/types", module: "loan_module" },
    { title: t("booking"), icon: "fa-solid fa-calendar-check", link: "/admin/booking/list", module: "booking_module" },
    { title: t("account"), icon: "fa-solid fa-file-invoice-dollar", link: "/admin/account_setting/heads", module: "accounts_module" },
    { title: t("Delivery"), icon: "fa-solid fa-file-invoice-dollar", link: "/admin/delivery/list", module: "delivery_module" },
  ];

  return (
    <div className="pro-wrap">
      <section className="dashboard-card-section">
        <div className="dashboard-card-grid">
          {cards.some((c) => hasPermission(c.module)) ? (
            cards.map((c, i) =>
              hasPermission(c.module) ? (
                <Link
                  to={c.link}
                  key={i}
                  className="dashboard-card"
                  style={{ textDecoration: "none" }}
                >
                  <i className={c.icon}></i>
                  <span>{c.title}</span>
                </Link>
              ) : null
            )
          ) : (
            <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "blue" }}>
              No permission available for you
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
