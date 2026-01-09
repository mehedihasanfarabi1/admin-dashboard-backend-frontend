import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaUser, FaLock } from "react-icons/fa";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import api from "../../../api/axios";
import SelectSearch from "../../../components/SelectSearch";
import { UserAPI } from "../../../api/users";
import { fetchRoles } from "../../../api/roles";

function CreateUserPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role_id: null,
    fullname: null,
    username: null,
    email: "",
    phone: "",
    address: null,
    password: "",
    confirm_password: "",
  });
  const [role, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // 🔹 Load companies and factories
  useEffect(() => {
    const loadData = async () => {
      try {
        const roleRes = await fetchRoles();
        const userRes = await UserAPI.list();

        setRoles(roleRes.data || []);
        setUsers(userRes.data || []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load roles/users data!");
      }
    };
    loadData();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const rolesOptions = role.map((c) => ({ value: c.id, label: c.name }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      toast.error("❌ Passwords do not match!", { autoClose: 2000 });
      return;
    }

    if (users.some((u) => u.email === form.email)) {
      toast.warning("⚠️ Email already exists!", { autoClose: 2000 });
      return;
    }

    try {
      setLoading(true);
      await api.post("register/", form);
      toast.success("✅ User created successfully!", { autoClose: 2000 });
      setTimeout(() => navigate("/admin/users"), 1500);
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to create user!", { autoClose: 2000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container my-1" style={{ width: "600px" }}>
      <div className="row justify-content-center">
        <div className="col-lg-12 col-md-10 col-12">
          <div className="card shadow-lg border-0">
            <div className="card-body p-3 p-md-3">
              <h3 className="card-title text-center mb-4 text-primary">
                <FaUser className="me-2" /> Create New User
              </h3>
              <hr />
              <form onSubmit={handleSubmit} className="row g-3">

                {/* Role */}
                <div className="col-md-6">
                  <SelectSearch
                    label="Role"
                    name="role_id"
                    options={rolesOptions}
                    value={form.role_id}
                    onChange={handleChange}
                    placeholder="Select Role"
                    required
                  />
                </div>

                {/* Full Name */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input
                    type="text"
                    name="fullname"
                    className="form-control"
                    placeholder="Enter full name"
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Username */}
                {/* <div className="col-md-6">
                  <label className="form-label fw-semibold">Username</label>
                  <input
                    type="text"
                    name="username"
                    className="form-control"
                    placeholder="Enter username"
                    onChange={handleChange}
                    required
                  />
                </div> */}

                {/* Email */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Email</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="Enter email"
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Phone */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Phone</label>
                  <input
                    type="text"
                    name="phone"
                    className="form-control"
                    placeholder="Enter phone"
                    onChange={handleChange}
                  />
                </div>

                {/* Address */}
                <div className="col-md-12">
                  <label className="form-label fw-semibold">Address</label>
                  <input
                    type="text"
                    name="address"
                    className="form-control"
                    placeholder="Enter address"
                    onChange={handleChange}
                  />
                </div>

                {/* Password */}
                <div className="col-md-12">
                  <div className="row">
                    <div className="col-md-6 mb-1">
                      <div className="input-group">
                        <span className="input-group-text">
                          <FaLock />
                        </span>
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
                    </div>

                    <div className="col-md-6 mb-1">
                      <div className="input-group">
                        <span className="input-group-text">
                          <FaLock />
                        </span>
                        <input
                          type={showConfirm ? "text" : "password"}
                          name="confirm_password"
                          className="form-control"
                          placeholder="Confirm Password"
                          onChange={handleChange}
                          required
                        />
                        <span
                          className="input-group-text"
                          style={{ cursor: "pointer" }}
                          onClick={() => setShowConfirm(!showConfirm)}
                        >
                          {showConfirm ? <IoMdEyeOff /> : <IoMdEye />}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <div className="col-12 mt-3">
                  <button
                    type="submit"
                    className="btn btn-primary w-100 py-2 fw-semibold"
                    disabled={loading}
                  >
                    {loading ? (
                      <span>
                        <i className="fa fa-spinner fa-spin me-2"></i> Creating...
                      </span>
                    ) : (
                      "Create User"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer position="top-right" />
    </div>
  );
}

export default CreateUserPage;
