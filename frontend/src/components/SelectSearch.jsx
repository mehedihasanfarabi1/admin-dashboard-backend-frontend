import React from "react";
import Select from "react-select";

const SelectSearch = ({
  label,
  name,
  options = [],
  value = "",
  onChange,
  placeholder = "-- Select Option --",
  isClearable = true,
  isMulti = false,
  required = false,
  disabled = false, // ✅ add disabled support
}) => {
  // Select value handling
  const selectedValue = isMulti
    ? options.filter((opt) => value?.includes(opt.value))
    : options.find((opt) => opt.value === value) || null;

  // Bootstrap-like custom style (auto height)
  const customStyles = {
    control: (base, state) => ({
      ...base,
      borderColor: state.isFocused ? "#86b7fe" : "#ced4da",
      boxShadow: state.isFocused ? "0 0 0 0.25rem rgba(13,110,253,.25)" : "none",
      "&:hover": { borderColor: "#86b7fe" },
      backgroundColor: "#fff",
      borderRadius: "0.140rem", // bootstrap rounded
      fontSize: "0.9375rem",
      padding: "0", // no fixed padding
      minHeight: "auto", // ✅ auto adjust height
      height: "auto", // ✅ auto like bootstrap input
      lineHeight: "1.5",
      //   borderRadius:"2px"
    }),
    valueContainer: (base) => ({
      ...base,
      padding: "0.375rem 0.75rem", // same as .form-control
    }),
    indicatorsContainer: (base) => ({
      ...base,
      paddingRight: "0.375rem",
    }),
    input: (base) => ({
      ...base,
      margin: "0px",
      padding: "0px",
    }),
    menu: (base) => ({
      ...base,
      zIndex: 9999,
      fontSize: "0.9375rem",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#0d6efd"
        : state.isFocused
          ? "rgba(13,110,253,0.1)"
          : "#fff",
      color: state.isSelected ? "#fff" : "#212529",
      cursor: "pointer",
    }),
  };

  // handle change
  const handleChange = (selectedOption) => {
    onChange({
      target: {
        name,
        value: isMulti
          ? selectedOption
            ? selectedOption.map((opt) => opt.value)
            : []
          : selectedOption
            ? selectedOption.value
            : "",
      },
    });
  };

  return (
    <div className="form-group">
      {label && (
        <label className="form-label fw-semibold">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <Select
        options={options}
        value={selectedValue}
        onChange={handleChange}
        placeholder={placeholder}
        isClearable={isClearable}
        isSearchable
        isMulti={isMulti}
        styles={customStyles}
        classNamePrefix="react-select"
        isDisabled={disabled}
      />
    </div>
  );
};

export default SelectSearch;
