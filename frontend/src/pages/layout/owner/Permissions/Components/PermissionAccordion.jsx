import React, { useState } from "react";
import {
  ChevronDown,
  LockKeyhole,
  ShieldCheck,
  Folder,
  CheckCircle2,
} from "lucide-react";
import "./styles/PermissionAccordian.css";

export default function PermissionAccordion({ grouped, selected, setSelected }) {
  const [openMain, setOpenMain] = useState({});
  const [openSub, setOpenSub] = useState({});

  const toggleOne = (perm) => {
    const code = `${perm.module}_${perm.action}`;
    setSelected((prev) =>
      prev.includes(code)
        ? prev.filter((c) => c !== code)
        : [...prev, code]
    );
  };

  const toggleSubModule = (perms, checked) => {
    const codes = perms.map((p) => `${p.module}_${p.action}`);
    setSelected((prev) =>
      checked
        ? Array.from(new Set([...prev, ...codes]))
        : prev.filter((c) => !codes.includes(c))
    );
  };

  const toggleMainGroup = (main, checked) => {
    const codes = Object.values(grouped[main] || {})
      .flat()
      .map((p) => `${p.module}_${p.action}`);
    setSelected((prev) =>
      checked
        ? Array.from(new Set([...prev, ...codes]))
        : prev.filter((c) => !codes.includes(c))
    );
  };

  // toggle manually only when Chevron clicked
  const handleMainToggle = (i) => {
    setOpenMain((prev) => ({ ...prev, [i]: !prev[i] }));
  };

  const handleSubToggle = (i, j) => {
    setOpenSub((prev) => ({
      ...prev,
      [`${i}-${j}`]: !prev[`${i}-${j}`],
    }));
  };

  return (
    <div className="permission-accordion ">
      <div className="row g-2" >
        {Object.keys(grouped).map((main, i) => {
          const allCodes = Object.values(grouped[main])
            .flat()
            .map((p) => `${p.module}_${p.action}`);
          const allSelected = allCodes.every((c) => selected.includes(c));
          const partialSelected =
            allCodes.some((c) => selected.includes(c)) && !allSelected;

          return (
            <div className="col-md-12 " key={main} >
              <div className="perm-main-group shadow-sm" style={{ borderRadius: "0px" ,border:"1px solid #adf2b9ff" }}>
                <div
                  className="perm-header d-flex justify-content-between align-items-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="d-flex align-items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      ref={(el) => el && (el.indeterminate = partialSelected)}
                      onChange={(e) => toggleMainGroup(main, e.target.checked)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <h5 className="m-0 fw-semibold text-uppercase text-primary">
                      <ShieldCheck size={18} className="me-1 text-success" />
                      {main}
                    </h5>
                  </div>

                  {/* only this icon toggles open/close */}
                  <ChevronDown
                    className={`toggle-icon ${openMain[i] ? "rotated" : ""}`}
                    style={{ cursor: "pointer" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMainToggle(i);
                    }}
                  />
                </div>

                {/* Main collapse body */}
                {openMain[i] && (
                  <div className="perm-body mt-0" >
                    <div className="row g-2" style={{ borderRadius: "0px" }}>
                      {Object.entries(grouped[main]).map(([module, perms], j) => {
                        const allSubCodes = perms.map(
                          (p) => `${p.module}_${p.action}`
                        );
                        const allSubSelected = allSubCodes.every((c) =>
                          selected.includes(c)
                        );
                        const partialSub =
                          allSubCodes.some((c) => selected.includes(c)) &&
                          !allSubSelected;

                        return (
                          <div className="col-md-12" key={`${main}-${module}`}>
                            <div
                              className="perm-subgroup"  style={{ borderRadius: "0px" ,border:"1px solid #adf2b9ff" }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="perm-sub-header d-flex align-items-center justify-content-between" style={{ borderRadius: "0px" }}>
                                <div className="d-flex align-items-center gap-2" style={{ borderRadius: "0px" }}>
                                  <input
                                    type="checkbox"
                                    checked={allSubSelected}
                                    ref={(el) => el && (el.indeterminate = partialSub)}
                                    onChange={(e) =>
                                      toggleSubModule(perms, e.target.checked)
                                    }
                                    onClick={(e) => e.stopPropagation()}
                                  />
                                  <span className="fw-semibold text-dark">
                                    <Folder size={16} className="me-1 text-warning" />
                                    {module.replaceAll("_", " ")}
                                  </span>
                                </div>

                                <ChevronDown
                                  className={`toggle-icon-sm ${openSub[`${i}-${j}`] ? "rotated" : ""
                                    }`}
                                  style={{ cursor: "pointer" }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSubToggle(i, j);
                                  }}
                                />
                              </div>

                              {/* Sub collapse body */}
                              {openSub[`${i}-${j}`] && (
                                <div className="perm-actions mt-2">
                                  <div className="row g-2">
                                    {perms.map((p, idx) => {
                                      const code = `${p.module}_${p.action}`;
                                      return (
                                        <div className="col-md-3" key={`${main}_${module}_${idx}`}>
                                          <div
                                            className={`perm-action-card ${selected.includes(code) ? "selected" : ""}`}
                                            onClick={(e) => e.stopPropagation()}
                                            style={{ borderRadius: "0px" }}
                                          >
                                            <div className="d-flex align-items-center justify-content-between w-100">
                                              <div className="d-flex align-items-center gap-2">
                                                <input
                                                  type="checkbox"
                                                  checked={selected.includes(code)}
                                                  onClick={(e) => e.stopPropagation()}
                                                  onChange={() => toggleOne(p)}
                                                />
                                                <label className="fw-semibold mb-0 text-capitalize">{p.action}</label>
                                              </div>

                                              {selected.includes(code) && (
                                                <CheckCircle2 size={14} className="text-success" />
                                              )}
                                            </div>

                                            <div className="perm-code small text-muted mt-1 d-flex align-items-center">
                                              <LockKeyhole size={12} className="me-1" />
                                              {code}
                                            </div>
                                          </div>
                                        </div>
                                      );

                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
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
