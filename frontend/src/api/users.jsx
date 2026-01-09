import api from "./axios";

export const UserAPI = {
  list: async () => {
    const res = await api.get("users/");
    return res.data;
  },
  toggleActive: async (id) => {
    const res = await api.post(`/users/${id}/toggle_active/`);
    return res.data;
  },
  me: async () => {
    const res = await api.get("/me/");
    return res.data;
  },
  get: async (id) => {
    const res = await api.get(`users/${id}/`);
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/users/${id}`);
    return res.data; 
  },
};

export const UserPermissionAPI = {
  getByUser: async (userId) => {
    const res = await api.get(`/permission-sets/user/${userId}/`);
    return res.data[0]; // কারণ ১টা user এর ১টা permission object থাকে
  },
  update: async (id, payload) => {
    const res = await api.put(`/permission-sets/user/${id}/`, payload);
    return res.data;
  },
};


export const UserSettingAPI = {
  list: async () => {
    const res = await api.get("/user-settings/");
    return res.data;
  },

  getByUser: async (userId) => {
    try {
      const res = await api.get(`/user-settings/user/${userId}/`);
      return res.data;
    } catch (err) {
      return null; // setting na thakle null return
    }
  },

  create: async (payload) => {
    const res = await api.post("/user-settings/", payload);
    return res.data;
  },

  update: async (id, payload) => {
    const res = await api.put(`/user-settings/${id}/`, payload);
    return res.data;
  },

  softDelete: async (id) => {
    const res = await api.delete(`/user-settings/${id}/`);
    return res.data;
  },
};
