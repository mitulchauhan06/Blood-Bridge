import React, { useEffect, useState } from "react";
import { FaUserMd, FaMapMarkerAlt, FaClock, FaTint } from "react-icons/fa";
import donorService from "../../../services/donorService";
import socket from "../../../socket";

/* ---------------- Helper ---------------- */
const formatDateTime = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
};

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [respondingId, setRespondingId] = useState(null);
const [respondedIds, setRespondedIds] = useState([]);


  /* ---------------- LOAD DATA ---------------- */
  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await donorService.getEmergencyRequests(); // ✅ UPDATED API
      setRequests(res.requests || []);
    } catch (err) {
      console.error("Error loading requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const [donateModal, setDonateModal] = useState({
  open: false,
  request: null,
    units: 1,
  note: "",
  loading: false,
});

  useEffect(() => {
    loadRequests();

    /* ---------------- SOCKET LISTENER ---------------- */
    socket.on("new-notification", (data) => {
      if (data.type === "emergency") {
        console.log("🔥 New emergency request received");
        loadRequests(); // refresh list
      }
    });

    return () => socket.off("new-notification");
  }, []);

  /* ----------------   AUTO REMOVE EXPIRED    ---------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setRequests((prev) =>
        prev.filter((req) => {
          if (!req.neededBefore) return true;
          return new Date(req.neededBefore) > new Date();
        })
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

    

  const handleDonate = async () => {
  try {
    setDonateModal((prev) => ({ ...prev, loading: true }));

    const requestId = donateModal.request._id;

    await donorService.respondToRequest(requestId, {
       units: donateModal.units,
      note: donateModal.note,
    });

    setRespondedIds((prev) => [...prev, requestId]);

    setDonateModal({ open: false, request: null, unit: 1 ,  note: "", loading: false });

  } catch (err) {
    alert(err?.response?.data?.message || "Error");
  }
};


const openDonateModal = (req) => {
  setDonateModal({
    open: true,
    request: req,
     units: 1,
    note: "",
    loading: false,
  });
};


const openMap = (address) => {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  window.open(url, "_blank");
};


const Modal = ({ open, onClose, title, children, footer }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-md shadow-xl">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose}>X</button>
        </div>

        <div className="p-4">{children}</div>

        {footer && <div className="p-4 border-t">{footer}</div>}
      </div>
    </div>
  );
};



  if (loading) return <p className="p-4 text-gray-500">Loading requests...</p>;

  return (
    <div className="space-y-6 p-4">

      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-gray-800">
          Emergency Blood Requests
        </h2>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        {requests.length === 0 && (
          <div className="text-gray-500 bg-white p-6 rounded-lg shadow">
            No emergency requests nearby
          </div>
        )}

        {requests.map((req) => (
          <div
            key={req._id}
            className="bg-white rounded-xl p-5 border shadow-sm hover:shadow-md transition-all"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <FaUserMd className="text-red-600" />
                {req.requestedBy?.fullName || "Hospital"}
              </h3>

              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                EMERGENCY
              </span>
            </div>

            {/* Body */}
            <div className="space-y-3 text-sm text-gray-700">

  <p className="flex items-center gap-2">
    <FaTint className="text-red-500" />
    Blood Needed:
    <span className="font-semibold">
      {req.bloodGroups?.join(", ")}
    </span>
  </p>

  <p className="flex items-center gap-2">
    <FaClock className="text-red-500" />
    Deadline:
    <span className="font-medium">
      {formatDateTime(req.neededBefore)}
    </span>
  </p>

  <p className="flex items-start gap-2">
    <FaMapMarkerAlt className="text-red-500 mt-1" />
    <span className="line-clamp-2">
      {req.hospitalAddress}
    </span>
  </p>

</div>

        

            {/* CTA */}
        <div className="mt-4 flex gap-2">

  {/* View Details */}
  <button
    onClick={() => openMap(req.hospitalAddress)}
    className="flex-1 py-2 border rounded-lg text-sm hover:bg-gray-100"
  >
    View Location
  </button>

  {/* Donate */}
  <button
  onClick={() => openDonateModal(req)}
  disabled={
    respondingId === req._id || respondedIds.includes(req._id)
  }
  className={`flex-1 py-2 rounded-lg text-sm font-medium transition
    ${
      respondedIds.includes(req._id)
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-green-600 hover:bg-green-700 text-white"
    }
  `}
>
  {respondingId === req._id
    ? "Processing..."
    : respondedIds.includes(req._id)
    ? "Pending Approval"
    : "Donate"}
</button>

</div>
          </div>
        ))}




        <Modal
  open={donateModal.open}
  onClose={() => setDonateModal({ open: false })}
  title="Confirm Donation"
  footer={
  <div className="flex gap-2">

    <button
      onClick={() => setDonateModal({ open: false })}
      className="flex-1 py-2 border rounded"
    >
      Cancel
    </button>

    <button
      disabled={donateModal.loading}
      onClick={handleDonate}
      className="flex-1 py-2 bg-green-600 text-white rounded"
    >
      {donateModal.loading ? "Processing..." : "Confirm Donation"}
    </button>

  </div>

}
>

  {donateModal.request && (
  <div className="space-y-4">

    {/* Hospital Info */}
    <div>
      <h4 className="font-semibold text-lg text-gray-800">
        {donateModal.request.requestedBy?.fullName}
      </h4>
      <p className="text-sm text-gray-500">
        Emergency Blood Requirement
      </p>
    </div>

    {/* Details */}
    <div className="space-y-2 text-sm text-gray-700">

      <p>
        <strong>Blood Required:</strong>{" "}
        {donateModal.request.bloodGroups?.join(", ")}
      </p>

      <p>
        <strong>Deadline:</strong>{" "}
        {formatDateTime(donateModal.request.neededBefore)}
      </p>

      <p>
        <strong>Address:</strong>{" "}
        {donateModal.request.hospitalAddress}
      </p>

    </div>
   

   {/* Units */}
<div className="space-y-2">
  <label className="text-sm font-medium text-gray-700">
    Units You Can Donate
  </label>

  <input
    type="number"
    min="1"
    max="2"
    value={donateModal.units || 1}
    onChange={(e) =>
      setDonateModal((prev) => ({
        ...prev,
        units: Number(e.target.value),
      }))
    }
    className="w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-green-500"
    placeholder="Enter units"
  />

  <p className="text-xs text-gray-500">
    Usually 1 unit is allowed per donation.
  </p>
</div>


    {/* Map Button */}
    <button
      onClick={() => openMap(donateModal.request.hospitalAddress)}
      className="w-full py-2 border rounded-lg hover:bg-gray-100"
    >
      Open in Google Maps
    </button>

    {/* Note */}
    <div>
      <label className="text-sm text-gray-600">
        Message (Optional)
      </label>
      <textarea
        placeholder="Any note for hospital..."
        value={donateModal.note}
        onChange={(e) =>
          setDonateModal((prev) => ({
            ...prev,
            note: e.target.value,
          }))
        }
        className="w-full border p-2 rounded mt-1"
      />
    </div>

  </div>

)}

     

  

</Modal>
      </div>
    </div>
  );
}