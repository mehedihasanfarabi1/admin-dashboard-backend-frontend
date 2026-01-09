import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit, FaTrash } from "react-icons/fa";
import ActionBar from "../../../components/common/ActionBar";
import SelectSearch from "../../../components/SelectSearch";
import useFastData from "../../../hooks/useFetch";
import { BusinessTypeAPI, CompanyAPI } from "../../../api/company";
import { UserAPI, UserPermissionAPI } from "../../../api/permissions";

export default function BusinessTypeList() {
  const nav = useNavigate();
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");

  // 🟢 Current user load
  const { data: currentUser } = useFastData({
    key: "currentUser",
    apiFn: UserAPI.me,
    staleTime: 5 * 60 * 1000,
    initialData: {},
  });

  // 🟢 User permissions load
  const { data: userPerms = [] } = useFastData({
    key: ["userPermissions", currentUser?.id],
    apiFn: () => UserPermissionAPI.getByUser(currentUser.id),
    enabled: !!currentUser,
    staleTime: 5 * 60 * 1000,
    initialData: [],
  });

  // 🟢 Business Type list load
  const { data: allRows = [], refetch } = useFastData({
    key: "businessTypes",
    apiFn: BusinessTypeAPI.list,
    enabled: !!currentUser,
    staleTime: 1, // always refresh if needed
    initialData: [],
  });

  // 🟢 Extract user permissions
  const permissions = [];
  userPerms.forEach((p) => {
    const businessModule = p.company_module || {};
    Object.entries(businessModule).forEach(([module, actions]) => {
      Object.entries(actions).forEach(([action, allowed]) => {
        if (allowed) permissions.push(`${module}_${action}`);
      });
    });
  });

  const canCreate = permissions.includes("business_type_create");
  const canEdit = permissions.includes("business_type_edit");
  const canDelete = permissions.includes("business_type_delete");
  const canView = permissions.includes("business_type_view");

  // 🟢 Filter data
  const filtered = allRows.filter(
    (r) =>
      (r.name.toLowerCase().includes(search.toLowerCase()) ||
        (r.description || "").toLowerCase().includes(search.toLowerCase()))
  );

  // 🟢 Toggle select
  const toggleSelect = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  // 🟢 Delete selected
  const onDelete = async () => {
    if (!selected.length) return;

    if (!canDelete)
      return Swal.fire("❌ Access Denied", "You don't have delete permission", "error");

    const result = await Swal.fire({
      title: `Delete ${selected.length} item(s)?`,
      icon: "warning",
      showCancelButton: true,
    });
    if (!result.isConfirmed) return;

    try {
      for (let id of selected) {
        await BusinessTypeAPI.remove(id);
      }
      toast.warning("Deleted successfully", { autoClose: 1000 });
      setSelected([]);
      refetch();
    } catch (err) {
      Swal.fire(
        "⚠️ Cannot Delete",
        "This business type has child records. Delete them first.",
        "warning"
      );
    }
  };

  // 🟢 Import handler
  const handleImport = async (file) => {
    if (!file) return;
    try {
      await BusinessTypeAPI.bulk_import(file);
      Swal.fire("✅ Imported!", "Records saved successfully", "success");
      refetch();
    } catch (err) {
      Swal.fire("❌ Failed", err.response?.data?.error || "Import failed", "error");
    }
  };


  if (!canView) {
    return (
      <div className="container mt-3 text-center">
        <h5 className="text-danger">Access Denied</h5>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="">
      <ActionBar
        title="Business Type List"
        onCreate={
          canCreate
            ? () => nav("/admin/business-types/new")
            : () => Swal.fire("❌ Access Denied", "No create permission", "error")
        }
        onDelete={onDelete}
        selectedCount={selected.length}
        data={filtered}
        exportFileName="business_types"
        showCreate={canCreate}
        onImport={handleImport}
        showDelete={canDelete}
        showExport={canView}
        showPrint={canView}
      />

      <div className="d-flex gap-2 mb-3 flex-wrap">
        <input
          type="text"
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
          }}
          style={{ borderRadius: "3px" }}
        >
          Clear
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-striped table-bordered">
          <thead className="table-light">
            <tr className="bg-primary text-white">
              <th style={{ width: 60 }}>SN</th>
              <th>Business Type</th>
              <th>Short Name</th>
              <th style={{ width: 150 }}>Actions</th>
              <th style={{ width: 50 }}>
                <input
                  type="checkbox"
                  checked={selected.length === filtered.length && filtered.length > 0}
                  onChange={(e) =>
                    setSelected(e.target.checked ? filtered.map((r) => r.id) : [])
                  }
                  disabled={!canDelete}
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length ? (
              filtered.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td>{r.name}</td>
                  <td>{r.short_name}</td>
                  <td className="text-center">
                    <FaEdit
                      className="text-primary me-3"
                      size={18}
                      title="Edit"
                      onClick={() =>
                        canEdit
                          ? nav(`/admin/business-types/${r.id}`)
                          : Swal.fire("❌ Access Denied", "No edit permission", "error")
                      }
                      style={{
                        cursor: canEdit ? "pointer" : "not-allowed",
                        opacity: canEdit ? 1 : 0.5,
                      }}
                    />

                    <FaTrash
                      className="text-danger"
                      size={18}
                      title="Delete"
                      onClick={() => {
                        if (canDelete) {
                          setSelected([r.id]);
                          onDelete();
                        } else {
                          Swal.fire("❌ Access Denied", "No delete permission", "error");
                        }
                      }}
                      style={{
                        cursor: canDelete ? "pointer" : "not-allowed",
                        opacity: canDelete ? 1 : 0.5,
                      }}
                    />
                  </td>

                  <td>
                    <input
                      type="checkbox"
                      checked={selected.includes(r.id)}
                      onChange={() => toggleSelect(r.id)}
                      disabled={!canDelete}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center text-muted">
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
