import React from "react";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import PermissionAccordion from "./Components/PermissionAccordion";
import UserCompanySelector from "./Components/UserCompanySelector";
import { PermissionAPI, UserPermissionAPI } from "../../../api/permissions";
import { useAuth } from "../../../contexts/AuthContexts";

export default function PermissionPage() {
  const [permissions, setPermissions] = useState([]);
  const [grouped, setGrouped] = useState({});
  const [selectedModules, setSelectedModules] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  const { currentUser } = useAuth();

  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [selectedBusinessTypes, setSelectedBusinessTypes] = useState({});
  const [selectedFactories, setSelectedFactories] = useState({});

  const [currentPermissionSet, setCurrentPermissionSet] = useState(null);

  const [allowedByMe, setAllowedByMe] = useState({
    modules: new Set(), 
    companies: [],
    business_types: {}, 
    factories: {},
  });

  useEffect(() => {
    const loadAllPermissions = async () => {
      const data = await PermissionAPI.list();
      setPermissions(data || []);
      // group them as before
      const groupedData = {};
      data.forEach((p) => {
        const companyModules = ["company", "business_type", "factory"];
        const user_module = ["users", "permissions", "roles"];
        // const settings_module = ["session","journal","journal_type","journal_item"];
        // const accountSettingModule = ["head", "ca_setting","subhead", "custom_account", "report_type", "title_setting"];
        // const bankSettingModule = ["bank", "bank_account"];
        // const productModules = ["product", "product_type", "category", "unit", "unit_size", "unit_conversion", "product_size_setting", "product_rent", "rent_type"];
        // const party_module = ["party_type", "party", "party_contract", "party_commission", "party_loan_setting", "party_rent_setting"];
        // const booking_module = ["booking_type", "booking", "booking_contract"];
        // const sr_module = ["sr"];
        // const accounts_module = ["cash_account", "cash_account_item"];
        // const loan_module = ["loan_unpaid", "loan_type", "loan_unpaid_payment", "loan_unpaid_receive", "loan_adjust", "loan_adjust_item", "loan_adjust_item_type", "loan_advance_payment", "loan_advance_payment_item", "loan_advance_receive", "loan_advance_receive_item", "loan_payment_sr", "loan_payment_sr_item", "loan_receive_sr", "loan_receive_sr_item"];
        // const project_setting_module = ["bag_type", "app_setting", "conditions", "pc_settings", "shed_settings", "general_settings", "basic_settings", "transaction_settings", "permissions", "users"];
        // const pallot_module = ["pallot_type", "pallot", "chamber", "floor", "pocket"];
        // const delivery_module = ["delivery","delivery_item_type","delivery_item", "delivery_slip", "delivery_weight","delivery_multiple"];

        let mainGroup = "other";
        if (user_module.includes(p.module)) mainGroup = "user";
        else if (companyModules.includes(p.module)) mainGroup = "company";
        // else if (settings_module.includes(p.module)) mainGroup = "settings";
        // else if (accounts_module.includes(p.module)) mainGroup = "account";
        // else if (productModules.includes(p.module)) mainGroup = "products";
        // else if (party_module.includes(p.module)) mainGroup = "party";
        // else if (booking_module.includes(p.module)) mainGroup = "booking";
        // else if (sr_module.includes(p.module)) mainGroup = "sr";
        // else if (pallot_module.includes(p.module)) mainGroup = "pallot";
        // else if (loan_module.includes(p.module)) mainGroup = "loan";
        // else if (project_setting_module.includes(p.module)) mainGroup = "project settings";
        // else if (accountSettingModule.includes(p.module)) mainGroup = "account settings";
        // else if (bankSettingModule.includes(p.module)) mainGroup = "bank settings";
        // else if (delivery_module.includes(p.module)) mainGroup = "delivery";

        if (!groupedData[mainGroup]) groupedData[mainGroup] = {};
        if (!groupedData[mainGroup][p.module]) groupedData[mainGroup][p.module] = [];
        groupedData[mainGroup][p.module].push(p);
      });
      setGrouped(groupedData);
    };
    loadAllPermissions();
  }, []);

  useEffect(() => {
    const loadAllowedByMe = async () => {
      const currentUserId = currentUser.id;
      if (!currentUserId) {
        setAllowedByMe((s) => ({ ...s, modules: new Set() }));
        return;
      }

      try {
        // getByUser returns array of permission sets;
        const sets = await UserPermissionAPI.getByUser(currentUserId);
        if (!sets || !sets.length) {
          setAllowedByMe({ modules: new Set(), companies: [], business_types: {}, factories: {} });
          return;
        }

        const mySet = sets[0];

        const moduleCodes = [];
        [
          "user_module",
          "company_module",
          // "product_module",
          // "hr_module",
          // "accounts_module",
          // "inventory_module",
          // "settings_module",
          // "project_setting_module",
          // "essential_setting_module",
          // "party_module",
          // "sr_module",
          // "loan_module",
          // "booking_module",
          // "pallot_module",
          // "delivery_module",
          // "ledger_module",
          // "account_setting_module",
          // "bank_setting_module",
        ].forEach((mod) => {
          if (mySet[mod]) {
            Object.entries(mySet[mod]).forEach(([moduleKey, actions]) => {
              if (typeof actions === "object" && actions !== null) {
                Object.entries(actions).forEach(([action, val]) => {
                  if (val) moduleCodes.push(`${moduleKey}_${action}`);
                });
              }
            });
          }
        });

        setAllowedByMe({
          modules: new Set(moduleCodes),
          companies: (mySet.companies || []).filter(Boolean),
          business_types: mySet.business_types || {},
          factories: mySet.factories || {},
        });
      } catch (err) {
        console.error("Failed to load allowedByMe", err);
      }
    };

    loadAllowedByMe();
  }, []);

  // selected user changed and permissions re-reload
  useEffect(() => {
    const loadUserPermissions = async () => {
      if (!selectedUser) {
        setSelectedModules([]);
        setSelectedCompanies([]);
        setSelectedBusinessTypes({});
        setSelectedFactories({});
        setCurrentPermissionSet(null);
        return;
      }

      const sets = await UserPermissionAPI.getByUser(selectedUser.value);
      if (!sets.length) {
        setSelectedModules([]);
        setSelectedCompanies([]);
        setSelectedBusinessTypes({});
        setSelectedFactories({});
        setCurrentPermissionSet(null);
        return;
      }

      const setData = sets[0];
      setCurrentPermissionSet(setData);

      // Modules to selectedModules
      const moduleCodes = [];
      [
        "user_module",
        "company_module",
        // "product_module",
        // "hr_module",
        // "accounts_module",
        // "inventory_module",
        // "settings_module",
        // "project_setting_module",
        // "essential_setting_module",
        // "party_module",
        // "sr_module",
        // "loan_module",
        // "booking_module",
        // "pallot_module",
        // "delivery_module",
        // "ledger_module",
        // "account_setting_module",
        // "bank_setting_module",
      ].forEach((mod) => {
        if (setData[mod]) {
          Object.entries(setData[mod]).forEach(([moduleKey, actions]) => {
            if (typeof actions === "object" && actions !== null) {
              Object.entries(actions).forEach(([action, val]) => {
                if (val) moduleCodes.push(`${moduleKey}_${action}`);
              });
            }
          });
        }
      });
      setSelectedModules(moduleCodes);

      // Companies
      const cleanCompanies = (setData.companies || []).map((c) => {
        if (typeof c === "number") return c;
        if (c && typeof c === "object" && c.value != null) return c.value;
        return null;
      }).filter(Boolean);
      setSelectedCompanies(cleanCompanies);

      // Business Types
      setSelectedBusinessTypes(setData.business_types || {});

      // Factories
      const cleanFactories = {};
      Object.entries(setData.factories || {}).forEach(([companyId, factoryList]) => {
        cleanFactories[companyId] = (Array.isArray(factoryList) ? factoryList : [])
          .filter((f) => typeof f === "number");
      });
      setSelectedFactories(cleanFactories);
    };
    loadUserPermissions();
  }, [selectedUser]);

  // Save permissions
  const save = async () => {
    if (!selectedUser) return Swal.fire("⚠️", "Select a user first !", "warning");

    // validate modules subset
    const notAllowed = selectedModules.filter((m) => !allowedByMe.modules.has(m));
    if (notAllowed.length) {
      return Swal.fire({
        icon: "error",
        title: "Wrong Permission!",
        html: `You are not allowed to permit this :<br><strong>${notAllowed.join(", ")}</strong>`,
      });
    }

    try {
      const payload = {
        user: selectedUser.value,
        role: null,
        companies: selectedCompanies.filter(c => typeof c === "number"),
        business_types: selectedBusinessTypes,
        factories: selectedFactories,
        user_module: {},
        company_module: {},
        product_module: {},
        hr_module: {},
        accounts_module: {},
        inventory_module: {},
        settings_module: {},
        project_setting_module: {},
        essential_setting_module: {},
        party_module: {},
        sr_module: {},
        loan_module: {},
        booking_module: {},
        pallot_module: {},
        delivery_module: {},
        ledger_module: {},
        account_setting_module: {},
        bank_setting_module: {}
      };

      const moduleGroups = {
        user_module: ["users", "permissions", "roles"],
        company_module: ["company", "business_type", "factory"],
        // settings_module: ["session","journal","journal_type","journal_item"],
        // product_module: ["product", "product_type", "category", "unit", "unit_size", "unit_conversion", "product_size_setting", "product_rent", "rent_type"],
        // party_module: ["party_type", "party", "party_contract", "party_commission", "party_loan_setting", "party_rent_setting"],
        // booking_module: ["booking_type", "booking", "booking_contract"],
        // project_setting_module: ["bag_type", "app_setting", "conditions", "pc_settings", "shed_settings", "general_settings", "basic_settings", "transaction_settings", "permissions", "users"],
        // account_setting_module: ["head", "subhead", "ca_setting","custom_account", "report_type", "title_setting"],
        // bank_setting_module: ["bank", "bank_account"],
        // loan_module: ["loan_type", "loan_unpaid", "loan_unpaid_payment", "loan_unpaid_receive", "loan_adjust", "loan_adjust_item", "loan_adjust_item_type", "loan_advance_payment", "loan_advance_payment_item", "loan_advance_receive", "loan_advance_receive_item", "loan_payment_sr", "loan_payment_sr_item", "loan_receive_sr", "loan_receive_sr_item"],
        // sr_module: ["sr"],
        // accounts_module: ["cash_account", "cash_account_item"],
        // pallot_module: ["pallot_type", "pallot", "chamber", "floor", "pocket"],
        // delivery_module: ["delivery","delivery_item_type","delivery_item", "delivery_slip", "delivery_weight","delivery_multiple"],
      };

      selectedModules.forEach((modAction) => {
        const [module, action] = modAction.split(/_(?=[^_]+$)/);

        for (const [groupKey, modules] of Object.entries(moduleGroups)) {
          if (modules.includes(module)) {
            if (!payload[groupKey][module]) {
              payload[groupKey][module] = { create: false, view: false, edit: false, delete: false };
            }
            if (action in payload[groupKey][module]) {
              payload[groupKey][module][action] = true;
            }
            break;
          }
        }
      });

      await UserPermissionAPI.updateOrCreate(selectedUser.value, payload);
      Swal.fire("✅ Success", "Permissions assigned successful", "success");
    } catch (err) {
      console.error("Save Error:", err);
      Swal.fire("❌ Error", "Permissions save failed !", "error");
    }
  };

  // only show allowed module permission
  const filteredGrouped = React.useMemo(() => {
    // If superuser === then all permissions accessable if his permission set null or []
    if (!allowedByMe || !allowedByMe.modules || allowedByMe.modules.size === 0) {
      return grouped;
    }

    const out = {};
    Object.entries(grouped).forEach(([main, modulesObj]) => {
      Object.entries(modulesObj).forEach(([moduleKey, perms]) => {
        const filteredPerms = perms.filter((p) => {
          const codeCreate = `${p.module}_create`;
          const codeView = `${p.module}_view`;
          const codeEdit = `${p.module}_edit`;
          const codeDelete = `${p.module}_delete`;
          const code = `${p.module}_${p.action}`;
          return allowedByMe.modules.has(code);
        });

        if (filteredPerms.length) {
          if (!out[main]) out[main] = {};
          out[main][moduleKey] = filteredPerms;
        }
      });
    });

    return out;
  }, [grouped, allowedByMe]);

  return (
    <div className=" py-0">
      <div className="text-center bg-primary text-white py-1 mb-1 shadow" style={{ borderRadius: "0px" }}>
        <h2 className="mb-1">Permission Management</h2>
      </div>

      <UserCompanySelector
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        selectedCompanies={selectedCompanies}
        setSelectedCompanies={setSelectedCompanies}
        selectedBusinessTypes={selectedBusinessTypes}
        setSelectedBusinessTypes={setSelectedBusinessTypes}
        selectedFactories={selectedFactories}
        setSelectedFactories={setSelectedFactories}
        allowedByMe={allowedByMe}
      />

      <PermissionAccordion
        grouped={filteredGrouped}
        selected={selectedModules}
        setSelected={setSelectedModules}
        allowedByMe={allowedByMe}
      />

      <div className="text-center mt-2">
        <button className="btn btn-primary px-3 py-2 shadow-lg" onClick={save}>
          Save Changes
        </button>
      </div>
    </div>
  );
}
