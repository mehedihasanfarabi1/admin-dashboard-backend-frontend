import React from "react";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import PermissionAccordion from "./Components/PermissionAccordion";
import UserCompanySelector from "./Components/UserCompanySelector";
import { PermissionAPI, UserPermissionAPI } from "../../../../api/permissions";

export default function PermissionPage() {
  const [permissions, setPermissions] = useState([]);
  const [grouped, setGrouped] = useState({});
  const [selectedModules, setSelectedModules] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [selectedBusinessTypes, setSelectedBusinessTypes] = useState({});
  const [selectedFactories, setSelectedFactories] = useState({});

  const [currentPermissionSet, setCurrentPermissionSet] = useState(null);

  // Load permissions
  useEffect(() => {
    const loadPermissions = async () => {
      const data = await PermissionAPI.list();
      setPermissions(data);

      const groupedData = {};

      data.forEach((p) => {
        const user_module = ["users","permissions","roles"];
        const settings_module = ["session","journal","journal_type","journal_item"];
        const delivery_module = ["delivery","delivery_item_type","delivery_item", "delivery_slip", "delivery_weight","delivery_multiple"];
        const accountSettingModule = ["head", "subhead", "custom_account", "ca_setting","report_type", "title_setting"];
        const bankSettingModule = ["bank", "bank_account"];
        const companyModules = ["company", "business_type", "factory"];
        const productModules = ["product", "product_type", "category", "unit", "unit_size", "unit_conversion", "product_size_setting", "product_rent", "rent_type"];
        const party_module = ["party_type", "party", "party_contract", "party_commission", "party_loan_setting", "party_rent_setting"];
        const booking_module = ["booking_type", "booking", "booking_contract"];
        const sr_module = ["sr",];
        const accounts_module = ["cash_account", "cash_account_item"];
        const loan_module = ["loan_unpaid", "loan_type", "loan_unpaid_payment", "loan_unpaid_receive", "loan_adjust", "loan_adjust_item", "loan_adjust_item_type", "loan_advance_payment", "loan_advance_payment_item", "loan_advance_receive", "loan_advance_receive_item", "loan_payment_sr", "loan_payment_sr_item", "loan_receive_sr", "loan_receive_sr_item"];
        const project_setting_module = ["bag_type", "app_setting", "conditions", "pc_settings", "shed_settings", "general_settings", "basic_settings", "transaction_settings", "permissions", "users"];
        const pallot_module = ["pallot_type", "pallot", "chamber", "floor", "pocket"]
        let mainGroup = "other";
        if (user_module.includes(p.module)) mainGroup = "user";
        else if (settings_module.includes(p.module)) mainGroup = "Settings";
        else if (companyModules.includes(p.module)) mainGroup = "company";
        else if (accounts_module.includes(p.module)) mainGroup = "account";
        else if (productModules.includes(p.module)) mainGroup = "products";
        else if (party_module.includes(p.module)) mainGroup = "party";
        else if (booking_module.includes(p.module)) mainGroup = "booking";
        else if (sr_module.includes(p.module)) mainGroup = "sr";
        else if (pallot_module.includes(p.module)) mainGroup = "pallot";
        else if (loan_module.includes(p.module)) mainGroup = "loan";
        else if (project_setting_module.includes(p.module)) mainGroup = "project settings";
        else if (accountSettingModule.includes(p.module)) mainGroup = "account settings";
        else if (bankSettingModule.includes(p.module)) mainGroup = "bank settings";
        else if (delivery_module.includes(p.module)) mainGroup = "delivery";
        // else if (accounts_module.includes(p.module)) mainGroup = "accounts";

        if (!groupedData[mainGroup]) groupedData[mainGroup] = {};
        if (!groupedData[mainGroup][p.module]) groupedData[mainGroup][p.module] = [];
        groupedData[mainGroup][p.module].push(p);
      });

      setGrouped(groupedData);
    };
    loadPermissions();
  }, []);

  // Load user permissions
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

      // Modules
      const moduleCodes = [];
      [
        "user_module",
        "product_module",
        "company_module",
        "hr_module",
        "accounts_module",
        "inventory_module",
        "settings_module",
        "project_setting_module",
        "essential_setting_module",
        "party_module",
        "sr_module",
        "loan_module",
        "booking_module",
        "pallot_module",
        "delivery_module",
        "ledger_module",
        "account_setting_module",
        "bank_setting_module",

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

      // Factories (ensure object format)
      // ✅ Factories (no business_type, numeric array like { "2": [4,5,6,7,8,9] })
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
    if (!selectedUser) return Swal.fire("⚠️ Error", "Select a user first", "warning");

    try {
      const payload = {
        user: selectedUser.value,
        role: null,
        companies: selectedCompanies.filter(c => typeof c === "number"),
        business_types: selectedBusinessTypes,
        factories: selectedFactories,
        user_module: {},
        product_module: {},
        company_module: {},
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
        user_module : ["users","permissions","roles"],
        settings_module : ["session","journal","journal_type","journal_item"],
        company_module: ["company", "business_type", "factory"],
        product_module: ["product", "product_type", "category", "unit", "unit_size", "unit_conversion", "product_size_setting", "product_rent", "rent_type"],
        party_module: ["party_type", "party", "party_contract", "party_commission", "party_loan_setting", "party_rent_setting"],
        booking_module: ["booking_type", "booking", "booking_contract"],
        project_setting_module: ["bag_type", "app_setting", "conditions", "pc_settings", "shed_settings", "general_settings", "basic_settings", "transaction_settings", "permissions", "users"],
        account_setting_module: ["head", "subhead", "custom_account", "ca_setting","report_type", "title_setting"],
        bank_setting_module: ["bank", "bank_account"],
        loan_module: ["loan_type", "loan_unpaid", "loan_unpaid_payment", "loan_unpaid_receive", "loan_adjust", "loan_adjust_item", "loan_adjust_item_type", "loan_advance_payment", "loan_advance_payment_item", "loan_advance_receive", "loan_advance_receive_item", "loan_payment_sr", "loan_payment_sr_item", "loan_receive_sr", "loan_receive_sr_item"],
        sr_module: ["sr"],
        accounts_module: ["cash_account", "cash_account_item"],
        pallot_module: ["pallot_type", "pallot", "chamber", "floor", "pocket"],
        delivery_module: ["delivery","delivery_item_type","delivery_item", "delivery_slip", "delivery_weight","delivery_multiple"],
      };

      selectedModules.forEach((modAction) => {
        const [module, action] = modAction.split(/_(?=[^_]+$)/); // split last underscore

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

      // console.log("🚀 Final Payload:", payload);
      await UserPermissionAPI.updateOrCreate(selectedUser.value, payload);
      Swal.fire("✅ Saved", "Permissions updated successfully!", "success");
    } catch (err) {
      console.error("Save Error:", err);
      Swal.fire("❌ Error", "Failed to save permissions", "error");
    }
  };

  return (
    <div className=" py-0">
      <div className="text-center bg-primary text-white py-1 mb-1 shadow" style={{ borderRadius: "0px" }}>
        <h2 className="mb-1">Permission Management</h2>
        {/* <p className="mb-0">Assign module-wise permissions to users</p> */}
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
      />

      <PermissionAccordion
        grouped={grouped}
        selected={selectedModules}
        setSelected={setSelectedModules}
        companies={selectedCompanies}
        businessTypes={selectedBusinessTypes}
        selectedBusinessTypes={selectedBusinessTypes}
        setSelectedBusinessTypes={setSelectedBusinessTypes}
        factories={selectedFactories}
        selectedFactories={selectedFactories}
        setSelectedFactories={setSelectedFactories}
      />

      <div className="text-center mt-2">
        <button className="btn btn-primary px-3 py-2 shadow-lg" onClick={save}>
          Save Changes
        </button>
      </div>
    </div>
  );
}
