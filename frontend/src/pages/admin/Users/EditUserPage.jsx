import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaUser } from "react-icons/fa";
import api from "../../../api/axios";
import SelectSearch from "../../../components/SelectSearch";
import { UserAPI } from "../../../api/users";
import { fetchRoles } from "../../../api/roles";

function EditUserPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [form, setForm] = useState({
        role_id: null,
        fullname: "",
        username: null,
        email: "",
        phone: "",
        address: "",
    });

    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [roleRes, userRes] = await Promise.all([
                    fetchRoles(),       
                    UserAPI.getById(id) 
                ]);

                setRoles(roleRes.data || []);

                const user = userRes;
                console.log("Fetched user:", user);

                setForm({
                    role_id: user.role_id || user.role?.id || null,
                    fullname: user.fullname || "",
                    username: user.username || "",
                    email: user.email || "",
                    phone: user.phone || "",
                    address: user.address || "",
                });
            } catch (err) {
                console.error(err);
                toast.error("Failed to load user data!");
            }
        };
        loadData();
    }, [id]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const rolesOptions = roles.map((r) => ({ value: r.id, label: r.name }));
    
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            await api.put(`/users/${id}/`, form);
            toast.success("✅ User updated successfully!", { autoClose: 2000 });
            setTimeout(() => navigate("/admin/users"), 1500);
        } catch (err) {
            console.error(err);
            toast.error("❌ Failed to update user!", { autoClose: 2000 });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container my-1" style={{ width: "600px" }}>
            <div className="row justify-content-center">
                <div className="col-lg-12 col-md-10 col-12">
                    <div className="card shadow-lg border-0 rounded-4">
                        <div className="card-body p-3 p-md-3">
                            <h3 className="card-title text-center mb-4 text-primary">
                                <FaUser className="me-2" /> Edit User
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
                                        onChange={(e) =>
                                            setForm({ ...form, role_id: e.target.value })
                                        }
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
                                        value={form.fullname || ""}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {/* Username */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        className="form-control"
                                        value={form.username || ""}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                {/* Email */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={form.email || ""}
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
                                        value={form.phone || ""}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Address */}
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Address</label>
                                    <input
                                        type="text"
                                        name="address"
                                        className="form-control"
                                        value={form.address || ""}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Submit */}
                                <div className="col-12 mt-3">
                                    <button
                                        type="submit"
                                        className="btn btn-success w-100 py-2 fw-semibold"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <span>
                                                <i className="fa fa-spinner fa-spin me-2"></i> Updating...
                                            </span>
                                        ) : (
                                            "Update User"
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

export default EditUserPage;
