


import { useEffect, useState } from "react";
import hospitalService from "../../../../services/HospitalService";

const OrgRequestForm = () => {
  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    bloodGroup: "",
    unitsRequired: "",
    priority: "normal",
    requestDate: "",
    neededBefore: "",
    additionalNotes: "",
  });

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
  ...formData,
  requestedBy: profile._id,
  contactName: profile.fullName,
  contactPhone: profile.phone,
  contactEmail: profile.email,
  hospitalAddress: profile.address,
  location: profile.location, 
  requestType: "organization",
};


    try {
      const res = await hospitalService.createRequest(payload);
      alert("Request Sent Successfully!");
      console.log(res);
      setFormData({
        bloodGroup: "",
        unitsRequired: "",
        priority: "normal",
        requestDate: "",
        neededBefore: "",
        additionalNotes: "",
      });
    } catch (err) {
      console.log("Submit Error:", err);
      alert("Failed to send request");
    }
  };

  if (!profile)
    return <p className="text-gray-500 text-center mt-10">Loading profile…</p>;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-md mt-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        Organization Blood Request
      </h2>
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
            <label className="block text-gray-600 text-sm">Email</label>
            <input
              type="text"
              value={profile.email}
              readOnly
              className="w-full border border-gray-300 rounded-md p-2 bg-gray-200 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-gray-600 text-sm">Hospital Address</label>
            <input
              type="text"
              value={profile.address}
              readOnly
              className="w-full border border-gray-300 rounded-md p-2 bg-gray-200 cursor-not-allowed"
            />
          </div>
        </div>

        {/* Multiple Blood Groups */}
<div>
  <label className="block text-gray-700 font-medium mb-1">
    Select Blood Groups (Multiple Allowed)
  </label>

  <div className="grid grid-cols-2 gap-2 p-3 border border-gray-300 rounded-md">
    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((bg) => (
      <label key={bg} className="flex items-center gap-2">
        <input
          type="checkbox"
          value={bg}
          checked={formData.bloodGroups?.includes(bg)}
          onChange={(e) => {
            const value = e.target.value;
            let updated = [...(formData.bloodGroups || [])];

            if (updated.includes(value)) {
              updated = updated.filter((x) => x !== value);
            } else {
              updated.push(value);
            }

            setFormData({ ...formData, bloodGroups: updated });
          }}
          className="h-4 w-4 text-red-500"
        />
        <span>{bg}</span>
      </label>
    ))}
  </div>
</div>



      {/* Units Required for Selected Groups */}
{formData.bloodGroups && formData.bloodGroups.length > 0 && (
  <div className="mt-4 space-y-3">
    <p className="text-gray-700 font-medium">Units Required (per group)</p>

    {formData.bloodGroups.map((bg) => (
      <div key={bg}>
        <label className="block text-gray-600 mb-1">{bg}</label>
        <input
          type="number"
          min="1"
          className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
          value={formData.unitsRequired?.[bg] || ""}
          onChange={(e) => {
            setFormData({
              ...formData,
              unitsRequired: {
                ...(formData.unitsRequired || {}),
                [bg]: e.target.value,
              },
            });
          }}
          required
        />
      </div>
    ))}
  </div>
)}



        {/* Priority */}
        <div>
          <label className="block text-gray-700 mb-1">Priority</label>
          <select
            className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
            value={formData.priority}
            onChange={(e) =>
              setFormData({ ...formData, priority: e.target.value })
            }
          >
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        {/* Request Date */}
        <div>
          <label className="block text-gray-700 mb-1">Request Date</label>
          <input
            type="date"
            className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
            value={formData.requestDate}
            onChange={(e) =>
              setFormData({ ...formData, requestDate: e.target.value })
            }
            required
          />
        </div>

        {/* Needed Before */}
        <div>
          <label className="block text-gray-700 mb-1">Need Before</label>
          <input
            type="datetime-local"
            className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
            value={formData.neededBefore}
            onChange={(e) =>
              setFormData({ ...formData, neededBefore: e.target.value })
            }
            required
          />
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-gray-700 mb-1">Additional Notes</label>
          <textarea
            className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
            value={formData.additionalNotes}
            onChange={(e) =>
              setFormData({ ...formData, additionalNotes: e.target.value })
            }
          />
        </div>

        <button
          type="submit"
          className="w-full bg-red-500 text-white font-semibold py-2 rounded-md hover:bg-red-600 transition-colors"
        >
          Submit Request
        </button>
      </form>
    </div>
  );
};

export default OrgRequestForm;
