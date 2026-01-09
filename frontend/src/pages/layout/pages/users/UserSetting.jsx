import React, { useEffect, useState } from "react";
import { UserSettingAPI, UserAPI } from "../../../../api/users";
import Swal from "sweetalert2";

export default function SettingsForm() {
  const [settings, setSettings] = useState({
    itemsPerPage: 25,
    theme: "full",
    language: "en",
  });
  const [loading, setLoading] = useState(false);
  const [settingId, setSettingId] = useState(null);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const me = await UserAPI.me();
        setUserId(me.id);

        const res = await UserSettingAPI.getByUser(me.id);
        if (res && res.id) {
          setSettings({
            itemsPerPage: res.item_per_page || 10,
            theme: res.theme || "full",
            language: res.lang || "en",
          });
          setSettingId(res.id);
        }
      } catch (err) {
        console.warn("No existing settings, will create new one.");
      }
    };

    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (settingId) {
        await UserSettingAPI.update(settingId, {
          item_per_page: settings.itemsPerPage,
          theme: settings.theme,
          lang: settings.language,
        });
        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Settings updated successfully",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        const newSetting = await UserSettingAPI.create({
          item_per_page: settings.itemsPerPage,
          theme: settings.theme,
          lang: settings.language,
          user: userId,
        });
        setSettingId(newSetting.id);
        Swal.fire({
          icon: "success",
          title: "Saved!",
          text: "Settings created successfully",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save settings",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center bg-light">
      <div className="card shadow-sm p-4" style={{ width: "350px", borderRadius: "12px" }}>
        <h5 className="text-center mb-3 fw-bold text-primary">User Preferences</h5>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Items per page</label>
            <select
              name="itemsPerPage"
              value={settings.itemsPerPage}
              onChange={handleChange}
              className="form-select"
            >
              {[50,250,500,1000,2500,5000].map((num) => (
                <option key={num} value={num}>{num}</option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Theme</label>
            <select
              name="theme"
              value={settings.theme}
              onChange={handleChange}
              className="form-select"
            >
              <option value="full">Full Width</option>
              <option value="sidebar">Sidebar</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Language</label>
            <select
              name="language"
              value={settings.language}
              onChange={handleChange}
              className="form-select"
            >
              <option value="en">English</option>
              <option value="bn">বাংলা</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary w-100 fw-semibold" disabled={loading}>
            {loading ? "Saving..." : settingId ? "Update Settings" : "Save Settings"}
          </button>
        </form>
      </div>
    </div>
  );
}
