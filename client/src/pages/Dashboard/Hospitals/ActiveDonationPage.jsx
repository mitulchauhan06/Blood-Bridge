import React, { useEffect, useState } from "react";
import hospitalService from "../../../services/HospitalService";
import { CheckCircle2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ---------------- STATUS BADGE ---------------- */
const statusBadge = (status) => {
  switch (status) {
    case "in_progress":
      return "bg-yellow-600/20 text-yellow-300";
    case "completed":
      return "bg-green-600/20 text-green-300";
    default:
      return "bg-gray-600/20 text-gray-300";
  }
};

const ActiveDonationsPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [fulfilledDetails, setFulfilledDetails] = useState({
    fulfilledUnits: {},
    receivedBy: "",
    fulfillmentMethod: "pickup",
    deliveryDate: "",
    remarks: "",
  });

  /* ---------------- FETCH DATA ---------------- */
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await hospitalService.getActiveDonations();
      setData(res.requests || []);
    } catch (err) {
      console.error(err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- COMPLETE ---------------- */
  const handleComplete = async (responseId) => {
    try {
      await hospitalService.completeDonation(responseId);
      setShowModal(false);
      setSelected(null);
      loadData();
    } catch (err) {
      console.error("Completion failed:", err);
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="min-h-screen p-6 bg-[#0F0F0F] text-white">
      <h2 className="text-3xl font-bold text-center mb-10">
        Active Donations
      </h2>

      {loading ? (
        <p className="text-center text-gray-400">Loading...</p>
      ) : data.length === 0 ? (
        <p className="text-center text-gray-400">
          No active donations found
        </p>
      ) : (
        data.map((res) => (
          <div
            key={res._id}
            className="mb-8 p-6 rounded-2xl bg-white/5 border border-white/10"
          >
            <p className="text-sm text-gray-400 mb-4">
              Request ID: {res.request?._id}
            </p>

            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold">
                  {res.donor?.fullName || "Donor"}
                </p>
                <p className="text-xs text-gray-400">
                  {res.donor?.email}
                </p>
                <p className="text-xs text-gray-500">
                  {res.donor?.phone}
                </p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs ${statusBadge(
                  res.status
                )}`}
              >
                {res.status?.toUpperCase()}
              </span>
            </div>

            <p className="mt-2 text-sm text-red-400">
              Blood Group: {res.bloodGroup}
            </p>

            <div className="mt-2 text-xs text-gray-400">
              <p>Hospital: {res.request?.hospitalAddress}</p>
              <p>Contact: {res.request?.contactName}</p>
              <p>Phone: {res.request?.contactPhone}</p>
            </div>

            {res.status === "in_progress" && (
              <div className="mt-4">
                <button
                  onClick={() => {
                    setSelected(res);
                    setShowModal(true);
                  }}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded flex items-center gap-2"
                >
                  <CheckCircle2 size={16} />
                  Mark as Donated
                </button>
              </div>
            )}
          </div>
        ))
      )}

      {/* ================= MODAL ================= */}
      <AnimatePresence>
        {showModal && selected && (
          <motion.div
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1A1A1A] p-6 rounded-xl w-full max-w-md border border-white/10"
            >
              <div className="flex justify-between mb-4">
                <h3 className="text-lg font-semibold">
                  Complete Donation
                </h3>
                <button onClick={() => setShowModal(false)}>
                  <X />
                </button>
              </div>

              {/* ✅ FIXED HERE */}
              {Object.entries(
                selected.request?.unitsRequired || {}
              ).map(([g, max]) => (
                <div key={g} className="flex gap-3 mb-3">
                  <span className="w-12">{g}</span>
                  <input
                    type="number"
                    className="flex-1 px-3 py-2 bg-black border rounded"
                    value={fulfilledDetails.fulfilledUnits[g] || ""}
                    onChange={(e) =>
                      setFulfilledDetails((prev) => ({
                        ...prev,
                        fulfilledUnits: {
                          ...prev.fulfilledUnits,
                          [g]: Number(e.target.value),
                        },
                      }))
                    }
                  />
                  <span className="text-xs text-gray-400">
                    / {max}
                  </span>
                </div>
              ))}

              <input
                placeholder="Received By"
                className="w-full mb-3 px-3 py-2 bg-black border rounded"
                value={fulfilledDetails.receivedBy}
                onChange={(e) =>
                  setFulfilledDetails({
                    ...fulfilledDetails,
                    receivedBy: e.target.value,
                  })
                }
              />

              <textarea
                placeholder="Remarks"
                className="w-full mb-4 px-3 py-2 bg-black border rounded"
                value={fulfilledDetails.remarks}
                onChange={(e) =>
                  setFulfilledDetails({
                    ...fulfilledDetails,
                    remarks: e.target.value,
                  })
                }
              />

              <button
                onClick={() => handleComplete(selected._id)}
                className="w-full py-2 bg-blue-600 rounded"
              >
                Confirm Donation Complete
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ActiveDonationsPage;