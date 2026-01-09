import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../styles/DatePickers.css";

export default function DatePickers({
  label,
  value,
  onChange,
  placeholder,
  className,
  minYear = 2018,
  maxYear = new Date().getFullYear() + 10
}) {
  return (
    <div className="date-picker-wrapper mb-0">
      {/* {label && <label className="form-label fw-semibold">{label}</label>} */}

      <DatePicker
        selected={value ? new Date(value) : null}
        onChange={(date) => {
          if (!date) {
            onChange("");
            return;
          }
          const jsDate = date instanceof Date ? date : new Date(date);
          const year = jsDate.getFullYear();
          const month = String(jsDate.getMonth() + 1).padStart(2, "0");
          const day = String(jsDate.getDate()).padStart(2, "0");
          onChange(`${year}-${month}-${day}`);
        }}
        dateFormat="dd-MM-yyyy"
        className={`form-control ${className || ""}`}
        placeholderText={placeholder || "Select date"}
        autoComplete="off"
        wrapperClassName="w-100"
        popperPlacement="bottom-start"
        showMonthDropdown
        showYearDropdown
        scrollableYearDropdown
        yearDropdownItemNumber={100}
        minDate={new Date(minYear, 0, 1)}
        maxDate={new Date(maxYear, 11, 31)}
        renderCustomHeader={({
          date,
          changeYear,
          changeMonth,
          decreaseMonth,
          increaseMonth,
          prevMonthButtonDisabled,
          nextMonthButtonDisabled
        }) => (
          <div className="custom-header-wrapper">
            {/* Display selected Month YYYY */}
            <div className="current-month-year fw-bold text-center">
              {date.toLocaleString("default", { month: "long" })} {date.getFullYear()}
            </div>

            {/* Month & Year Dropdown */}
            <div className="dropdowns d-flex justify-content-center gap-1 mt-1">
              <select
                value={date.getMonth()}
                onChange={({ target: { value } }) => changeMonth(Number(value))}
                className="form-select form-select-sm month-select"
              >
                {[
                  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
                ].map((m, i) => (
                  <option key={i} value={i}>{m}</option>
                ))}
              </select>

              <select
                value={date.getFullYear()}
                onChange={({ target: { value } }) => changeYear(Number(value))}
                className="form-select form-select-sm year-select"
              >
                {Array.from(
                  { length: maxYear - minYear + 1 },
                  (_, i) => minYear + i
                ).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            {/* Navigation buttons */}
            {/* Navigation buttons */}
            <div className="month-nav d-flex justify-content-between mt-1 px-2">
              <button
                type="button"  // <-- add this
                onClick={decreaseMonth}
                disabled={prevMonthButtonDisabled}
                className="btn btn-sm btn-outline-primary"
              >
                ◀
              </button>
              <button
                type="button"  // <-- add this
                onClick={increaseMonth}
                disabled={nextMonthButtonDisabled}
                className="btn btn-sm btn-outline-primary"
              >
                ▶
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}
