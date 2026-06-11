



import React, { useEffect, useState } from "react";
import hospitalService from "../../../../services/HospitalService";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Clock, X } from "lucide-react";

/* ---------------- STATUS BADGE ---------------- */
const statusBadge = (status) => {
  switch (status) {
    case "approved":
      return "bg-green-600/20 text-green-300";
    case "fulfilled":
      return "bg-blue-600/20 text-blue-300";
    case "pledged":
      return "bg-yellow-600/20 text-yellow-300";
    default:
      return "bg-gray-600/20 text-gray-300";
  }
};

/* ---------------- UTILS ---------------- */
const calculateTotalUnits = (units = {}) =>
  Object.values(units).reduce((a, b) => a + Number(b || 0), 0);

const HospitalPledgedResponses = () => {
  const [pledgedRequests, setPledgedRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);

  const [fulfilledDetails, setFulfilledDetails] = useState({
    fulfilledUnits: {},
    receivedBy: "",
    fulfillmentMethod: "pickup",
    deliveryDate: "",
    remarks: ""
  });

  /* ---------------- FETCH ---------------- */
  useEffect(() => {
    fetchPledgedRequests();
  }, []);

  const fetchPledgedRequests = async () => {
    try {
      setLoading(true);
      const res = await hospitalService.getPledgedRequests();
      setPledgedRequests(res.responses || []);
    } catch (err) {
      console.error(err);
      setPledgedRequests([]);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- ACTION ---------------- */
  const handleAction = async (requestId, responseId, action) => {
    try {
      const payload =
        action === "fulfilled"
          ? { action, fulfilledDetails }
          : { action };

      await hospitalService.updatePledgeStatus(
        requestId,
        responseId,
        payload
      );

      setShowModal(false);
      setSelected(null);
      fetchPledgedRequests();
    } catch (err) {
      console.error("Action failed:", err);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-[#0F0F0F] text-white">
      <h2 className="text-3xl font-bold text-center mb-10">
        Pledged Responses
      </h2>

      {loading ? (
        <p className="text-center text-gray-400">Loading...</p>
      ) : pledgedRequests.length === 0 ? (
        <p className="text-center text-gray-400">No pledged responses</p>
      ) : (
            pledgedRequests.map((res) => {
  const request = res.requestId;
  const org = res.orgId;

  return (
    <div
      key={res._id}
      className="mb-4 p-5 rounded-xl bg-white/5 border border-white/10"
    >
      {/* Org info */}
      <div className="flex justify-between items-center">
        <div>
          <p className="font-semibold">
            {org?.fullName || org?.organizationName || "Organization"}
          </p>
          <p className="text-xs text-gray-400">{org?.email}</p>
        </div>

        <span className={`px-3 py-1 rounded-full text-xs ${statusBadge(res.status)}`}>
          {res.status?.toUpperCase()}
        </span>
      </div>

      {/* Hospital info */}
      <p className="text-sm mt-3">
        <strong>Hospital:</strong> {request?.hospitalAddress || "N/A"}
      </p>

      {/* Required units */}
      <p className="text-sm mt-1">
        <strong>Required Units:</strong>{" "}
        {Object.entries(request?.unitsRequired || {})
          .map(([g, u]) => `${g}: ${u}`)
          .join(", ")}
      </p>

      {/* Total units */}
      <p className="text-sm mt-2">
        <strong>Total Pledged:</strong>{" "}
        {calculateTotalUnits(res.pledgeUnits || {})}
      </p>

      {/* breakdown */}
      <div className="flex flex-wrap gap-2 mt-2">
        {Object.entries(res.pledgeUnits || {}).map(([bg, u]) => (
          <span
            key={bg}
            className="px-3 py-1 text-xs rounded-full bg-red-600/20 text-red-300"
          >
            {bg}: {u}
          </span>
        ))}
      </div>

      {/* time */}
      <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
        <Clock size={14} />
        Pledged Till:{" "}
        {res.pledgeTill
          ? new Date(res.pledgeTill).toLocaleString()
          : new Date(res.createdAt).toLocaleString()}
      </p>

      {/* buttons */}
      <div className="flex gap-3 mt-4">
        {res.status === "pledged" && (
          <>
            <button
              onClick={() =>
                handleAction(res.requestId._id, res._id, "approved")
              }
              className="px-4 py-2 bg-green-600 rounded flex items-center gap-2"
            >
              <CheckCircle2 size={16} /> Approve
            </button>

            <button
              onClick={() =>
                handleAction(res.requestId._id, res._id, "rejected")
              }
              className="px-4 py-2 bg-red-600 rounded flex items-center gap-2"
            >
              <XCircle size={16} /> Reject
            </button>
          </>
        )}

        {res.status === "approved" && (
          <button
            onClick={() => {
              setSelected({ req: request, res }); // ✅ FIXED HERE
              setFulfilledDetails({
                fulfilledUnits: { ...res.pledgeUnits },
                receivedBy: "",
                fulfillmentMethod: "pickup",
                deliveryDate: "",
                remarks: ""
              });
              setShowModal(true);
            }}
            className="px-4 py-2 bg-blue-600 rounded"
          >
            Mark as Fulfilled
          </button>
        )}
      </div>
    </div>
  );
}))}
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
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  Confirm Fulfillment
                </h3>
                <button onClick={() => setShowModal(false)}>
                  <X />
                </button>
              </div>

              {Object.entries(selected.req.unitsRequired || {}).map(
                ([group, max]) => (
                  <div key={group} className="flex items-center gap-3 mb-3">
                    <span className="w-14">{group}</span>
                    <input
                      type="number"
                      min={0}
                      max={max}
                      value={fulfilledDetails.fulfilledUnits[group] || ""}
                      onChange={(e) =>
                        setFulfilledDetails((prev) => ({
                          ...prev,
                          fulfilledUnits: {
                            ...prev.fulfilledUnits,
                            [group]: Number(e.target.value)
                          }
                        }))
                      }
                      className="flex-1 px-3 py-2 bg-black border border-white/20 rounded"
                    />
                    <span className="text-xs text-gray-400">/ {max}</span>
                  </div>
                )
              )}

              <input
                placeholder="Received By"
                className="w-full mb-3 px-3 py-2 bg-black border border-white/20 rounded"
                value={fulfilledDetails.receivedBy}
                onChange={(e) =>
                  setFulfilledDetails({
                    ...fulfilledDetails,
                    receivedBy: e.target.value
                  })
                }
              />

              <select
                className="w-full mb-3 px-3 py-2 bg-black border border-white/20 rounded"
                value={fulfilledDetails.fulfillmentMethod}
                onChange={(e) =>
                  setFulfilledDetails({
                    ...fulfilledDetails,
                    fulfillmentMethod: e.target.value
                  })
                }
              >
                <option value="pickup">Pickup</option>
                <option value="delivery">Delivery</option>
              </select>

              <div className="relative mb-3">
                <Clock
                  size={16}
                  className="absolute left-3 top-3 text-gray-400"
                />
                <input
                  type="datetime-local"
                  className="w-full pl-10 px-3 py-2 bg-black border border-white/20 rounded"
                  value={fulfilledDetails.deliveryDate}
                  onChange={(e) =>
                    setFulfilledDetails({
                      ...fulfilledDetails,
                      deliveryDate: e.target.value
                    })
                  }
                />
              </div>

              <textarea
                placeholder="Remarks"
                className="w-full mb-4 px-3 py-2 bg-black border border-white/20 rounded"
                value={fulfilledDetails.remarks}
                onChange={(e) =>
                  setFulfilledDetails({
                    ...fulfilledDetails,
                    remarks: e.target.value
                  })
                }
              />

              <button
                onClick={() =>
                  handleAction(
                    selected.req._id,
                    selected.res._id,
                    "fulfilled"
                  )
                }
                className="w-full px-4 py-2 bg-blue-600 rounded"
              >
                Confirm Fulfillment
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HospitalPledgedResponses;
