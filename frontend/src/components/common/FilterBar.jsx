import React, { useState, useEffect } from "react";

export default function FilterBar({ filtersConfig = [], onFilterChange }) {
  const [filters, setFilters] = useState({});

  useEffect(() => {
    onFilterChange(filters);
  }, [filters]);

  const handleChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleClear = () => {
    const cleared = {};
    filtersConfig.forEach((f) => (cleared[f.name] = ""));
    setFilters(cleared);
  };

  return (
    <div className="row g-2 mb-3">
      {filtersConfig.map((f, idx) => {
        if (f.type === "select")
          return (
            <div className="col-md-2" key={idx}>
              <select
                className="form-select"
                value={filters[f.name] || ""}
                onChange={(e) => handleChange(f.name, e.target.value)}
              >
                <option value="">{f.label || "Select"}</option>
                {f.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          );

        if (f.type === "date")
          return (
            <div className="col-md-2" key={idx}>
              <input
                type="date"
                className="form-control"
                value={filters[f.name] || ""}
                onChange={(e) => handleChange(f.name, e.target.value)}
              />
            </div>
          );

        if (f.type === "search")
          return (
            <div className="col-md-2" key={idx}>
              <input
                type="text"
                className="form-control"
                placeholder={f.placeholder || "Search..."}
                value={filters[f.name] || ""}
                onChange={(e) => handleChange(f.name, e.target.value)}
              />
            </div>
          );

        return null;
      })}

      <div className="col-md-2 d-flex gap-1">
        <button className="btn btn-primary w-70" onClick={() => onFilterChange(filters)}>
          Search
        </button>
        <button className="btn btn-warning w-70" onClick={handleClear}>
          Clear
        </button>
      </div>
    </div>
  );
}
