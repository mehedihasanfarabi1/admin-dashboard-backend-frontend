import React, { createContext, useContext, useEffect, useState } from "react";
import { UserAPI } from "../api/permissions";
import { UserSettingAPI } from "../api/users";

const UserContext = createContext();

export const UserSettingProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [settings, setSettings] = useState({ item_per_page: 50 });
  const [loading, setLoading] = useState(true);

  const loadUserData = async () => {
    try {
      const user = await UserAPI.me();
      setCurrentUser(user);

      const setting = await UserSettingAPI.getByUser(user.id);
      if (setting && setting.item_per_page) {
        setSettings(setting);
      } else {
        setSettings({ item_per_page: 50 });
      }
    } catch (err) {
      console.error(err);
      //   Swal.fire("Error", "User or setting load failed", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, []);

  return (
    <UserContext.Provider
      value={{
        currentUser,
        settings,
        loading,
        reloadUserData: loadUserData,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
