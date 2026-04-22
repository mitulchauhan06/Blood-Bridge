import React, { useState, useEffect } from "react";
import authService from "../../../services/authService";

export default function HospitalProfile() {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    hospitalName: "",
    phone: "",
    address: "",
    licenseNumber: "",
    hospitalType: "",
    website: "",
    emergencyContact: "",
    hasBloodBank: "", // boolean mapped from select
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Normalize backend->frontend hospitalType values if needed
  const normalizeHospitalTypeFromBackend = (val) => {
    if (!val) return "";
    // backend may store "Private" or "Public" (per schema)
    return val; // already matches schema
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await authService.getCurrentUser();
        // handle both { success: true, user: {...} } and direct user object
        const user = res && res.user ? res.user : res;

        // Map backend fields to our form fields
        setFormData({
          hospitalName: user.hospitalName || "",
          phone: user.phone || "",
          address: user.address || user.hospitalAddress || "",
          licenseNumber: user.licenseNumber || "",
          hospitalType: normalizeHospitalTypeFromBackend(user.hospitalType) || "",
          website: user.website || "",
          emergencyContact: user.emergencyContact || "",
          // if backend has bloodBankName or boolean, adapt:
          hasBloodBank:
            user.hasBloodBank !== undefined
              ? user.hasBloodBank ? "Yes" : "No"
              : user.bloodBankName
              ? "Yes"
              : "", // "" means unknown
                latitude: user.location?.coordinates?.[1] || "",
  longitude: user.location?.coordinates?.[0] || "",
        });

        setErrorMsg("");
      } catch (err) {
        console.error("Error fetching user:", err);
        setErrorMsg(
          err?.response?.data?.message || err?.message || "Failed to fetch user"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setErrorMsg("");
    // Prepare payload - only allowed fields
    let payload = {
      hospitalName: formData.hospitalName,
      phone: formData.phone,
      address: formData.address,
       
        

      licenseNumber: formData.licenseNumber,
      // Ensure hospitalType uses schema-allowed values (Private / Public)
      hospitalType:
        formData.hospitalType === "Private" ? "Private" : formData.hospitalType === "Public" ? "Public" : "",
      website: formData.website,
      emergencyContact: formData.emergencyContact,
      // Map hasBloodBank back to expected backend field:
      hasBloodBank:
        formData.hasBloodBank === "Yes" ? true : formData.hasBloodBank === "No" ? false : undefined,
    };

      if (formData.latitude && formData.longitude) {
    payload.location = {
      type: "Point",
      coordinates: [
        Number(formData.longitude),
        Number(formData.latitude),
      ],
    };
  }

    


    try {
      const updated = await authService.updateProfile(payload);
      // API might return { success:true, user: {...} } or user directly
      const updatedUser = updated && updated.user ? updated.user : updated;
      setFormData((prev) => ({
        ...prev,
        hospitalName: updatedUser.hospitalName || prev.hospitalName,
        phone: updatedUser.phone || prev.phone,
        address: updatedUser.address || updatedUser.hospitalAddress || prev.address,
        licenseNumber: updatedUser.licenseNumber || prev.licenseNumber,
        hospitalType: updatedUser.hospitalType || prev.hospitalType,
        website: updatedUser.website || prev.website,
        emergencyContact: updatedUser.emergencyContact || prev.emergencyContact,
        hasBloodBank:
          updatedUser.hasBloodBank !== undefined
            ? updatedUser.hasBloodBank
              ? "Yes"
              : "No"
            : prev.hasBloodBank,
            latitude: updatedUser.location?.coordinates?.[1] || prev.latitude,
      longitude: updatedUser.location?.coordinates?.[0] || prev.longitude,
      }));
      alert("Profile updated successfully!");
      setEditing(false);
    } catch (err) {
      console.error("Update failed:", err);
      const msg = err?.response?.data?.message || err?.message || "Error updating profile";
      setErrorMsg(msg);
      alert(msg);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800">Hospital Profile</h2>
        <p className="text-gray-500 text-sm">Manage your hospital details & information</p>
        {errorMsg && <p className="text-red-600 mt-2">{errorMsg}</p>}
      </div>

      <div className="bg-white shadow rounded-lg p-6 space-y-6">
        <div className="flex items-center gap-4">
          <img src="https://i.pravatar.cc/100" className="w-20 h-20 rounded-full border" alt="profile" />
          <div>
            <h3 className="text-xl font-semibold">{formData.hospitalName || "Hospital"}</h3>
            {/* show email if available */}
            <p className="text-gray-500">{formData.email || ""}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-gray-600 text-sm">Hospital Name</label>
            <input disabled={!editing} name="hospitalName" value={formData.hospitalName || ""} onChange={handleChange}
              className="w-full border rounded p-2 mt-1" />
          </div>

          <div>
            <label className="text-gray-600 text-sm">Phone</label>
            <input disabled={!editing} name="phone" value={formData.phone || ""} onChange={handleChange}
              className="w-full border rounded p-2 mt-1" />
          </div>

          <div className="col-span-1 sm:col-span-2">
            <label className="text-gray-600 text-sm">Address</label>
            <input disabled={!editing} name="address" value={formData.address || ""} onChange={handleChange}
              className="w-full border rounded p-2 mt-1" />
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
        () => alert("Location permission denied")
      );
    }}
    className={`mt-2 px-3 py-1 rounded ${
      editing ? "bg-blue-500 text-white" : "bg-gray-300"
    }`}
  >
    Get Current Location
  </button>

  {formData.latitude && (
    <p className="text-xs mt-1">
      Lat: {formData.latitude}, Lng: {formData.longitude}
    </p>
  )}
</div>

          <div>
            <label className="text-gray-600 text-sm">License Number</label>
            <input disabled={!editing} name="licenseNumber" value={formData.licenseNumber || ""} onChange={handleChange}
              className="w-full border rounded p-2 mt-1" />
          </div>

          <div>
            <label className="text-gray-600 text-sm">Hospital Type</label>
            <select disabled={!editing} name="hospitalType" value={formData.hospitalType || ""} onChange={handleChange}
              className="w-full border rounded p-2 mt-1">
              <option value="">Select</option>
              {/* keep values matching schema enum */}
              <option value="Private">Private</option>
              <option value="Public">Government</option>
              <option value="Trust">Trust</option>
            </select>
          </div>

          <div>
            <label className="text-gray-600 text-sm">Website</label>
            <input disabled={!editing} name="website" value={formData.website || ""} onChange={handleChange}
              className="w-full border rounded p-2 mt-1" />
          </div>

          <div>
            <label className="text-gray-600 text-sm">Emergency Contact</label>
            <input disabled={!editing} name="emergencyContact" value={formData.emergencyContact || ""} onChange={handleChange}
              className="w-full border rounded p-2 mt-1" />
          </div>

          <div>
            <label className="text-gray-600 text-sm">Blood Bank Available</label>
            <select disabled={!editing} name="hasBloodBank" value={formData.hasBloodBank || ""} onChange={handleChange}
              className="w-full border rounded p-2 mt-1">
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          {!editing ? (
            <button onClick={() => setEditing(true)} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">Edit Profile</button>
          ) : (
            <>
              <button onClick={() => setEditing(false)} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">Save Changes</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
