import React, { useState, useEffect } from "react";
import authService from "../../../services/authService";

export default function Profile() {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [userRole, setUserRole] = useState("");

  // Fetch current user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await authService.getCurrentUser();
        setFormData({
  ...user,
  latitude: user.location?.coordinates?.[1] || "",
  longitude: user.location?.coordinates?.[0] || "",
});
        setUserRole(user.role);
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };
    fetchUser();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {

        let payload = {
  fullName: formData.fullName,
  phone: formData.phone,
  address: formData.address,


  bloodGroup: formData.bloodGroup,
  gender: formData.gender,
  dateOfBirth: formData.dateOfBirth,
  lastDonationDate: formData.lastDonationDate,
  healthInfo: formData.healthInfo,
};

    // Only attach location if valid
    if (formData.latitude && formData.longitude) {
      payload.location = {
        type: "Point",
        coordinates: [
          Number(formData.longitude),
          Number(formData.latitude),
        ],
      };
    }


      const updatedUser = await authService.updateProfile(payload);
      setFormData(updatedUser);
      alert("Profile updated successfully!");
      setEditing(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
      alert("Error updating profile");
    }
  };

  if (!formData || !formData.role) return <div>Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800">My Profile</h2>
        <p className="text-gray-500 text-sm">Manage your personal details</p>
      </div>

      {/* PROFILE CARD */}
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        {/* Profile Picture */}
        <div className="flex items-center gap-4">
          <img
            src="https://i.pravatar.cc/100"
            className="w-20 h-20 rounded-full border"
            alt="profile"
          />
          <div>
            <h3 className="text-xl font-semibold">
              {formData.fullName || formData.organizationName || formData.hospitalName || formData.bloodBankName}
            </h3>
            <p className="text-gray-500">{formData.email}</p>
          </div>
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          {/* Common Fields */}
          <div>
            <label className="text-gray-600 text-sm">Full Name</label>
            <input
              disabled={!editing}
              name="fullName"
              value={formData.fullName || ""}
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

          <div>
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
  <label className="text-gray-600 text-sm">Location</label>

  <button
    type="button"
    disabled={!editing}
    onClick={() => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData({
            ...formData,
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        (err) => {
          alert("Location permission denied");
        }
      );
    }}
   className={`mt-2 px-3 py-1 rounded ${
    editing ? "bg-blue-500 text-white" : "bg-gray-300 cursor-not-allowed"
  }`}
  >
    Get Current Location
  </button>

  {formData.latitude && (
    <p className="text-xs text-gray-500 mt-1">
      Lat: {formData.latitude}, Lng: {formData.longitude}
    </p>
  )}
</div>

          {/* Role-Specific Fields */}
          {userRole === "donor" && (
            <>
              <div>
                <label className="text-gray-600 text-sm">Blood Group</label>
                <select
                  disabled={!editing}
                  name="bloodGroup"
                  value={formData.bloodGroup || ""}
                  onChange={handleChange}
                  className="w-full border rounded p-2 mt-1"
                >
                  <option value="">Select Blood Group</option> 
                  {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-gray-600 text-sm">Gender</label>
                <select
                  disabled={!editing}
                  name="gender"
                  value={formData.gender || ""}
                  onChange={handleChange}
                  className="w-full border rounded p-2 mt-1"
                >
                  {["Male","Female","Other"].map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-600 text-sm">Date of Birth</label>
                <input
                  type="date"
                  disabled={!editing}
                  name="dateOfBirth"
                  value={formData.dateOfBirth ? formData.dateOfBirth.slice(0,10) : ""}
                  onChange={handleChange}
                  className="w-full border rounded p-2 mt-1"
                />
              </div>
              <div>
                <label className="text-gray-600 text-sm">Last Donation Date</label>
                <input
                  type="date"
                  disabled={!editing}
                  name="lastDonationDate"
                  value={formData.lastDonationDate ? formData.lastDonationDate.slice(0,10) : ""}
                  onChange={handleChange}
                  className="w-full border rounded p-2 mt-1"
                />
              </div>
              <div>
                <label className="text-gray-600 text-sm">Health Info</label>
                <input
                  disabled={!editing}
                  name="healthInfo"
                  value={formData.healthInfo || ""}
                  onChange={handleChange}
                  className="w-full border rounded p-2 mt-1"
                />
              </div>
            </>
          )}

          {/* You can add hospital, organization, bloodbank, recipient fields similarly */}
        </div>

        {/* Buttons */}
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
