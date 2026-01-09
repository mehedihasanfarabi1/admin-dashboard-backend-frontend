import React, { useEffect, useState } from "react";
import Select from "react-select";
import { Building2, Factory, BriefcaseBusiness, ChevronDown, ChevronUp } from "lucide-react";
import { UserAPI } from "../../../../../api/users";
import { CompanyAPI, FactoryAPI, BusinessTypeAPI } from "../../../../../api/company";
import "./styles/UserCompanySelector.css";

export default function UserCompanySelector({
  selectedUser,
  setSelectedUser,
  selectedCompanies = [],
  setSelectedCompanies,
  selectedBusinessTypes = {},
  setSelectedBusinessTypes,
  selectedFactories = {},
  setSelectedFactories,
}) {
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [companyDetails, setCompanyDetails] = useState({});
  const [companyDropdownOpen, setCompanyDropdownOpen] = useState({});

  useEffect(() => {
    UserAPI.list().then((data) => setUsers(data || []));
    CompanyAPI.list().then((data) => setCompanies(data || []));
  }, []);

  const loadCompanyDetails = async (companyId) => {
    if (!companyId) return;
    try {
      const details = await CompanyAPI.details(companyId);
      setCompanyDetails((prev) => ({
        ...prev,
        [companyId]: {
          businessTypes: details.business_types || [],
          factories: details.factories || [],
        },
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleUserChange = (option) => {
    setSelectedUser(option);
    setSelectedCompanies([]);
    setSelectedBusinessTypes({});
    setSelectedFactories({});
    setCompanyDetails({});
    setCompanyDropdownOpen({});
  };

  const toggleCompanyDropdown = async (companyId) => {
    const isOpen = companyDropdownOpen[companyId];
    setCompanyDropdownOpen({ ...companyDropdownOpen, [companyId]: !isOpen });
    if (!isOpen && !companyDetails[companyId]) {
      await loadCompanyDetails(companyId);
    }
  };

  const toggleCompanySelection = (companyId) => {
    const exists = selectedCompanies.includes(companyId);
    const updated = exists
      ? selectedCompanies.filter((id) => id !== companyId)
      : [...selectedCompanies, companyId];
    setSelectedCompanies(updated);
  };

  const toggleBusinessType = (companyId, btId) => {
    const currentBTs = selectedBusinessTypes[companyId] || [];
    const updatedBTs = currentBTs.includes(btId)
      ? currentBTs.filter((id) => id !== btId)
      : [...currentBTs, btId];
    setSelectedBusinessTypes({ ...selectedBusinessTypes, [companyId]: updatedBTs });

    if (!updatedBTs.includes(btId)) {
      const newF = { ...selectedFactories };
      newF[companyId] = (newF[companyId] || []).filter(f => f.business_type_id !== btId);
      setSelectedFactories(newF);
    }
  };

  const toggleFactory = (companyId, fId) => {
    const currentF = selectedFactories[companyId] || [];
    const exists = currentF.includes(fId);
    const updatedF = exists
      ? currentF.filter(id => id !== fId)
      : [...currentF, fId];
    setSelectedFactories({ ...selectedFactories, [companyId]: updatedF });
  };


  return (
    <div className="user-company-selector container py-1">
      {/* User Select */}
      <div className="mb-2" style={{ maxWidth: 400 }}>
        <label className="fw-bold mb-2">👤 Select User</label>
        <Select
          options={users.map((u) => ({ value: u.id, label: `${u.fullname} (${u.email})` }))}
          value={selectedUser}
          onChange={handleUserChange}
          isClearable
          placeholder="-- Select User --"
        />
      </div>

      {/* Companies Grid */}
      <div className="row g-3">
        {companies.map((c) => {
          const { businessTypes = [], factories = [] } = companyDetails[c.id] || {};
          const selectedBTs = selectedBusinessTypes[c.id] || [];
          const selectedF = selectedFactories[c.id] || [];
          const isDropdownOpen = companyDropdownOpen[c.id] || false;
          const isSelected = selectedCompanies.includes(c.id);

          return (
            <div key={c.id} className="col-md-6 col-lg-4">
              <div
                className={`company-card p-3 border rounded-3 shadow-sm transition-all ${isSelected ? "border-primary bg-light" : "bg-white"
                  }`}
              >
                <div className="d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleCompanySelection(c.id)}
                      id={`company-${c.id}`}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <label
                      htmlFor={`company-${c.id}`}
                      className="fw-semibold mb-0 d-flex align-items-center gap-2"
                      style={{ cursor: "pointer" }}
                      onClick={() => toggleCompanyDropdown(c.id)}
                    >
                      <Building2 size={18} />
                      {c.name}
                    </label>
                  </div>

                  <button
                    className="btn btn-sm btn-light"
                    onClick={() => toggleCompanyDropdown(c.id)}
                  >
                    {isDropdownOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>

                {isDropdownOpen && (
                  <div className="mt-3 ps-3">
                    {businessTypes.length > 0 ? (
                      <>
                        <h6 className="fw-bold text-secondary mb-2">
                          <BriefcaseBusiness size={16} className="me-1" />
                          Business Types
                        </h6>
                        {businessTypes.map((b) => {
                          const selectedFactoriesForBT = selectedF.filter(
                            (f) => f.business_type_id === b.id
                          );
                          return (
                            <div key={b.id} className="ms-2 mb-2">
                              <div className="form-check">
                                <input
                                  type="checkbox"
                                  checked={selectedBTs.includes(b.id)}
                                  onChange={() => toggleBusinessType(c.id, b.id)}
                                  className="form-check-input"
                                  id={`bt-${c.id}-${b.id}`}
                                />
                                <label
                                  htmlFor={`bt-${c.id}-${b.id}`}
                                  className="form-check-label"
                                >
                                  {b.name}
                                </label>
                              </div>

                              {selectedBTs.includes(b.id) && factories.length > 0 && (
                                <div className="ms-4 mt-2">
                                  <h6 className="text-muted fw-bold mb-1">
                                    <Factory size={14} className="me-1" />
                                    Factories
                                  </h6>

                                  {factories
                                    .filter((f) => f.business_type?.id === b.id)
                                    .map((f) => (
                                      <div key={f.id} className="form-check ms-3">
                                        <input
                                          type="checkbox"
                                          checked={selectedFactories[c.id]?.includes(f.id)}
                                          onChange={() => toggleFactory(c.id, f.id)}
                                          className="form-check-input"
                                          id={`ft-${c.id}-${b.id}-${f.id}`}
                                        />
                                        <label
                                          htmlFor={`ft-${c.id}-${b.id}-${f.id}`}
                                          className="form-check-label"
                                        >
                                          {f.name}
                                        </label>
                                      </div>
                                    ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </>
                    ) : (
                      // 🔹 যদি কোনো Business Type না থাকে, তাহলে সরাসরি Factory গুলো দেখাও
                      <>
                        {factories.length > 0 && (
                          <>
                            <h6 className="text-muted fw-bold mb-1">
                              <Factory size={14} className="me-1" />
                              Factories
                            </h6>
                            {factories.map((f) => (
                              <div key={f.id} className="form-check ms-3">
                                <input
                                  type="checkbox"
                                  checked={selectedFactories[c.id]?.includes(f.id)}
                                  onChange={() => toggleFactory(c.id, f.id)}
                                  className="form-check-input"
                                  id={`ft-${c.id}-${f.id}`}
                                />
                                <label
                                  htmlFor={`ft-${c.id}-${f.id}`}
                                  className="form-check-label"
                                >
                                  {f.name}
                                </label>
                              </div>
                            ))}
                          </>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
