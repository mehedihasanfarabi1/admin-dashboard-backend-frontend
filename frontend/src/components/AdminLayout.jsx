import React from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import pageTitles from "../utils/pageTitle";
import { UserAPI, UserSettingAPI } from "../api/users";
import pageTitleMainBodyTop from "../utils/pageTitleMainBody";
import TopBar from "./TopBar";
import InlineLoader from './../helper/InlineLoader';

const BREAKPOINT = 768;

export default function AdminLayout() {
  const [loadingTheme, setLoadingTheme] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [showMobile, setShowMobile] = useState(false);
  const [userTheme, setUserTheme] = useState(null)

  useEffect(() => {
    (async () => {
      try {
        const user = await UserAPI.me();
        const data = await UserSettingAPI.getByUser(user.id);
        setUserTheme(data?.theme || "full");
      } catch (err) {
        console.error(err);
        setUserTheme("full");
      } finally {
        setLoadingTheme(false);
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

  const [title, setTitle] = useState("");
  const [bgColor, setBgColor] = useState("#3498db");
  const location = useLocation();

  useEffect(() => {
    setTitle(document.title);
    if (location.pathname === "/admin") setBgColor("#e74c3c");
    else if (location.pathname === "/contact") setBgColor("#2ecc71");
    else setBgColor("#3498db");
  }, [location]);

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

  if (loadingTheme) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <InlineLoader size={30} />
      </div>
    );
  }

  return (
    <div className="container-fluid p-0" style={{ marginTop: "2px" }}>
      {userTheme === "sidebar" && (
        <>
          <Header onHamburgerClick={onHamburgerClick} />
          <div className="d-flex">
            <Sidebar collapsed={collapsed} showMobile={showMobile} closeMobile={closeMobile} />
            <div className="flex-grow-1 main-content">
              {/* Content Topbar */}
              <div className="header-bar">
                <div className="left-buttons">
                  <button onClick={handleBack} className="btn btn-sm btn-secondary me-2">
                    <i className="fa-solid fa-arrow-left me-1"></i> Back
                  </button>
                  <button onClick={handleRefresh} className="btn btn-sm btn-info text-white me-2">
                    <i className="fa-solid fa-sync-alt me-1"></i> Refresh
                  </button>
                </div>
                <h2 className="page-title">{pageTitleMainBody}</h2>
                <div className="right-text">
                  <i className="fa-solid fa-tachometer-alt me-1"></i> Dashboard
                </div>
              </div>
              <div className="body_part">
                <Outlet />
              </div>
            </div>
          </div>
        </>
      )}

      {userTheme === "full" && (
        <div >
          <TopBar />
          <div className="main-content-topbar">
            {/* Content Topbar */}
            <div className="header-bar">
              <div className="left-buttons">
                <button onClick={handleBack} className="btn btn-sm btn-secondary me-1">
                  <i className="fa-solid fa-arrow-left me-1"></i> Back
                </button>
                <button onClick={handleRefresh} className="btn btn-sm btn-info text-white me-2">
                  <i className="fa-solid fa-sync-alt me-1"></i> Refresh
                </button>
              </div>
              <h2 className="page-title">{pageTitleMainBody}</h2>
              <div className="right-text">
                <i className="fa-solid fa-tachometer-alt me-1"></i> Dashboard
              </div>
            </div>
            <div className="body_part">
              <Outlet />
            </div>
          </div>
        </div>
      )}

      <div className="footer mt-2" style={{fontSize:"16px"}}>
        © {new Date().getFullYear()} Developed By <span className="fw-bold" style={{color:"#1A237E"}}> Legend IT Solution.</span>
      </div>
    </div>
  );
}
