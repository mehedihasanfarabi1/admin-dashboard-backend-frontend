// components/Session/SessionList.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { FaEdit, FaTrash, FaCheck, FaTimes, FaLock, FaArchive, FaEye, FaCalendarAlt } from "react-icons/fa";
import ActionBar from "../../../components/common/ActionBar";
import { SessionApi } from "../../../api/settingsApi";
import { toast, ToastContainer } from "react-toastify";
import Pagination from "../../../components/common/Pagination";
import { useAuth } from "../../../contexts/AuthContexts";
import "react-toastify/dist/ReactToastify.css";
import "./SessionList.css"; // Optional CSS for styling

export default function SessionList() {
  const navigate = useNavigate();
  const { hasPermission, currentUser } = useAuth();

  const [selectedRows, setSelectedRows] = useState([]);
  const [filters, setFilters] = useState({
    code: "",
    name: "",
    is_active: "",
    is_default: "",
    is_locked: "",
    is_archived: "",
  });

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  // Fetch session data
  const fetchSessions = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const data = await SessionApi.list();
      setRows(data);
      setTotalCount(data.length);
    } catch (err) {
      console.error("Error fetching sessions:", err);
      toast.error("Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [currentUser]);

  // Filter rows
  const filteredRows = rows.filter((session) => {
    const codeMatch = !filters.code ||
      session.code?.toLowerCase().includes(filters.code.toLowerCase());
    const nameMatch = !filters.name ||
      session.name?.toLowerCase().includes(filters.name.toLowerCase());
    const activeMatch = !filters.is_active ||
      String(session.is_active) === filters.is_active;
    const defaultMatch = !filters.is_default ||
      String(session.is_default) === filters.is_default;
    const lockedMatch = !filters.is_locked ||
      String(session.is_locked) === filters.is_locked;
    const archivedMatch = !filters.is_archived ||
      String(session.is_archived) === filters.is_archived;

    return codeMatch && nameMatch && activeMatch && defaultMatch && lockedMatch && archivedMatch;
  });

  // Pagination calculations
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentRows = filteredRows.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredRows.length / rowsPerPage);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleClear = () => {
    setFilters({
      code: "",
      name: "",
      is_active: "",
      is_default: "",
      is_locked: "",
      is_archived: "",
    });
    setCurrentPage(1);
  };

  const toggleSelectRow = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked) => {
    setSelectedRows(checked ? currentRows.map((r) => r.id) : []);
  };

  const handleDelete = async () => {
    if (!selectedRows.length) {
      toast.warning("Please select at least one session to delete");
      return;
    }

    if (!hasPermission("session_delete")) {
      Swal.fire("❌ Access Denied", "You don't have permission to delete sessions", "error");
      return;
    }

    const confirm = await Swal.fire({
      title: "Delete Selected Sessions?",
      text: `This will delete ${selectedRows.length} session(s). This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete!",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    try {
      await Promise.all(selectedRows.map((id) => SessionApi.remove(id)));
      setSelectedRows([]);
      fetchSessions();
      toast.success("✅ Sessions deleted successfully!");
    } catch (err) {
      console.error("Delete error:", err);
      Swal.fire(
        "❌ Delete Failed",
        err.response?.data?.error || "Cannot delete sessions. They might be in use.",
        "error"
      );
    }
  };

  const handleStatusToggle = async (id, action) => {
    try {
      if (action === "activate") {
        await SessionApi.activate(id);
        toast.success("✅ Session activated successfully!");
      } else if (action === "deactivate") {
        await SessionApi.deactivate(id);
        toast.success("✅ Session deactivated successfully!");
      }
      fetchSessions();
    } catch (err) {
      console.error("Status toggle error:", err);
      toast.error("Failed to update session status");
    }
  };

  const handleImport = async (file) => {
    if (!file) return;

    const confirm = await Swal.fire({
      title: "Import Sessions?",
      text: "This will import sessions from the selected file.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Import",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    try {
      await SessionApi.bulk_import(file);
      fetchSessions();
      Swal.fire("✅ Imported!", "Sessions imported successfully", "success");
    } catch (err) {
      console.error("Import error:", err);
      Swal.fire("❌ Import Failed", err.response?.data?.error || "Import failed", "error");
    }
  };

  const handleExport = async () => {
    try {
      const response = await SessionApi.export();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `sessions_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("✅ Export successful!");
    } catch (err) {
      console.error("Export error:", err);
      toast.error("Export failed");
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB");
  };

  // Status badge component
  const StatusBadge = ({ value, type }) => {
    const badgeClass = value
      ? type === "active" ? "badge bg-success"
        : type === "default" ? "badge bg-primary"
          : type === "locked" ? "badge bg-warning text-dark"
            : "badge bg-secondary"
      : "badge bg-light text-dark border";

    return (
      <span className={badgeClass}>
        {value ? (
          <>
            <FaCheck className="me-1" size={10} />
            {type === "active" ? "Active" :
              type === "default" ? "Default" :
                type === "locked" ? "Locked" :
                  "Archived"}
          </>
        ) : (
          <>
            <FaTimes className="me-1" size={10} />
            {type === "active" ? "Inactive" :
              type === "default" ? "Not Default" :
                type === "locked" ? "Unlocked" :
                  "Active"}
          </>
        )}
      </span>
    );
  };

  if (!hasPermission("session_view")) {
    return (
      <div className="text-center mt-5">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">🚫 Access Denied</h4>
          <p>You don't have permission to view sessions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <div className="card border-0 shadow-sm">
        <div className="card-body p-1">
          {/* Action Bar */}
          <ActionBar
            title="Financial Sessions"
            subtitle="Manage financial year sessions"
            onCreate={() => navigate("/admin/settings/session/list/new")}
            showCreate={hasPermission("session_create")}
            onDelete={handleDelete}
            showDelete={hasPermission("session_delete") && selectedRows.length > 0}
            selectedCount={selectedRows.length}
            data={rows}
            onImport={handleImport}
            showImport={hasPermission("session_import")}
            onExport={handleExport}
            showExport={hasPermission("session_export")}
            exportFileName="sessions"
            searchPlaceholder="Search sessions..."
            onSearch={(term) => handleFilterChange("name", term)}
          />

          {/* Filters */}
          <div className="row g-2 mb-2 mt-1">
            <div className="col-md-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Code"
                value={filters.code}
                onChange={(e) => handleFilterChange("code", e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Name"
                value={filters.name}
                onChange={(e) => handleFilterChange("name", e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={filters.is_active}
                onChange={(e) => handleFilterChange("is_active", e.target.value)}
              >
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={filters.is_default}
                onChange={(e) => handleFilterChange("is_default", e.target.value)}
              >
                <option value="">Default Status</option>
                <option value="true">Default</option>
                <option value="false">Not Default</option>
              </select>
            </div>

            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={filters.is_locked}
                onChange={(e) => handleFilterChange("is_locked", e.target.value)}
              >
                <option value="">Lock Status</option>
                <option value="true">Locked</option>
                <option value="false">Unlocked</option>
              </select>
            </div>

            <div className="col-md-2 d-flex gap-2">
              <button
                className="btn btn-primary btn-sm flex-fill"
                onClick={fetchSessions}
              >
                <FaEye className="me-1" /> Filter
              </button>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={handleClear}
              >
                Clear
              </button>
            </div>
          </div>


          {/* Table */}
          <div className="table-responsive">
            <table className="table table-hover table-sm align-middle table-bordered text-center">
              <thead className="table-primary">
                <tr>
                  <th width="50">#</th>
                  <th>Code</th>
                  <th>Session Name</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  {/* <th>Duration</th> */}
                  <th>Status</th>
                  <th>Default</th>
                  <th>Locked</th>
                  <th>Archived</th>
                  <th width="150">Actions</th>
                  <th width="50">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={selectedRows.length === currentRows.length && currentRows.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="12" className="text-center py-4">
                      <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                      Loading sessions...
                    </td>
                  </tr>
                ) : currentRows.length > 0 ? (
                  currentRows.map((session, index) => (
                    <tr
                      key={session.id}
                      className={`
                        ${session.is_active ? '' : 'table-secondary'}
                        ${session.is_default ? 'table-x' : ''}
                        ${selectedRows.includes(session.id) ? 'table-selected' : ''}
                      `}
                    >
                      <td>{indexOfFirst + index + 1}</td>
                      <td>
                        <span className="badge bg-dark">{session.code}</span>
                      </td>
                      <td>
                        {session.name}
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaCalendarAlt className="me-2 text-muted" />
                          {formatDate(session.start_date)}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaCalendarAlt className="me-2 text-muted" />
                          {formatDate(session.end_date)}
                        </div>
                      </td>
                      {/* <td>
                        <small className="text-muted">
                          {session.start_date && session.end_date ?
                            `${new Date(session.end_date).getFullYear() - new Date(session.start_date).getFullYear()} Year(s)`
                            : '-'}
                        </small>
                      </td> */}
                      <td>
                        <StatusBadge value={session.is_active} type="active" />
                      </td>
                      <td>
                        <StatusBadge value={session.is_default} type="default" />
                      </td>
                      <td>
                        <StatusBadge value={session.is_locked} type="locked" />
                      </td>
                      <td>
                        <StatusBadge value={session.is_archived} type="archived" />
                      </td>
                      <td>
                        <div className="btn-group btn-group-sm" role="group">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => navigate(`/admin/settings/session/list/${session.id}`)}
                            title="Edit"
                            disabled={!hasPermission("session_edit")}
                          >
                            <FaEdit />
                          </button>

                          {session.is_active ? (
                            <button
                              className="btn btn-outline-warning"
                              onClick={() => handleStatusToggle(session.id, "deactivate")}
                              title="Deactivate"
                              disabled={!hasPermission("session_edit")}
                            >
                              <FaTimes />
                            </button>
                          ) : (
                            <button
                              className="btn btn-outline-success"
                              onClick={() => handleStatusToggle(session.id, "activate")}
                              title="Activate"
                              disabled={!hasPermission("session_edit")}
                            >
                              <FaCheck />
                            </button>
                          )}

                          <button
                            className="btn btn-outline-danger"
                            onClick={() => {
                              setSelectedRows([session.id]);
                              handleDelete();
                            }}
                            title="Delete"
                            disabled={!hasPermission("session_delete")}
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={selectedRows.includes(session.id)}
                          onChange={() => toggleSelectRow(session.id)}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="12" className="text-center py-3">
                      <div className="text-muted">
                        <FaArchive size={32} className="mb-2" />
                        <p className="mb-0">No sessions found</p>
                        {hasPermission("session_create") && (
                          <button
                            className="btn btn-primary btn-sm mt-2"
                            onClick={() => navigate("/admin/settings/session/list/new")}
                          >
                            Create New Session
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>


          {/* Stats */}
          {/* <div className="row g-2 mb-3">
            <div className="col-md-3">
              <div className="card border-success border-start border-4">
                <div className="card-body py-2">
                  <h6 className="card-title text-success mb-0">Active</h6>
                  <p className="card-text fs-4 fw-bold">
                    {rows.filter(r => r.is_active).length}
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card border-primary border-start border-4">
                <div className="card-body py-2">
                  <h6 className="card-title text-primary mb-0">Default</h6>
                  <p className="card-text fs-4 fw-bold">
                    {rows.filter(r => r.is_default).length}
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card border-warning border-start border-4">
                <div className="card-body py-2">
                  <h6 className="card-title text-warning mb-0">Locked</h6>
                  <p className="card-text fs-4 fw-bold">
                    {rows.filter(r => r.is_locked).length}
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card border-secondary border-start border-4">
                <div className="card-body py-2">
                  <h6 className="card-title text-secondary mb-0">Archived</h6>
                  <p className="card-text fs-4 fw-bold">
                    {rows.filter(r => r.is_archived).length}
                  </p>
                </div>
              </div>
            </div>
          </div> */}

          {/* Pagination & Summary */}
          <div className="d-flex justify-content-center align-items-center">
            {/* <div>
              <small className="text-muted">
                Showing {currentRows.length} of {filteredRows.length} sessions
                {selectedRows.length > 0 && ` (${selectedRows.length} selected)`}
              </small>
            </div> */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              showFirstLast={true}
            />
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}