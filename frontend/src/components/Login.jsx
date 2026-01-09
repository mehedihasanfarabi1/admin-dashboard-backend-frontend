// Login.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaUser, FaLock } from "react-icons/fa";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import "../styles/Login/login.css";

// JWT decode
export function parseJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);

  // Auto-login / redirect if token valid
  useEffect(() => {
    const token = localStorage.getItem("token");
    const exp = Number(localStorage.getItem("token_exp"));

    if (!token || !exp) return;

    const currentTime = Date.now() / 1000;

    if (currentTime >= exp) {
      toast.warning("🔒 Session expired! Please login again.", {
        autoClose: 1200,
      });
      localStorage.clear();
      return;
    }

    const decoded = parseJwt(token);
    if (!decoded) return;

    if (!window.__role_redirect_done__) {
      window.__role_redirect_done__ = true;
      if (decoded.is_superuser) {
        navigate("/owner", { replace: true });
      } else {
        navigate("/admin", { replace: true });
      }
    }

    // Set timeout for auto logout based on backend token_exp
    const timeout = (exp - currentTime) * 1000;
    const timer = setTimeout(() => {
      localStorage.clear();
      toast.info("🔒 Session expired! Please login again.", { autoClose: 1200 });
      navigate("/", { replace: true });
    }, timeout);

    return () => clearTimeout(timer);
  }, [navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthenticating(true);
    try {
      const res = await axios.post("http://localhost:8000/api/login/", form);
      const { access, refresh, user } = res.data;

      // Decode token expiration
      const decoded = parseJwt(access);
      const exp = decoded?.exp; // seconds

      localStorage.setItem("token", access);
      localStorage.setItem("refresh", refresh);
      localStorage.setItem("token_exp", exp);

      toast.success("Login successful!", { position: "top-right", autoClose: 1000 });
      // Auto logout timer
      const currentTime = Date.now() / 1000;
      const timeout = (exp - currentTime) * 1000;
      setTimeout(() => {
        localStorage.clear();
        toast.info("🔒 Session expired! Please login again.", { autoClose: 1200 });
        navigate("/", { replace: true });
      }, timeout);

      setTimeout(() => {
        setAuthenticating(false);
        if (user?.is_superuser) {
          navigate("/owner");
        } else {
          navigate("/admin");
        }
      }, 1000);

    } catch (err) {
      console.error(err);
      setAuthenticating(false);
      toast.error("Wrong email or password!", { position: "top-right", autoClose: 2000 });
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <h3 className="text-center mb-4">User Login</h3>

        <form onSubmit={handleSubmit}>
          <div className="mb-3 input-group">
            <span className="input-group-text"><FaUser /></span>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Email"
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3 input-group">
            <span className="input-group-text"><FaLock /></span>
            <input
              type={showPass ? "text" : "password"}
              name="password"
              className="form-control"
              placeholder="Password"
              onChange={handleChange}
              required
            />
            <span
              className="input-group-text"
              style={{ cursor: "pointer" }}
              onClick={() => setShowPass(!showPass)}
            >
              {showPass ? <IoMdEyeOff /> : <IoMdEye />}
            </span>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="form-check">
              <input type="checkbox" className="form-check-input" id="remember" />
              <label htmlFor="remember" className="form-check-label">Remember Me</label>
            </div>
            <a href="/forgot-password" className="text-decoration-none text-black">Forgot password?</a>
          </div>

          <button
            className="btn btn-primary w-100"
            type="submit"
            disabled={authenticating}
          >
            {authenticating ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Authenticating...
              </>
            ) : "Login"}
          </button>
        </form>

        <ToastContainer className="top-right" />
      </div>
    </div>
  );
}

export default Login;
