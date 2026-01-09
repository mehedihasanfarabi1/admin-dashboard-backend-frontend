import "bootstrap/dist/css/bootstrap.min.css";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Pagination from "../../components/common/Pagination";
import api from "../../api/axios";

const UsersPage = () => {

  const navigate = useNavigate()
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const usersPerPage = 10;


  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectAll = () => {
    if (!selectAll) {
      setSelectedUsers(currentUsers.map((u) => u.id));
    } else {
      setSelectedUsers([]);
    }
    setSelectAll(!selectAll);
  };


  const handleSelectOne = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter((id) => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };


  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const resUsers = await api.get("users/");
      const resRoles = await api.get("roles/");

      setUsers(resUsers.data);
      setRoles(resRoles.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      const res = await api.post(`users/${userId}/toggle_active/`);
      const { is_active } = res.data;

      // 🔹 Force update state
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active } : u))
      );

      if (is_active) {
        toast.success("✅ User activated!", { autoClose: 2000 });

      } else {
        toast.info("⚠️ User deactivated!", { autoClose: 2000 });

      }
    } catch (err) {
      toast.error("❌ Failed to update status!", { autoClose: 2000 });
      console.error(err);
    }
  };

  const handleDelete = (userId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`users/${userId}/`);
          setUsers((prev) => prev.filter((u) => u.id !== userId));
          toast.success("✅ User deleted successfully!", { autoClose: 2000 });
        } catch (err) {
          toast.error("❌ Failed to delete user!", { autoClose: 2000 });
        }
      }
    });
  };

  // 🔍 Filter + Search + Role Filter
  const filteredUsers = users.filter((u) => {
    // Ensure safe lowercase comparison (avoid errors if fields are missing) 
    const username = (u.username || "").toLowerCase();
    const email = (u.email || "").toLowerCase();
    const roleId = u?.role?.id?.toString() || "";

    const matchesSearch = username.toLowerCase().includes(search.toLowerCase()) || email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || roleId === roleFilter;

    return matchesSearch && matchesRole;
  });

  // ↕️ Sort
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const valA =
      a[sortField]?.toString().toLowerCase() ||
      a.profile?.[sortField]?.toString().toLowerCase() ||
      "";
    const valB =
      b[sortField]?.toString().toLowerCase() ||
      b.profile?.[sortField]?.toString().toLowerCase() ||
      "";

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  // 📄 Pagination
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = sortedUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(sortedUsers.length / usersPerPage);

  return (
    <div className=" px-2 ">
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-1 ">
        <h2 className="text-primary m-0">
          <i className="fa-solid fa-users me-2"></i> User Management
        </h2>
        <button
          className="btn btn-success mt-2 mt-sm-0"
          style={{ borderRadius: "2px" }}
          onClick={() => navigate("/admin/users/create")}
        >
          <i className="fa fa-user-plus me-2"></i> Create User
        </button>
      </div>

      {/* Search & Filter */}
      <div className="row g-2 mb-3">
        <div className="col-12 col-sm-6 col-md-4">
          <input
            type="text"
            placeholder="🔍 Search by name or email..."
            className="form-control"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className="col-12 col-sm-4 col-md-4">
          <select
            className="form-select"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All Roles</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="table-responsive shadow-sm rounded">
        <table className="table table-striped table-hover table-bordered align-middle text-center">
          <thead className="table-primary text-nowrap">
            <tr>
              <th style={{ width: "4%" }}>SL</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Status</th>
              <th>LoggedIn</th>
              <th>Actions</th>
              <th style={{ width: "4%" }}>
                <input
                  type="checkbox"
                  checked={selectAll}
                  onChange={handleSelectAll}
                />
              </th>
            </tr>
          </thead>

          <tbody>
            {currentUsers.length > 0 ? (
              currentUsers.map((user, idx) => (
                <tr key={user.id}>
                  <td>{indexOfFirstUser + idx + 1}</td>
                  <td className="fw-semibold text-break">{user.fullname || ""}</td>
                  <td className="text-break">{user.email}</td>
                  <td>{user.phone || "-"}</td>

                  {/* Role */}
                  <td>
                    {user.role?.name || "N/A"}
                  </td>

                  {/* Status */}
                  <td>
                    <button
                      className={`btn btn-sm ${user.is_active ? "btn-primary" : "btn-secondary"
                        } w-100`}
                      onClick={() => handleToggleStatus(user.id)}
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </button>
                  </td>

                  {/* LoggedIn */}
                  <td>
                    {user.is_logged_in ? (
                      <span className="badge bg-success">Yes</span>
                    ) : (
                      <span className="badge bg-danger">No</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td>
                    <div className="d-flex justify-content-center gap-1">
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => navigate(`/admin/users/edit/${user.id}`)}
                      >
                        <i className="fa fa-edit"></i>
                      </button>

                      {/* <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(user.id)}
                      >
                        <i className="fa fa-trash"></i>
                      </button> */}
                    </div>
                  </td>

                  {/* Checkbox */}
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => handleSelectOne(user.id)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="text-muted py-3">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-center mt-3">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>

      {/* Toast Notification */}
      <ToastContainer position="top-right" />
    </div>
  );

};

export default UsersPage;
