import api from "./axios";

// ====================
// Master Permissions (optional, for reference)
// ====================
export const PermissionAPI = {
  list: async () => {
    try {
      const [
        user,
        comp,
        // settings,
        // journals,
        // essential_settings,
        // project_setting,
        // prod,
        // party,
        // account_settings,
        // bank_settings,
        // booking,
        // loan,
        // sr,
        // account,
        // pallot,
        // delivery,
      ] = await Promise.all([
        api.get("/users/permissions/"),
        api.get("/company/permissions/"),
        // api.get("/settings/permissions/"),
        // api.get("/journal/permissions/"),
        // api.get("/essential_settings/permissions/"),
        // api.get("/project_setting/permissions/"),
        // api.get("/products/permissions/"),
        // api.get("/party_type/permissions/"),
        // api.get("/account_setting/permissions/"),
        // api.get("/bank_setting/permissions/"),
        // api.get("/booking/permissions/"),
        // api.get("/loan/permissions/"),
        // api.get("/sr/permissions/"),
        // api.get("/accounts/permissions/"),
        // api.get("/pallot/permissions/"),
        // api.get("/delivery/permissions/"),
      ]);

      return [
        ...user.data,
        ...comp.data,
        // ...settings.data,
        // ...journals.data,
        // ...essential_settings.data,
        // ...project_setting.data,
        // ...prod.data,
        // ...party.data,
        // ...account_settings.data,
        // ...bank_settings.data,
        // ...booking.data,
        // ...loan.data,
        // ...sr.data,
        // ...account.data,
        // ...pallot.data,
        // ...delivery.data,
      ];

    } catch (err) {
      console.error("PermissionAPI.list error", err);
      return [];
    }
  }
};


export const UserAPI = {
  list: async () => {
    const res = await api.get("/users/");
    return res.data;
  },
  me: async () => {
    const res = await api.get("/me/");
    return res.data;
  }
};

// ====================
// User Permission APIs (Hybrid Model)
// ====================
export const UserPermissionAPI = {
  getByUser: async (userId) => {
    const res = await api.get(`/permission-sets/user/${userId}/`);
    // Ensure always array
    return Array.isArray(res.data) ? res.data : [res.data];
  },

  updateOrCreate: async (userId, payload) => {
    const res = await api.post("/permission-sets/update-or-create/", {
      user: userId,
      role: payload.role,
      companies: payload.companies,
      business_types: payload.business_types,
      factories: payload.factories,
      user_module: payload.user_module,
      product_module: payload.product_module,
      company_module: payload.company_module,
      hr_module: payload.hr_module,
      accounts_module: payload.accounts_module,
      inventory_module: payload.inventory_module,
      settings_module: payload.settings_module,
      project_setting_module: payload.project_setting_module,
      essential_setting_module: payload.essential_setting_module,
      party_module: payload.party_module,
      loan_module: payload.loan_module,
      sr_module: payload.sr_module,
      booking_module: payload.booking_module,
      pallot_module: payload.pallot_module,
      delivery_module: payload.delivery_module,
      ledger_module: payload.ledger_module,
      account_setting_module: payload.account_setting_module,
      bank_setting_module: payload.bank_setting_module,
    });

    return res.data;
  }
};
