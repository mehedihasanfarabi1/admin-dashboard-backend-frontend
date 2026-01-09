import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaUser, FaLock } from "react-icons/fa";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { UserAPI } from "../../api/users";
import "../../styles/Login/login.css";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // -----------------------
  // Step 1: Send OTP
  // -----------------------
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) return toast.error("Email required");
    setLoading(true);
    try {
      await UserAPI.requestOTP(email);
      setOtpSent(true);
      toast.success("OTP sent to your email", { autoClose: 2000 });
    } catch (err) {
      console.error(err);
      toast.error("Error sending OTP", { autoClose: 2000 });
    }
    setLoading(false);
  };

  // -----------------------
  // Step 2: Verify OTP
  // -----------------------
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp) return toast.error("OTP required");
    setLoading(true);
    try {
      await UserAPI.verifyOTP(email, otp);
      setOtpVerified(true);
      toast.success("OTP verified! Enter new password", { autoClose: 2000 });
    } catch (err) {
      console.error(err);
      toast.error("Invalid or expired OTP", { autoClose: 2000 });
    }
    setLoading(false);
  };

  // -----------------------
  // Step 3: Reset Password
  // -----------------------
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword) return toast.error("New password required");
    setLoading(true);
    try {
      await UserAPI.resetPassword(email, newPassword);
      toast.success("Password reset successfully!", { autoClose: 2000 });
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      console.error(err);
      toast.error("Error resetting password", { autoClose: 2000 });
    }
    setLoading(false);
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <h3 className="text-center mb-4">Reset Password</h3>

        {/* Step 1: Email */}
        {!otpSent && (
          <form onSubmit={handleSendOTP}>
            <div className="mb-3 input-group">
              <span className="input-group-text">
                <FaUser />
              </span>
              <input
                type="email"
                className="form-control"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary w-100" type="submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {/* Step 2: OTP */}
        {otpSent && !otpVerified && (
          <form onSubmit={handleVerifyOTP}>
            <div className="mb-3 input-group">
              <span className="input-group-text">OTP</span>
              <input
                type="text"
                className="form-control"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary w-100" type="submit" disabled={loading}>
              {loading ? "Verifying OTP..." : "Verify OTP"}
            </button>
          </form>
        )}

        {/* Step 3: New Password */}
        {otpVerified && (
          <form onSubmit={handleResetPassword}>
            <div className="mb-3 input-group">
              <span className="input-group-text">
                <FaLock />
              </span>
              <input
                type={showPass ? "text" : "password"}
                className="form-control"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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
            <button className="btn btn-success w-100" type="submit" disabled={loading}>
              {loading ? "Resetting Password..." : "Reset Password"}
            </button>
          </form>
        )}

        <ToastContainer />
      </div>
    </div>
  );
}

export default ForgotPassword;
