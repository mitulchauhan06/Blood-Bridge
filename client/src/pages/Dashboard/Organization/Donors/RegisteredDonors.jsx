


// src/pages/.../RegisteredDonors.jsx
import { useEffect, useState , } from "react";

import { useParams } from "react-router-dom";

import organizationService from "../../../../services/orgService";
import { toast } from "react-toastify";

const RegisteredDonors = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [showDonateModal, setShowDonateModal] = useState(false);
const [selectedReg, setSelectedReg] = useState(null);
const [hemoglobin, setHemoglobin] = useState("");
const [notes, setNotes] = useState("");
const [volume, setVolume] = useState("");


const [summary, setSummary] = useState({
  total: 0,
  approved: 0,
  pending: 0,
  rejected: 0,
  donated: 0
});



const openDonateModal = (reg) => {
  setSelectedReg(reg);
  setShowDonateModal(true);
};

const { campId } = useParams();

  useEffect(() => {
    loadRegistrations();
  }, []);

  const loadRegistrations = async () => {
    setLoading(true);
    try {
      const data = await organizationService.getRegistrations(campId);
      // If API returns { success: true, ... } adjust accordingly:
      const regs = Array.isArray(data) ? data : data.registrations || data;
      setRegistrations(regs);
          setSummary(data.summary);
    } catch (error) {
      toast.error("Failed to load registered donors");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
  try {
    let res;

    if (status === "approved") {
      res = await organizationService.approveRegistration(id);
    } else if (status === "rejected") {
      res = await organizationService.rejectRegistration(id);
    } else {
      toast.error("Invalid status");
      return;
    }

    toast.success(res.message || "Status updated");
    loadRegistrations();
  } catch (error) {
    toast.error("Failed to update status");
  }
};

  const markDonated = async (id) => {
    if (!window.confirm("Mark this registration as DONATED? This will create a donation record.")) return;
    try {
      setProcessingId(id);
      await organizationService.markAsDonated(id);
      toast.success("Donation recorded");
      loadRegistrations();
    } catch (error) {
      toast.error("Failed to record donation");
    } finally {
      setProcessingId(null);
    }
  };



  const handleSubmitDonation = async () => {
  if (!hemoglobin) {
    toast.error("Hemoglobin is required");
    return;
  }

  try {
    await organizationService.markAsDonated(selectedReg._id, {
      hemoglobin,
      volumeMl: Number(volume),
      notes,

    });

    toast.success("Donation saved");

    // reset
    setHemoglobin("");
    setVolume("");
    setNotes("");
    setSelectedReg(null);
    setShowDonateModal(false);

    loadRegistrations();
  } catch (err) {
    toast.error("Failed to record donation");
  }
};


  if (loading) return <div className="p-6 text-center text-gray-600">Loading...</div>;

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold text-red-600 mb-6">Registered Donors</h1>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">

  <div className="bg-white p-4 rounded shadow text-center">
    <p className="text-gray-500">Total</p>
    <h2 className="text-xl font-bold">{summary.total}</h2>
  </div>

  <div className="bg-green-100 p-4 rounded text-center">
    <p>Approved</p>
    <h2 className="font-bold">{summary.approved}</h2>
  </div>

  <div className="bg-yellow-100 p-4 rounded text-center">
    <p>Pending</p>
    <h2 className="font-bold">{summary.pending}</h2>
  </div>

  <div className="bg-red-100 p-4 rounded text-center">
    <p>Rejected</p>
    <h2 className="font-bold">{summary.rejected}</h2>
  </div>

  <div className="bg-blue-100 p-4 rounded text-center">
    <p>Donated</p>
    <h2 className="font-bold">{summary.donated}</h2>
  </div>

</div>

      <div className="bg-white/20 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-white/30 overflow-auto">
        {registrations.length === 0 ? (
          <p className="text-center text-gray-700">No donors have registered yet.</p>
        ) : (
          <table className="min-w-full border-collapse text-left">
            <thead>
              <tr className="bg-white/40 text-gray-700">
                <th className="p-3">Donor</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Camp</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {registrations.map((reg) => (
                <tr key={reg._id} className="border-b hover:bg-white/10 transition">
                  <td className="p-3">
                    <div className="font-semibold">{reg.user?.fullName || "Unknown"}</div>
                    <div className="text-sm text-red-700">Blood: {reg.user?.bloodGroup || "N/A"}</div>
                  </td>

                  <td className="p-3">
                    <div>{reg.user?.email}</div>
                    <div>{reg.user?.phone}</div>
                  </td>

                  <td className="p-3">
                    <div className="font-semibold">{reg.camp?.campName || reg.camp?.title}</div>
                    <div className="text-sm text-gray-700">{reg.camp?.fullAddress || reg.camp?.location}</div>
                    <div className="text-xs text-gray-500">Date: {reg.camp?.startDate || reg.camp?.date}</div>
                  </td>

                  <td className="p-3">
                    <span className={`px-3 py-1 rounded-xl text-white text-sm shadow-lg ${
                      reg.status === "approved" ? "bg-green-600" :
                      reg.status === "rejected" ? "bg-red-600" :
                      reg.status === "donated" ? "bg-blue-600" : "bg-yellow-600"
                    }`}>
                      {reg.status}
                    </span>
                  </td>

                  <td className="p-3 flex gap-2">
                    <button
                      className="px-3 py-1 rounded-xl bg-green-600 text-white shadow hover:bg-green-700 transition"
                      onClick={() => updateStatus(reg._id, "approved")}
                      disabled={reg.status === "approved" || reg.status === "donated"}
                    >
                      Approve
                    </button>

                    <button
                      className="px-3 py-1 rounded-xl bg-red-600 text-white shadow hover:bg-red-700 transition"
                      onClick={() => updateStatus(reg._id, "rejected")}
                      disabled={reg.status === "rejected" || reg.status === "donated"}
                    >
                      Reject
                    </button>

                   <button
  onClick={() => openDonateModal(reg)}
  className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
>
  Mark as Donated
</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}



        
      </div>

       {showDonateModal && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
      <h2 className="text-xl font-bold mb-4">Record Donation</h2>


      {/* Volume */}
<label className="font-semibold">Blood Volume (ml)</label>
<input
  type="number"
  className="w-full border p-2 rounded mb-4"
  value={volume}
  onChange={(e) => setVolume(e.target.value)}
  placeholder="Enter blood volume in ml"
/>


      {/* Hemoglobin */}
      <label className="font-semibold">Hemoglobin (g/dL)</label>
      <input
        type="number"
        className="w-full border p-2 rounded mb-4"
        value={hemoglobin}
        onChange={(e) => setHemoglobin(e.target.value)}
      />




      {/* Notes */}
      <label className="font-semibold">Notes</label>
      <textarea
        className="w-full border p-2 rounded mb-4"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      <div className="flex justify-end gap-3">
        <button
          onClick={() => setShowDonateModal(false)}
          className="px-4 py-2 bg-gray-300 rounded"
        >
          Cancel
        </button>

        <button
          onClick={handleSubmitDonation}
          className="px-4 py-2 bg-green-600 text-white rounded"
        >
          Submit
        </button>
      </div>
    </div>
  </div>
)}

       


    </div>
  );
};





export default RegisteredDonors;