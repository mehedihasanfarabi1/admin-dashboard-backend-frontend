import React, { useEffect, useState } from "react";
import {fetchRoles,createRole,updateRole,deleteRole,} from "../../../api/roles";
import ActionBar from "../../../components/common/ActionBar";
import { FaEdit, FaTrash } from "react-icons/fa";
import { ToastContainer,toast } from 'react-toastify';
import Swal from "sweetalert2";

export default function RolesList() {
    const [roles, setRoles] = useState([]);
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [form, setForm] = useState({ id: null, name: "" });
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        loadRoles();
    }, []);

    const loadRoles = async () => {
        const res = await fetchRoles();
        setRoles(res.data);
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name) return;

        if (form.id) {
            await updateRole(form.id, { name: form.name });
            toast.success("Role updated successfully!",1000);
        } else {
            await createRole({ name: form.name });
            toast.success("Role created successfully!",1000);
        }

        setForm({ id: null, name: "" });
        setShowModal(false);
        loadRoles();
    };

    const handleDelete = async (ids) => {
        if (!ids || !ids.length)
            return toast.warning("No Role selected!",1000);

        const confirm = await Swal.fire({
            title: `Delete ${ids.length} role(s)?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete",
        });
        if (!confirm.isConfirmed) return;

        try {
            for (let id of ids) await deleteRole(id);
            toast.success("Role deleted successfully!",1000);
            if (ids.length > 1) setSelectedRoles([]);
            loadRoles();
        } catch (err) {
            toast.error("Role deleted failed",1000)
        }
    };

    const toggleSelectRole = (id) => {
        setSelectedRoles((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const selectAll = (e) => {
        setSelectedRoles(e.target.checked ? roles.map((r) => r.id) : []);
    };

    return (
        <div className="">
            <ActionBar
                title="Roles List"
                onCreate={() => {
                    setForm({ id: null, name: "" });
                    setShowModal(true);
                }}
                showCreate={true}
                onDelete={() => handleDelete(selectedRoles)}
                showDelete={selectedRoles.length > 0}
                selectedCount={selectedRoles.length}
            />

            {/* ✅ Roles Table */}
            <div className="table-responsive shadow-sm ">
                <table className="table table-bordered table-hover align-middle text-center">
                    <thead className="table-primary">
                        <tr>

                            <th style={{ width: "4%" }}>SL</th>
                            <th>Role Name</th>
                            <th>Action</th>
                            <th>
                                <input
                                    type="checkbox"
                                    onChange={selectAll}
                                    checked={selectedRoles.length === roles.length && roles.length > 0}
                                />
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {roles.length ? (
                            roles.map((role, index) => (
                                <tr key={role.id}>

                                    <td>{index + 1}</td>
                                    <td className="fw-semibold">{role.name}</td>
                                    <td style={{ width: "7%" }}>
                                        <div className="d-flex justify-content-center gap-2">
                                            <FaEdit
                                                className="text-info"
                                                size={18}
                                                title="Edit"
                                                onClick={() => {
                                                    setForm({ id: role.id, name: role.name });
                                                    setShowModal(true);
                                                }}
                                                style={{ cursor: "pointer" }}
                                            />
                                            <FaTrash
                                                className="text-danger"
                                                size={18}
                                                title="Delete"
                                                onClick={() => handleDelete([role.id])} // 🔹 ID directly পাঠানো
                                                style={{ cursor: "pointer" }}
                                            />
                                        </div>
                                    </td>

                                    <td style={{ width: "4%" }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedRoles.includes(role.id)}
                                            onChange={() => toggleSelectRole(role.id)}
                                        />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="text-center py-3">
                                    No roles found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* ✅ Modal for Create/Edit Role */}
            {showModal && (
                <div
                    className="modal fade show"
                    style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4">
                            <div className="modal-header bg-primary text-white">
                                <h5 className="modal-title mb-0">{form.id ? "Edit Role" : "Create Role"}</h5>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowModal(false)}
                                ></button>
                            </div>
                            <div className="modal-body p-4">
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Role Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            placeholder="Enter role name"
                                            className="form-control"
                                            required
                                        />
                                    </div>
                                    <div className="d-flex justify-content-end gap-2 mt-4">
                                        <button
                                            type="button"
                                            className="btn btn-light border"
                                            onClick={() => setShowModal(false)}
                                        >
                                            Cancel
                                        </button>
                                        <button type="submit" className="btn btn-success px-4">
                                            {form.id ? "Update" : "Save"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <ToastContainer className="top-right"  />
        </div>
    );
}
