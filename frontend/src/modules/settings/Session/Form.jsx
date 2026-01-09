import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SessionApi } from "../../../api/settingsApi";
import { toast, ToastContainer } from "react-toastify";
import { useAuth } from "../../../contexts/AuthContexts";
import Swal from "sweetalert2";
import DatePickers from "../../../components/DatePicker";

export default function SessionForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { hasPermission } = useAuth();
    const isEditMode = !!id;

    const [formData, setFormData] = useState({
        code: new Date().getFullYear(),
        name: "",
        start_date: null,
        end_date: null,
        is_active: true,
        is_default: false,
        is_locked: false,
        is_archived: false,
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isEditMode) {
            fetchSession();
        }
    }, [id]);

    const fetchSession = async () => {
        try {
            const data = await SessionApi.get(id);
            setFormData({
                ...data,
                start_date: data.start_date?.split("T")[0] || "",
                end_date: data.end_date?.split("T")[0] || "",
            });
        } catch (err) {
            toast.error("Failed to load session");
            navigate("/admin/settings/session/list");
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.code) newErrors.code = "Code is required";
        if (!formData.name.trim()) newErrors.name = "Name is required";
        if (!formData.start_date) newErrors.start_date = "Start date is required";
        if (!formData.end_date) newErrors.end_date = "End date is required";

        if (formData.start_date && formData.end_date) {
            const start = new Date(formData.start_date);
            const end = new Date(formData.end_date);
            if (start > end) {
                newErrors.end_date = "End date must be greater than start date";
            }
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            if (!isEditMode) {
                const res = await SessionApi.checkCode(formData.code);

                if (res.exists) {
                    setErrors({ code: "This session year already exists" });
                    toast.error("❌ Session year already exists!");
                    setLoading(false);
                    return;
                }
            }

            if (isEditMode) {
                await SessionApi.update(id, formData);
                toast.success("✅ Session updated successfully!");
            } else {
                await SessionApi.create(formData);
                toast.success("✅ Session created successfully!");
            }

            setTimeout(() => {
                navigate("/admin/settings/session/list");
            }, 1500);
        } catch (err) {
            console.error("Save error:", err);

            // Handle validation errors from backend
            if (err.response?.data) {
                const backendErrors = err.response.data;
                const fieldErrors = {};
                Object.keys(backendErrors).forEach(key => {
                    if (Array.isArray(backendErrors[key])) {
                        fieldErrors[key] = backendErrors[key][0];
                    }
                });
                setErrors(fieldErrors);
            }

            toast.error(err.response?.data?.error || "Failed to save session");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        if (isEditMode && hasPermission("session_view")) {
            navigate(`/admin/settings/session/list`);
        } else if (hasPermission("session_view")) {
            navigate("/admin/settings/session/list");
        } else {
            navigate("/admin/dashboard");
        }
    };

    return (
        <div className="container-fluid py-1">
            <div className="row justify-content-center">
                <div className="col-md-8">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white border-0 text-center">
                            <h5 className="card-title mb-0">
                                {isEditMode ? "Edit Session" : "Create New Session"}
                            </h5>
                        </div>

                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="row g-2">
                                    {/* Session Year Dropdown */}
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Session Year <span className="text-danger">*</span>
                                        </label>

                                        <select
                                            name="code"
                                            className={`form-select ${errors.code ? "is-invalid" : ""}`}
                                            value={formData.code}
                                            onChange={handleChange}
                                            disabled={isEditMode}
                                        >
                                            <option value="">Select Year</option>

                                            {(() => {
                                                const currentYear = new Date().getFullYear();
                                                const years = [];

                                                for (let i = -5; i <= 5; i++) {
                                                    years.push(currentYear + i);
                                                }

                                                return years.map((year) => (
                                                    <option key={year} value={year}>
                                                        {year}
                                                    </option>
                                                ));
                                            })()}
                                        </select>

                                        {errors.code && (
                                            <div className="invalid-feedback">{errors.code}</div>
                                        )}

                                    </div>

                                    {/* Name */}
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Session Name <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Financial Year "
                                            maxLength="50"
                                        />
                                        {errors.name && (
                                            <div className="invalid-feedback">{errors.name}</div>
                                        )}
                                    </div>

                                    {/* Start Date */}
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Start Date <span className="text-danger">*</span>
                                        </label>

                                        <DatePickers
                                            label="Start Date"
                                            value={formData.start_date}
                                            onChange={(date) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    start_date: date,
                                                }))
                                            }
                                            placeholder="Select start date"
                                            error={errors.start_date}
                                        />

                                        {errors.start_date && (
                                            <div className="invalid-feedback d-block">
                                                {errors.start_date}
                                            </div>
                                        )}
                                    </div>

                                    {/* End Date */}
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            End Date <span className="text-danger">*</span>
                                        </label>

                                        <DatePickers
                                            label="End Date"
                                            value={formData.end_date}
                                            onChange={(date) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    end_date: date,
                                                }))
                                            }
                                            placeholder="Select end date"
                                            error={errors.end_date}
                                           
                                        />

                                        {errors.end_date && (
                                            <div className="invalid-feedback d-block">
                                                {errors.end_date}
                                            </div>
                                        )}
                                    </div>

                                    {/* Status Toggles */}
                                    <div className="col-12">
                                        <div className="border rounded p-3">
                                            <h6 className="mb-3">Session Settings</h6>
                                            <div className="row g-3">
                                                <div className="col-md-3">
                                                    <div className="form-check form-switch">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            name="is_active"
                                                            id="is_active"
                                                            checked={formData.is_active}
                                                            onChange={handleChange}
                                                        />
                                                        <label className="form-check-label" htmlFor="is_active">
                                                            Active Session
                                                        </label>
                                                        <small className="d-block text-muted">Current working session</small>
                                                    </div>
                                                </div>

                                                <div className="col-md-3">
                                                    <div className="form-check form-switch">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            name="is_default"
                                                            id="is_default"
                                                            checked={formData.is_default}
                                                            onChange={handleChange}
                                                        />
                                                        <label className="form-check-label" htmlFor="is_default">
                                                            Default Session
                                                        </label>
                                                        <small className="d-block text-muted">Fallback session</small>
                                                    </div>
                                                </div>

                                                <div className="col-md-3">
                                                    <div className="form-check form-switch">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            name="is_locked"
                                                            id="is_locked"
                                                            checked={formData.is_locked}
                                                            onChange={handleChange}
                                                        />
                                                        <label className="form-check-label" htmlFor="is_locked">
                                                            Locked
                                                        </label>
                                                        <small className="d-block text-muted">Write protection</small>
                                                    </div>
                                                </div>

                                                <div className="col-md-3">
                                                    <div className="form-check form-switch">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            name="is_archived"
                                                            id="is_archived"
                                                            checked={formData.is_archived}
                                                            onChange={handleChange}
                                                        />
                                                        <label className="form-check-label" htmlFor="is_archived">
                                                            Archived
                                                        </label>
                                                        <small className="d-block text-muted">Hide old sessions</small>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Form Actions */}
                                    <div className="col-12">
                                        <div className="d-flex justify-content-end gap-2 pt-3 border-top">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                onClick={handleCancel}
                                                disabled={loading}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                        Saving...
                                                    </>
                                                ) : isEditMode ? (
                                                    "Update Session"
                                                ) : (
                                                    "Create Session"
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <ToastContainer position="top-right" autoClose={3000} />
        </div>
    );
}