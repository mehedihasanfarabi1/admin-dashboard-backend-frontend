import React, { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { UserAPI, UserPermissionAPI } from "../api/permissions";
import Swal from "sweetalert2";

function ProtectedRoute({ children, requiredPermissions = [], companyId = null }) {

  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const location = useLocation();
  const nav = useNavigate();

  useEffect(() => {
    const checkAccess = async () => {

      const token = localStorage.getItem("token");
      const exp = localStorage.getItem("token_exp");

      //========== TOKEN MISSING / EXPIRED ==========
      const isExpired = exp && Date.now() >= exp * 1000;

      if (!token || isExpired) {

        if (!isRedirecting) {
          setIsRedirecting(true);
          toast.error("🔒 Session expired, please login again", { autoClose: 1200 });
        }

        setTimeout(() => {
          nav("/");
        }, 1200);

        return; // STOP EXECUTION
      }

      //========== PERMISSION CHECK ==========
      try {
        const user = await UserAPI.me();
        const userPerms = await UserPermissionAPI.getByUser(user.id);

        const userPermissionsArr = [];
        const allowedCompanyIds = new Set();

        userPerms.forEach((p) => {
          (p.companies || []).forEach((cid) => allowedCompanyIds.add(Number(cid)));

          const modules = [
            p.user_module,
            p.company_module,
            // p.product_module,
            // p.party_module,
            // p.hr_module,
            // p.loan_module,
            // p.booking_module,
            // p.pallot_module,
            // p.sr_module,
            // p.delivery_module,
            // p.accounts_module,
            // p.inventory_module,
            // p.settings_module,
            // p.ledger_module,
            // p.account_setting_module,
            // p.bank_setting_module,
            // p.essential_setting_module,
            // p.project_setting_module,
          ];

          modules.forEach((moduleObj) => {
            if (!moduleObj) return;
            Object.entries(moduleObj).forEach(([module, actions]) => {
              Object.entries(actions).forEach(([action, allowed]) => {
                if (allowed) userPermissionsArr.push(`${module}_${action}`);
              });
            });
          });
        });

        const hasPerms = requiredPermissions.every((p) =>
          userPermissionsArr.includes(p)
        );

        const hasCompanyAccess =
          companyId === null || allowedCompanyIds.has(Number(companyId));

        if (!hasPerms || !hasCompanyAccess) {
          if (!isRedirecting) {
            setIsRedirecting(true);
            Swal.fire({
              icon: "error",
              title: "Permission Denied 🚫",
              text: "You are not authorized to access this page.",
            }).then(() => {
              nav(-1); // go back only once
            });
          }
          return; // STOP
        }

        setHasAccess(true);
      } catch (err) {
        console.error("Permission check failed:", err);

        if (!isRedirecting) {
          setIsRedirecting(true);
          Swal.fire({
            icon: "error",
            title: "Permission Denied 🚫",
            text: "You are not authorized to access this page.",
          }).then(() => nav(-1));
        }

        return;
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, [requiredPermissions, companyId, location.pathname]);

  if (loading) return null;
  if (!hasAccess) return null;

  return children;
}

export default ProtectedRoute;
