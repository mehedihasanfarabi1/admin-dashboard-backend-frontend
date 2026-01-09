import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit, FaTrash, FaCog } from "react-icons/fa";
import ActionBar from "../../../components/common/ActionBar";
import SelectSearch from "../../../components/SelectSearch";
import useFastData from "../../../hooks/useFetch";

import { FactoryAPI, CompanyAPI, BusinessTypeAPI } from "../../../api/company";
import { UserAPI, UserPermissionAPI } from "../../../api/permissions";
import { useAuth } from "../../../contexts/AuthContexts";

export default function FactoryList() {
  const nav = useNavigate();
  const {hasPermission} = useAuth()
  const [selectedRows, setSelectedRows] = useState([]);
  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [btFilter, setBtFilter] = useState("");

  // ✅ Fetch current user
  const { data: currentUser } = useFastData({
    key: "currentUser",
    apiFn: UserAPI.me,
    staleTime: 0,
    initialData: {},
  });

  const canView = hasPermission("factory_view");
  const canCreate = hasPermission("factory_create");
  const canEdit = hasPermission("factory_edit");
  const canDelete = hasPermission("factory_delete");

  // ✅ Fetch data (only when user exists)
  const { data: factories = [], refetch: refetchFactories } = useFastData({
    key: "factories",
    apiFn: FactoryAPI.list,
    enabled: !!currentUser && canView,
    staleTime: 0,
    initialData: [],
  });

  const { data: companies = [] } = useFastData({
    key: "companies",
    apiFn: CompanyAPI.list,
    enabled: !!currentUser && canView,
    staleTime: 0,
    initialData: [],
  });

  const { data: businessTypes = [] } = useFastData({
    key: "businessTypes",
    apiFn: BusinessTypeAPI.list,
    enabled: !!currentUser && canView,
    staleTime: 0,
    initialData: [],
  });

  // ✅ Filtering logic
  const filteredRows = factories.filter((f) =>
    (!companyFilter || f.company?.id === Number(companyFilter)) &&
    (!btFilter || f.business_type?.id === Number(btFilter)) &&
    (
      f.name?.toLowerCase().includes(search.toLowerCase()) ||
      f.short_name?.toLowerCase().includes(search.toLowerCase()) ||
      f.address?.toLowerCase().includes(search.toLowerCase())
    )
  );

  // ✅ Delete handler
  const handleDelete = async () => {
    if (!selectedRows.length) return;

    if (!canDelete)
      return Swal.fire("❌ Access Denied", "You don't have permission", "error");

    const confirm = await Swal.fire({
      title: `Delete ${selectedRows.length} factory(s)?`,
      icon: "warning",
      showCancelButton: true,
    });

    if (!confirm.isConfirmed) return;

    try {
      for (let id of selectedRows) await FactoryAPI.remove(id);
      toast.warning("Deleted successfully", { autoClose: 1000 });
      setSelectedRows([]);
      refetchFactories();
    } catch (err) {
      let message =
        err?.response?.data?.detail ||
        err?.message ||
        "Something went wrong";
      if (typeof message === "object") {
        message = Object.values(message).flat().join(", ");
      }
      Swal.fire("⚠️ Cannot Delete", message, "warning");
    }
  };

  const handleImport = async (file) => {
    if (!file) return;
    try {
      await FactoryAPI.bulk_import(file);
      Swal.fire("✅ Imported!", "Records saved successfully", "success");
      refetchFactories();
    } catch (err) {
      Swal.fire("❌ Failed", err.response?.data?.error || "Import failed", "error");
    }
  };

  // ✅ Toggle active/inactive
  const toggleClick = async (id) => {
    try {
      const res = await FactoryAPI.toggle_status(id);
      toast.success(`Factory ${res.is_active ? "Activated" : "Deactivated"}`);
      refetchFactories();
    } catch {
      Swal.fire("❌ Error", "Failed to update status", "error");
    }
  };

  // ✅ Company & BusinessType options
  const companyOptions = companies.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const btOptions = businessTypes.map((bt) => ({
    value: bt.id,
    label: bt.name,
  }));


  // ✅ UI
  return (
    <div className="">
      <ActionBar
        title="Factory List"
        onCreate={() =>
          canCreate
            ? nav("/admin/factories/new")
            : Swal.fire("❌ Access Denied", "", "error")
        }
        onDelete={handleDelete}
        selectedCount={selectedRows.length}
        data={filteredRows}
        exportFileName="factory_list"
        showCreate={canCreate}
        onImport={handleImport}
        showDelete={canDelete}
        showExport={canView}
      />

      {/* 🔍 Filter Section */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
        <SelectSearch
          options={companyOptions}
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          placeholder="-- All Companies --"
        />

        <SelectSearch
          options={btOptions}
          value={btFilter}
          onChange={(e) => setBtFilter(e.target.value)}
          placeholder="-- All Business Types --"
        />

        <input
          className="form-control"
          placeholder="Search..."
          style={{ maxWidth: 250 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          className="btn btn-danger"
          onClick={() => {
            setSearch("");
            setCompanyFilter("");
            setBtFilter("");
          }}
        >
          Clear
        </button>
      </div>

      {/* 🧾 Table */}
      <div className="table-responsive">
        <table className="table table-bordered table-hover table-striped mb-0">
          <thead className="table-primary">
            <tr>
              <th className="text-center" style={{ width: "4%" }}>#</th>
              <th>Company</th>
              <th>Business Type</th>
              <th>Factory Name</th>
              <th>Short Name</th>
              <th>Address</th>
              <th>Status</th>
              <th style={{ width: "20%" }} className="text-center" >Actions</th>
              <th className="text-center" style={{ width: "4%" }}>
                <input
                  type="checkbox"
                  checked={
                    selectedRows.length === filteredRows.length &&
                    filteredRows.length > 0
                  }
                  onChange={(e) =>
                    setSelectedRows(
                      e.target.checked ? filteredRows.map((r) => r.id) : []
                    )
                  }
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length ? (
              filteredRows.map((r, i) => (
                <tr key={r.id}>
                  <td className="text-center">{i + 1}</td>
                  <td>{r.company?.name || "-"}</td>
                  <td>{r.business_type?.name || "-"}</td>
                  <td>{r.name}</td>
                  <td>{r.short_name || "-"}</td>
                  <td>{r.address || "-"}</td>
                  <td className="text-center " style={{ color: "#ff0000ff", fontWeight: 500 }}>
                    {/* <button
                      className={`btn btn-sm ${r.is_active ? "btn-primary" : "btn-secondary"
                        }`}
                      onClick={() => toggleClick(r.id)}
                    > */}
                    {r.is_active ? "Active" : "Inactive"}
                    {/* </button> */}
                  </td>
                  {/* Dropdown Actions */}

                  {/* <td className="text-center">
                    <div className="dropdown">
                      <FaCog
                        className="text-secondary"
                        size={20}
                        style={{ cursor: "pointer" }}
                        id={`dropdownMenuButton-${r.id}`}
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                        data-bs-display="static"
                      />
                      <ul
                        className="dropdown-menu"
                        aria-labelledby={`dropdownMenuButton-${r.id}`}
                        style={{ fontSize: 14 }}
                      >
                        <li>
                          <button
                            className="dropdown-item"
                            onClick={() =>
                              canEdit
                                ? nav(`/admin/factories/${r.id}`)
                                : Swal.fire("❌ Access Denied", "", "error")
                            }
                          >
                            Edit
                          </button>
                        </li>
                        <li>
                          <button
                            className="dropdown-item text-danger"
                            onClick={() => {
                              if (canDelete) {
                                setSelectedRows([r.id]);
                                handleDelete();
                              } else {
                                Swal.fire("❌ Access Denied", "", "error");
                              }
                            }}
                          >
                            Delete
                          </button>
                        </li>
                        <li>
                          <hr className="dropdown-divider" />
                        </li>
                        <li>
                          <button
                            className="dropdown-item"
                            onClick={() => {
                              nav(`/admin/basic-settings/factory/${r.id}`);
                            }}
                          >
                            Basic Setting
                          </button>
                        </li>
                        <li>
                          <button className="dropdown-item" onClick={() => { nav(`/admin/general_setting/factory/${r.id}`) }}>General Setting</button>
                        </li>
                        <li>
                          <button className="dropdown-item" onClick={() => { nav(`/admin/transaction_setting/factory/${r.id}`) }} >Transaction Setting</button>
                        </li>
                      </ul>
                    </div>
                  </td> */}

                  {/* *************************** */}

                  {/* Button Actions */}
                  <td className="text-center">
                    <div className="d-flex justify-content-center flex-wrap gap-1">
                      {/* Edit Button */}
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() =>
                          canEdit
                            ? nav(`/admin/factories/${r.id}`)
                            : Swal.fire("❌ Access Denied", "", "error")
                        }
                      >
                        Edit
                      </button>

                      {/* Delete Button */}
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => {
                          if (canDelete) {
                            setSelectedRows([r.id]);
                            handleDelete();
                          } else {
                            Swal.fire("❌ Access Denied", "", "error");
                          }
                        }}
                      >
                        Delete
                      </button>

                      {/* Basic Setting Button */}
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => nav(`/admin/basic-settings/factory/${r.id}`)}
                      >
                        Basic
                      </button>

                      {/* General Setting Button */}
                      <button
                        className="btn btn-sm btn-outline-info"
                        onClick={() => nav(`/admin/general_setting/factory/${r.id}`)}
                      >
                        General
                      </button>

                      {/* Transaction Setting Button */}
                      <button
                        className="btn btn-sm btn-outline-success"
                        onClick={() => nav(`/admin/transaction_setting/factory/${r.id}`)}
                      >
                        Transaction
                      </button>
                    </div>
                  </td>

                  <td className="text-center">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(r.id)}
                      onChange={() =>
                        setSelectedRows((prev) =>
                          prev.includes(r.id)
                            ? prev.filter((x) => x !== r.id)
                            : [...prev, r.id]
                        )
                      }
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="text-center">
                  No data
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <ToastContainer position="top-right" />
    </div>
  );
}
