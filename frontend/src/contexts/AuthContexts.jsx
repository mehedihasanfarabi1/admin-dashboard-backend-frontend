import React, { createContext, useContext, useEffect, useState } from "react";
import { UserAPI, UserPermissionAPI } from "../api/users";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserAndPermissions = async () => {
            try {
                const user = await UserAPI.me();
                setCurrentUser(user);

                let perms = await UserPermissionAPI.getByUser(user.id);

                if (!Array.isArray(perms)) {
                    perms = [perms].filter(Boolean);
                }
                const userPerms = [];

                perms.forEach((p) => {
                    Object.keys(p || {}).forEach((moduleKey) => {
                        const module = p[moduleKey];
                        if (typeof module === "object" && module !== null) {
                            Object.entries(module).forEach(([key, actions]) => {
                                if (typeof actions === "object") {
                                    Object.entries(actions).forEach(([action, allowed]) => {
                                        if (allowed && isNaN(key) && isNaN(action)) {
                                            userPerms.push(`${key}_${action}`);
                                        }
                                    });
                                }
                            });
                        }
                    });
                });

                setPermissions(userPerms);
            } catch (err) {
                console.error("AuthContext error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchUserAndPermissions();
    }, []);

    const hasPermission = (permKey) => {
        if (!permKey) return false;
        return permissions.includes(permKey);
    };

    return (
        <AuthContext.Provider value={{ currentUser, permissions, hasPermission, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
