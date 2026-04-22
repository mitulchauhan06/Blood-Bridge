import { useEffect, useState } from "react";
import hospitalService from "../../../../services/HospitalService";

export default function EmergencyRequestForm() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    bloodGroup: "A+",
    units: 1,
    bloodComponent: "Whole Blood",
    patientCondition: "",
    note: "",
  });

  const groupMap = {
    "A+": "A_positive",
    "A-": "A_negative",
    "B+": "B_positive",
    "B-": "B_negative",
    "O+": "O_positive",
    "O-": "O_negative",
    "AB+": "AB_positive",
    "AB-": "AB_negative",
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await hospitalService.getProfile();
        setProfile(data);
      } catch (err) {
        console.log("Profile fetch error:", err);
      }
    };
    loadProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile) return alert("Profile not loaded, try again.");

    

    const payload = {
      requestType: "emergency",
      requestedBy: profile._id,
      bloodGroups: [formData.bloodGroup],
      unitsRequired: { [formData.bloodGroup]: formData.units },
        requestDate: new Date(),
  neededBefore: new Date(new Date().getTime() + 2 * 60 * 60 * 1000),
      priority: "urgent",
    
      contactName: profile.fullName,
      contactPhone: profile.phone,
      contactEmail:profile.email,
      hospitalAddress: profile.address,
      location: profile.location, 
      
      additionalNotes: formData.note,
    };

    try {
      await hospitalService.createRequest(payload);
      alert("Emergency request sent successfully!");

      // Reset form fields
      setFormData({
        bloodGroup: "A+",
        units: 1,
        bloodComponent: "Whole Blood",
        patientCondition: "",
        note: "",
      });
    } catch (err) {
      console.error(err);
      alert("Failed to send emergency request.");
    }
  };

  if (!profile)
    return <p className="text-gray-500 text-center mt-10">Loading profile…</p>;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-md mt-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Emergency Blood Request</h2>
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Contact Info (Read-Only) */}
        <div className="bg-gray-100 p-4 rounded-md space-y-2">
          <p className="font-semibold text-gray-700">Contact Information</p>
          <div>
            <label className="block text-gray-600 text-sm">Name</label>
            <input
              type="text"
              value={profile.fullName}
              readOnly
              className="w-full border border-gray-300 rounded-md p-2 bg-gray-200 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-gray-600 text-sm">Phone</label>
            <input
              type="text"
              value={profile.phone}
              readOnly
              className="w-full border border-gray-300 rounded-md p-2 bg-gray-200 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-gray-600 text-sm">Hospital Address</label>
            <textarea
              value={profile.address}
              readOnly
              rows={2}
              className="w-full border border-gray-300 rounded-md p-2 bg-gray-200 cursor-not-allowed"
            />
          </div>
        </div>

        {/* Blood Group */}
        <div>
          <label className="block mb-1 font-medium">Blood Group *</label>
          <select
            value={formData.bloodGroup}
            onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            {Object.keys(groupMap).map((bg) => (
              <option key={bg} value={bg}>{bg}</option>
            ))}
          </select>
        </div>

        {/* Units */}
        <div>
          <label className="block mb-1 font-medium">Units Required *</label>
          <input
            type="number"
            min={1}
            value={formData.units}
            onChange={(e) => setFormData({ ...formData, units: Number(e.target.value) })}
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        {/* Blood Component */}
        <div>
          <label className="block mb-1 font-medium">Blood Component *</label>
          <select
            value={formData.bloodComponent}
            onChange={(e) => setFormData({ ...formData, bloodComponent: e.target.value })}
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            {["Whole Blood", "RBC", "Plasma", "Platelets"].map((component) => (
              <option key={component} value={component}>{component}</option>
            ))}
          </select>
        </div>

        {/* Patient Condition */}
        <div>
          <label className="block mb-1 font-medium">Patient Condition / Reason</label>
          <textarea
            value={formData.patientCondition}
            onChange={(e) => setFormData({ ...formData, patientCondition: e.target.value })}
            rows={2}
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block mb-1 font-medium">Additional Notes</label>
          <textarea
            value={formData.note}
            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
            rows={2}
            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-red-500 text-white font-semibold py-2 rounded hover:bg-red-600 transition"
        >
          Send Emergency Request
        </button>
      </form>
    </div>
  );
}
