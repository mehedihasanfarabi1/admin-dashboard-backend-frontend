import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BusinessTypeAPI, CompanyAPI } from "../../../api/company";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import SelectSearch from "../../../components/SelectSearch";

export default function BusinessTypeForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    name: "",
    short_name: "",
  });

  useEffect(() => {

    if (isEdit) {
      BusinessTypeAPI.get(id).then((data) => {
        setForm({
          name: data.name,
          short_name: data.short_name || "",
        });
      });
    }
  }, [id, isEdit]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        short_name: form.short_name,
      };

      if (isEdit) {
        await BusinessTypeAPI.update(id, payload);
        toast.success("Business Type updated successfully!", {
          autoClose: 1500,
        });
      } else {
        const business_list = await BusinessTypeAPI.list();

        const exists = business_list.some(
          (b) => b.name.trim().toLowerCase() === form.name.trim().toLowerCase()
        );

        if (exists) {
          toast.error("⚠️ BusinessType name already exists!", { autoClose: 1500 });
          return;
        }
        await BusinessTypeAPI.create(payload);
        toast.success("Business Type created successfully!", {
          autoClose: 1500,
        });
      }

      setTimeout(() => {
        nav("/admin/business-types");
      }, 1600);
    } catch (err) {
      toast.error(`Error: ${err.message}`, { autoClose: 2000 });
    }
  };


  return (
    <div className="d-flex justify-content-center">
      <div
        className="card shadow-sm p-4"
        style={{ maxWidth: "550px", width: "100%" }}
      >
        <h3 className="mb-4 text-center text-primary fw-bold">
          {isEdit ? "Edit Business Type" : "Create Business Type"}
        </h3>

        <form className="row g-3" onSubmit={onSubmit}>
          {/* Business Type Name */}
          <div className="col-md-6">
            <label className="form-label fw-semibold">Business Type Name *</label>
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
            <label className="form-label fw-semibold">Short Name *</label>
            <input
              type="text"
              className="form-control"
              name="short_name"
              value={form.short_name}
              onChange={onChange}
              required
            />
          </div>

          {/* Buttons */}
          <div className="col-12 text-center mt-3">
            <button type="submit" className="btn btn-primary px-4 me-2">
              {isEdit ? "Update" : "Create"}
            </button>
            <button
              type="button"
              className="btn btn-secondary px-4"
              onClick={() => nav("/admin/business-types")}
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
