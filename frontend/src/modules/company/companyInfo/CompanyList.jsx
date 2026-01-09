import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaEdit, FaTrash } from "react-icons/fa";
import ActionBar from "../../../components/common/ActionBar";
import useFastData from "../../../hooks/useFetch";
import { UserAPI, UserPermissionAPI } from "../../../api/permissions";
import { CompanyAPI } from "../../../api/company";
import { useAuth } from "../../../contexts/AuthContexts";

export default function CompanyList() {
  const nav = useNavigate();
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const {hasPermission,currentUser} = useAuth()
  // 🟢 Fetch company list
  const { data: allRows = [], refetch } = useFastData({
    key: "companies",
    apiFn: CompanyAPI.list,
    enabled: !!currentUser,
    staleTime: 1,
    initialData: [],
  });

  // 🟢 Filter by search
  const filteredRows = allRows.filter((r) =>
    [r.name, r.email, r.phone].join(" ").toLowerCase().includes(search.toLowerCase())
  );

  // 🟢 Selection toggle
  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // 🟢 Delete handler
  const handleDelete = async () => {
    if (!selected.length) return;

    if (!hasPermission("company_delete")) {
      return Swal.fire("❌ Access Denied", "You don't have delete permission", "error");
    }

    const confirm = await Swal.fire({
      title: "Delete selected?",
      icon: "warning",
      showCancelButton: true,
    });

    if (!confirm.isConfirmed) return;

    try {
      for (let id of selected) {
        await CompanyAPI.remove(id);
      }
      toast.warning("Company deleted successfully", { autoClose: 1000 });
      setSelected([]);
      refetch();
    } catch (err) {
      Swal.fire(
        "⚠️ Cannot Delete",
        "This company has active related records. Delete them first.",
        "warning"
      );
    }
  };

  const handleImport = async (file) => {
    if (!file) return;
    try {
      await CompanyAPI.bulk_import(file);
      Swal.fire("✅ Imported!", "Records saved successfully", "success");
      refetch();
    } catch (err) {
      Swal.fire("❌ Failed", err.response?.data?.error || "Import failed", "error");
    }
  };
  if (!hasPermission("company_view")) {
    return <p className="text-center mt-2 fs-5">🚫 You don’t have access to this page</p>;
  }
  return (
    <div className=" mt-0">
      <ActionBar
        title="Company List"
        onCreate={() =>
          hasPermission("company_create")
            ? nav('/owner/companies/new')
            : Swal.fire("❌ Access Denied", "You don't have create permission", "error")
        }
        showCreate={hasPermission("company_create")}
        onDelete={handleDelete}
        showDelete={hasPermission("company_delete")}
        selectedCount={selected.length}
        data={filteredRows}
        exportFileName="companies"
        showExport={hasPermission("company_view")}
        onImport={handleImport}
      />

      <div className="d-flex gap-2 mb-3 flex-wrap">
        <input
          className="form-control"
          placeholder="Search..."
          style={{ maxWidth: 250 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-secondary" onClick={() => setSearch("")}>
          Clear
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered table-hover table-striped mb-0">
          <thead className="table-primary">
            <tr>
              <th className="text-center" style={{ width: "5%" }}>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th className="text-center" style={{ width: "12%" }}>Actions</th>
              <th className="text-center" style={{ width: "5%" }}>
                <input
                  type="checkbox"
                  checked={selected.length === filteredRows.length && filteredRows.length > 0}
                  onChange={(e) =>
                    setSelected(e.target.checked ? filteredRows.map((r) => r.id) : [])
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
                  <td>{r.name}</td>
                  <td>{r.email || "-"}</td>
                  <td>{r.phone || "-"}</td>
                  <td className="text-center">
                    <FaEdit
                      className="text-primary me-3"
                      size={18}
                      title="Edit"
                      onClick={() => {
                        if (hasPermission("company_edit"))
                          nav(`/owner/companies/${r.id}`);
                        else Swal.fire("❌ Access Denied", "No edit permission", "error");
                      }}
                      style={{
                        cursor: hasPermission("company_edit") ? "pointer" : "not-allowed",
                        opacity: hasPermission("company_edit") ? 1 : 0.5,
                      }}
                    />

                    <FaTrash
                      className="text-danger"
                      size={18}
                      title="Delete"
                      onClick={() => {
                        if (hasPermission("company_delete")) {
                          setSelected([r.id]);
                          handleDelete();
                        } else {
                          Swal.fire("❌ Access Denied", "No delete permission", "error");
                        }
                      }}
                      style={{
                        cursor: hasPermission("company_delete") ? "pointer" : "not-allowed",
                        opacity: hasPermission("company_delete") ? 1 : 0.5,
                      }}
                    />
                  </td>

                  <td className="text-center">
                    <input
                      type="checkbox"
                      checked={selected.includes(r.id)}
                      onChange={() => toggleSelect(r.id)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center text-muted">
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
