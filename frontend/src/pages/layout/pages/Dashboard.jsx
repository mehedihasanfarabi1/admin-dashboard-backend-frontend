import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../contexts/TranslationContext";
import "../../../styles/dashboard.css";
import { UserAPI, UserPermissionAPI } from "../../../api/permissions";

export default function OwnerDashboard() {
  const { t } = useTranslation("dashboard");

  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const user = await UserAPI.me();
        const userPerms = await UserPermissionAPI.getByUser(user.id);
        // console.log("✅ User Permissions:", userPerms);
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

  const cards = [
    { title: t("company"), icon: "fa-solid fa-city", link: "/owner/companies", module: "company_module" },
  ];

  return (
    <div className="pro-wrap">
      <section className="dashboard-card-section">
        {cards.some((c) => hasPermission(c.module)) ? (
          <div className="dashboard-card-grid"> {/* full width */}
            {cards.map((c, i) =>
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
            )}
          </div>
        ) : (
          <div
            className="dashboard-card-grid"
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: "50px",
            }}
          >
            <p style={{ color: "blue", textAlign: "center" }}>
              No permission available for you
            </p>
          </div>
        )}
      </section>
    </div>

  );
}
