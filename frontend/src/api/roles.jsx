import api from "./axios"; // তোমার axios instance

// ✅ Roles
export const fetchRoles = () => api.get("/roles/");
export const createRole = (data) => api.post("/roles/", data);
export const updateRole = (id, data) => api.put(`/roles/${id}/`, data);
export const deleteRole = (id) => api.delete(`/roles/${id}/`);

