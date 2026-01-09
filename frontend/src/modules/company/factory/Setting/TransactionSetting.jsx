import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { transactionSettingsApi } from "../../../../api/projectSettingApi";
import { FactoryAPI } from "../../../../api/company";
import Swal from "sweetalert2";

export default function TransactionSettingEditForm() {
  const { factoryId } = useParams();
  const nav = useNavigate();

  const [factories, setFactories] = useState([]);
  const [form, setForm] = useState({
    factory_id: factoryId,
    session: null,
    party_transaction: "Yes",
    advance_carrying_payment: "Yes",
    advance_carrying_receive: "Yes",
    advance_carrying_interest_receive: "No",
    advance_ebag_amount_receive: "Yes",
    advance_ebag_amount_interest_receive: "No",
    advance_loan_payment: "Yes",
    advance_loan_receive: "Yes",
    advance_loan_interest_receive: "Yes",
    sr_carrying_payment: "Yes",
    sr_carrying_receive: "Yes",
    sr_carrying_interest_receive: "No",
    sr_ebag_amount_payment: "Yes",
    sr_ebag_amount_receive: "Yes",
    sr_ebag_amount_interest_receive: "No",
    sr_loan_payment: "Yes",
    sr_loan_receive: "Yes",
    sr_loan_interest_receive: "Yes",
    delivery_transaction: "Yes",
  });

  const [errors, setErrors] = useState({});
  const requiredFields = ["factory_id", "session"];

  // 🔹 Load factories
  useEffect(() => {
    const loadFactories = async () => {
      try {
        const data = await FactoryAPI.list();
        setFactories(data);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load factories!");
      }
    };
    loadFactories();
  }, []);

  // 🔹 Load existing transaction setting
  useEffect(() => {
    const loadTransaction = async () => {
      try {
        const data = await transactionSettingsApi.list({ factory_id: factoryId });
        if (data.length) {
          const selected = data.find(
            (item) => String(item.factory_id) === String(factoryId)
          );
          if (selected) {
            setForm(selected);
          } else {
            setForm((prev) => ({ ...prev, factory_id: Number(factoryId) }));
          }
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load transaction setting data!");
      }
    };
    loadTransaction();
  }, [factoryId]);

  // 🔹 Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    let tempErrors = {};
    let hasError = false;

    // Validation
    for (let field of requiredFields) {
      if (!form[field]) {
        tempErrors[field] = true;
        toast.error(`Field "${field.replace(/_/g, " ")}" is required`);
        hasError = true;
      } else {
        tempErrors[field] = false;
      }
    }

    setErrors(tempErrors);
    if (hasError) return;

    // Submit (Create or Update)
    try {
      if (form.id) {
        await transactionSettingsApi.update(form.id, {
          ...form,
          factory_id: parseInt(form.factory_id),
        });
        toast.success("✅ Transaction Setting updated!");
        // Swal.fire("Success", "Transaction Setting updated!", "success");
      } else {
        await transactionSettingsApi.create({
          ...form,
          factory_id: parseInt(form.factory_id),
        });
        toast.success("✅ Transaction Setting created!");
        // Swal.fire("Success", "Transaction Setting created!", "success");
      }

      // Optional navigation
      // nav("/admin/transaction-settings");
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to save transaction setting");
    }
  };

  // 🔹 Input renderer
  const renderInput = (label, name, type = "text", extra = {}) => {
    const isRequired = requiredFields.includes(name);
    const hasError = errors[name];

    if (type === "select")
      return (
        <div className="col-md-4 mb-2">
          <label className="form-label">
            {label} {isRequired && <span className="text-danger">*</span>}
          </label>
          <select
            className={`form-select form-select-sm ${hasError ? "is-invalid" : ""}`}
            value={form[name] || ""}
            onChange={(e) => setForm({ ...form, [name]: e.target.value })}
            {...extra}
          >
            <option value="">Select</option>
            {extra.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );

    return (
      <div className="col-md-4 mb-2">
        <label className="form-label">
          {label} {isRequired && <span className="text-danger">*</span>}
        </label>
        <input
          type={type}
          className={`form-control form-control-sm ${hasError ? "is-invalid" : ""}`}
          value={form[name] || ""}
          onChange={(e) => setForm({ ...form, [name]: e.target.value })}
          {...extra}
        />
      </div>
    );
  };

  const factoryName = factories.find(
    (f) => String(f.id) === String(factoryId)
  )?.name;

  return (
    <div className="container my-3">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white text-center py-2">
          <h6 className="mb-0">
            Transaction Setting of [{factoryName || "Loading..."}]
          </h6>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row">
              {renderInput("Factory", "factory_id", "select", {
                options: factories.map((f) => ({ value: f.id, label: f.name })),
              })}
              {renderInput("Session", "session", "select", {
                options: [
                  { value: "2025", label: "2025" },
                  { value: "2026", label: "2026" },
                  { value: "2027", label: "2027" },
                ],
              })}

              {/* Transaction options */}
              {[
                "party_transaction",
                "advance_carrying_payment",
                "advance_carrying_receive",
                "advance_carrying_interest_receive",
                "advance_ebag_amount_receive",
                "advance_ebag_amount_interest_receive",
                "advance_loan_payment",
                "advance_loan_receive",
                "advance_loan_interest_receive",
                "sr_carrying_payment",
                "sr_carrying_receive",
                "sr_carrying_interest_receive",
                "sr_ebag_amount_payment",
                "sr_ebag_amount_receive",
                "sr_ebag_amount_interest_receive",
                "sr_loan_payment",
                "sr_loan_receive",
                "sr_loan_interest_receive",
                "delivery_transaction",
              ].map((name) =>
                renderInput(
                  name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
                  name,
                  "select",
                  { options: [{ value: "Yes", label: "Yes" }, { value: "No", label: "No" }] }
                )
              )}
            </div>
            <div className="text-center mt-3">
              <button type="submit" className="btn btn-success btn-sm px-3">
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
