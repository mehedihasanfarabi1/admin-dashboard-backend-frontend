import React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import pageTitles from "../../../utils/pageTitle";
import { UserAPI, UserSettingAPI } from "../../../api/users";
import pageTitleMainBodyTop from "../../../utils/pageTitleMainBody";
import OwnerHeader from "../pages/OwnerHeader";
import OwnerSidebar from "../pages/OwnerSidebar";

const BREAKPOINT = 768;

export default function OwnerLayout() {

    const [collapsed, setCollapsed] = useState(false);
    const [showMobile, setShowMobile] = useState(false);
    const [userTheme, setUserTheme] = useState("full");

    useEffect(() => {
        (async () => {
            try {
                const user = await UserAPI.me();
                const data = await UserSettingAPI.getByUser(user.id);
                setUserTheme(data.theme || "full");
            } catch (err) {
                console.error(err);
            }
        })();
    }, []);

    const onHamburgerClick = () => {
        if (window.innerWidth < BREAKPOINT) {
            setShowMobile((v) => !v);
        } else {
            setCollapsed((v) => !v);
        }
    };

    useEffect(() => {
        const onResize = () => {
            if (window.innerWidth >= BREAKPOINT) setShowMobile(false);
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    const closeMobile = () => setShowMobile(false);
    const location = useLocation();
    const navigate = useNavigate();

    const handleBack = () => {
        navigate(-1);
    };

    const handleRefresh = () => {
        window.location.reload();
    };

    const [pageTitle, setPageTitle] = useState("Dashboard");
    const [pageTitleMainBody, setpageTitleMainBody] = useState("Dashboard");

    useEffect(() => {
        const title = pageTitles[location.pathname] ? `Legend IT :: ${pageTitles[location.pathname]}` : "Admin Panel";
        setPageTitle(title);
        document.title = title;
    }, [location]);

    useEffect(() => {
        const titles = pageTitleMainBodyTop[location.pathname] || "Admin Panel";
        setpageTitleMainBody(titles);
    }, [location]);

    return (
        <div className="container-fluid p-0" style={{ marginTop: "2px" }}>
            <OwnerHeader onHamburgerClick={onHamburgerClick} />
            <div className="d-flex">
                <OwnerSidebar
                    collapsed={collapsed}
                    showMobile={showMobile}
                    closeMobile={closeMobile}
                />

                <div className="flex-grow-1 main-content">
                    <div className="header-bar">
                        <div className="left-buttons">
                            <button
                                onClick={handleBack}
                                className="btn btn-sm btn-secondary me-2"
                                style={{ borderRadius: "3px" }}
                            >
                                Back
                            </button>
                            <button
                                onClick={handleRefresh}
                                className="btn btn-sm btn-info text-white me-2"
                                style={{ borderRadius: "3px" }}
                            >
                                Refresh
                            </button>
                        </div>
                        <h2 className="page-title">{pageTitleMainBody}</h2>
                        <div className="right-text">Dashboard</div>
                    </div>

                    <div className="body_part">
                        <Outlet />
                    </div>

                    <div className="footer mt-3"> © {new Date().getFullYear()} Developed By Legend IT Solution.</div>
                </div>
            </div>
        </div>
    );
}
