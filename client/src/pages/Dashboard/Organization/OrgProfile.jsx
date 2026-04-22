import React, { useState, useEffect } from "react";
import authService from "../../../services/authService";

export default function OrgProfile() {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch Organization User
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await authService.getCurrentUser();
        setFormData(user);
      } catch (err) {
        console.error("Error fetching user:", err);
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    try {
      const updatedUser = await authService.updateProfile(formData);
      setFormData(updatedUser);
      alert("Profile updated successfully!");
      setEditing(false);
    } catch (err) {
      console.error("Update failed:", err);
      alert("Error updating profile");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* ---------- HEADER ---------- */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800">
          Organization Profile
        </h2>
        <p className="text-gray-500 text-sm">
          Manage your organization’s details
        </p>
      </div>

      {/* ---------- PROFILE CARD ---------- */}
      <div className="bg-white shadow rounded-lg p-6 space-y-6">
        
        {/* Top Section */}
        <div className="flex items-center gap-4">
          <img
            src="https://i.pravatar.cc/100"
            className="w-20 h-20 rounded-full border"
            alt="profile"
          />
          <div>
            <h3 className="text-xl font-semibold">
              {formData.organizationName || "Organization"}
            </h3>
            <p className="text-gray-500">{formData.email}</p>
          </div>
        </div>

        {/* ---------- FORM ---------- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div>
            <label className="text-gray-600 text-sm">Organization Name</label>
            <input
              disabled={!editing}
              name="organizationName"
              value={formData.organizationName || ""}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>

          <div>
            <label className="text-gray-600 text-sm">Phone</label>
            <input
              disabled={!editing}
              name="phone"
              value={formData.phone || ""}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="text-gray-600 text-sm">Address</label>
            <input
              disabled={!editing}
              name="address"
              value={formData.address || ""}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>

          <div>
            <label className="text-gray-600 text-sm">Website</label>
            <input
              disabled={!editing}
              name="website"
              value={formData.website || ""}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>

          <div>
            <label className="text-gray-600 text-sm">Registration Number</label>
            <input
              disabled={!editing}
              name="registrationID"
          value={formData.registrationID || ""}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            />
          </div>

          <div>
            <label className="text-gray-600 text-sm">Organization Type</label>
            <select
              disabled={!editing}
              name="organizationType"
              value={formData.organizationType || ""}
              onChange={handleChange}
              className="w-full border rounded p-2 mt-1"
            >
              <option value="">Select</option>
              <option value="NGO">NGO</option>
              <option value="Government">Government</option>
              <option value="Hospital">Hospital</option>
              <option value="Blood Bank">Blood Bank</option>
            </select>
          </div>

        </div>

        {/* ---------- BUTTONS ---------- */}
        <div className="flex justify-end gap-3 pt-4">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditing(false)}
                className="px-4 py-2 bg-gray-200 rounded"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Save Changes
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
