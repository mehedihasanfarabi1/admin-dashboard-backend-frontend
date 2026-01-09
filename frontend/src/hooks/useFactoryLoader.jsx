import { useEffect, useState, useCallback } from "react";
import { FactoryAPI } from "../api/company";
import { getCurrentUser } from "../utils/currentUser";
import { UserPermissionAPI } from "../api/permissions";
import { toast } from "react-toastify";
import { SessionApi } from './../api/settingsApi';

export default function useFactoryLoader(editFactoryId = null) {
  const [companyId, setCompanyId] = useState(null);
  const [factories, setFactories] = useState([]);
  const currentYear = new Date().getFullYear();
  const [session, setSession] = useState([
    {
      id: "temp",
      code: currentYear,
      is_default: true,
    },
  ]);
  const [selectedFactory, setSelectedFactory] = useState(null);
  const [selectedSession, setSelectedSession] = useState({
    id: "temp",
    code: currentYear,
    is_default: true,
  });
  const [loading, setLoading] = useState(true);

  const loadFactories = useCallback(async () => {
    setLoading(true);
    try {
      // Load factories and current user
      const [factoryData, sessionData, user] = await Promise.all([FactoryAPI.list(), SessionApi.getDropdown(), getCurrentUser()]);
      
      setFactories(factoryData || []);
      if (Array.isArray(sessionData) && sessionData.length > 0) {
        setSession(sessionData);

        const defaultSession =
          sessionData.find((s) => s.is_default === true) || currentYear;

        setSelectedSession(defaultSession);
      }

      let userCompanyId = null;
      let userFactoryId = null;

      // Check if user has company/factory in profile
      if (user?.company?.id) userCompanyId = user.company.id;
      if (user?.factory?.id) userFactoryId = user.factory.id;

      // If not, get from permissions
      if (!userCompanyId || !userFactoryId) {
        const perms = await UserPermissionAPI.getByUser(user.id);
        if (Array.isArray(perms) && perms.length > 0) {
          const firstPerm = perms[0]; // first permission set

          // First company from permission
          if (!userCompanyId && firstPerm.companies?.length > 0) {
            userCompanyId = firstPerm.companies[0];
          }

          // First factory from permission
          if (!userFactoryId && firstPerm.factories) {
            const firstCompanyKey = Object.keys(firstPerm.factories)[0];
            const factoryList = firstPerm.factories[firstCompanyKey] || [];
            if (factoryList.length > 0) {
              const f = factoryList[0];
              userFactoryId = typeof f === "object" ? f.factory_id || f.id : f;
            }
          }
        }
      }

      setCompanyId(userCompanyId);

      // Determine selected factory
      const preselect = editFactoryId || userFactoryId || (factoryData?.length > 0 ? factoryData[0]?.id : null);
      setSelectedFactory(preselect);
    } catch (err) {
      console.error("❌ Factory load failed:", err);
      toast.error("⚠️ Factory data load failed!");
    } finally {
      setLoading(false);
    }
  }, [editFactoryId]);

  useEffect(() => {
    loadFactories();
  }, [loadFactories]);

  const reloadFactories = useCallback(() => loadFactories(), [loadFactories]);

  return {
    factories,
    selectedFactory,
    setSelectedFactory,
    loading,
    companyId,
    selectedSession,
    setSelectedSession,
    session,
    reloadFactories,
  };
}
