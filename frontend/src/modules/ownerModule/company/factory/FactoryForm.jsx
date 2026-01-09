import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FactoryAPI, CompanyAPI, BusinessTypeAPI } from "../../../api/company";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SelectSearch from "../../../components/SelectSearch";

export default function FactoryForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const isEdit = Boolean(id);

  const [companies, setCompanies] = useState([]);
  const [businessTypes, setBusinessTypes] = useState([]);

  const [form, setForm] = useState({
    company: "",
    business_type: "",
    name: "",
    short_name: "",
    address: "",
    is_active: true,
  });

  // Load companies and edit data
  useEffect(() => {
    const loadData = async () => {
      try {
        // 🔹 Load all companies
        const companyList = await CompanyAPI.list();
        setCompanies(companyList);

        // 🔹 Load all business types
        const btList = await BusinessTypeAPI.list();
        setBusinessTypes(btList);

        // 🔹 If edit mode, load factory data
        if (isEdit) {
          const data = await FactoryAPI.get(id);
          setForm({
            company: data.company?.id || "",
            business_type: data.business_type?.id || "",
            name: data.name || "",
            short_name: data.short_name || "",
            address: data.address || "",
            is_active: data.is_active,
          });
        }
      } catch (err) {
        console.error(err);
        toast.error("⚠️ Failed to load data!", { autoClose: 500 });
      }
    };

    loadData();
  }, [id, isEdit]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        short_name: form.short_name || "",
        address: form.address || "",
        is_active: form.is_active,
        company_id: form.company || null,
        business_type_id: form.business_type || null,
      };

      if (isEdit) {
        await FactoryAPI.update(id, payload);
        toast.success("Factory updated successfully!", { autoClose: 500 });
      } else {
        const factory_list = await FactoryAPI.list();

        const exists = factory_list.some(
          (b) => b.name.trim().toLowerCase() === form.name.trim().toLowerCase()
        );

        if (exists) {
          toast.error("⚠️ Factory name already exists!", { autoClose: 500 });
          return;
        }
        await FactoryAPI.create(payload);
        toast.success("Factory created successfully!", { autoClose: 500 });
      }

      setTimeout(() => {
        nav("/admin/factories");
      }, 500);
    } catch (err) {
      toast.error(`Error: ${err.message}`, { autoClose: 2000 });
    }
  };

  const companyOptions = companies.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const btOptions = businessTypes.map((bt) => ({
    value: bt.id,
    label: bt.name,
  }));

  return (
    <div className=" d-flex justify-content-center">
      <div
        className="card shadow-sm p-4"
        style={{ maxWidth: "650px", width: "100%" }}
      >
        <h3 className="mb-4 text-center text-primary fw-bold">
          {isEdit ? "Edit Factory" : "Create Factory"}
        </h3>

        <form className="row g-3" onSubmit={onSubmit}>
          {/* Company */}
          <div className="col-md-6">
            <SelectSearch
              label="Company *"
              name="company"
              options={companyOptions}
              value={form.company}
              onChange={onChange}
              placeholder="-- Select Company --"
            />
          </div>

          {/* Business Type */}
          <div className="col-md-6">
            <SelectSearch
              label="Business Type *"
              name="business_type"
              options={btOptions} // Already mapped from businessTypes
              value={form.business_type}
              onChange={onChange
              }
              placeholder="-- Select Business Type --"
              required
            />
          </div>


          {/* Factory Name */}
          <div className="col-md-6">
            <label className="form-label fw-semibold">Factory Name *</label>
            <input
              type="text"
              className="form-control"
              name="name"
              value={form.name}
              onChange={onChange}
              required
            />
          </div>

          {/* Short Name */}
          <div className="col-md-6">
            <label className="form-label fw-semibold">Short Name</label>
            <input
              type="text"
              className="form-control"
              name="short_name"
              value={form.short_name}
              onChange={onChange}
            />
          </div>

          {/* Address */}
          <div className="col-md-12">
            <label className="form-label fw-semibold">Address</label>
            <textarea
              className="form-control"
              name="address"
              rows="2"
              value={form.address}
              onChange={onChange}
            />
          </div>

          {/* Active Checkbox */}
          <div className="col-md-12 d-flex align-items-center">
            <input
              type="checkbox"
              className="form-check-input me-2"
              name="is_active"
              checked={form.is_active}
              onChange={onChange}
              id="is_active"
            />
            <label className="form-check-label fw-semibold" htmlFor="is_active">
              Active
            </label>
          </div>

          {/* Buttons */}
          <div className="col-12 text-center mt-3">
            <button type="submit" className="btn btn-primary px-4 me-2">
              {isEdit ? "Update" : "Create"}
            </button>
            <button
              type="button"
              className="btn btn-secondary px-4"
              onClick={() => nav("/admin/factories")}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
      <ToastContainer position="top-right" />
    </div>
  );
}
