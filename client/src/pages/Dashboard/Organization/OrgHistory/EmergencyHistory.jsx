import React from "react";
import {
  FaCalendarAlt,
  FaTrash,
  FaTint,
  FaHospital,
} from "react-icons/fa";
import axios from "../../../../services/API";

const EmergencyHistory = ({ data }) => {
  const handleArchive = async (id) => {
    try {
      await axios.patch(`/org/archive/${id}`);
      window.location.reload();
    } catch (err) {
      console.error("Archive error:", err);
    }
  };

  const StatusBadge = ({ status }) => {
    const map = {
      rejected: "bg-red-100 text-red-700",
      fulfilled: "bg-green-100 text-green-700",
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm ${map[status]}`}>
        {status}
      </span>
    );
  };

  const safeDate = (d) => (d ? new Date(d).toLocaleString() : "—");

  if (!data.length) return <p>No emergency history</p>;

  return (
    <div className="mb-10">
      <h3 className="text-xl font-semibold mb-4">Emergency Requests</h3>

      {data.map((req) => (
        <div key={req.id} className="bg-white p-5 rounded-xl shadow mb-4">
          
          {/* HEADER */}
          <div className="flex justify-between items-start">
            <h4 className="flex items-center gap-2 font-semibold">
              <FaHospital />
              {req.hospital?.fullName || "Hospital"}
            </h4>

            <StatusBadge status={req.status} />
          </div>

          {/* DATES */}
          <p className="text-sm mt-2">
            <FaCalendarAlt className="inline mr-2" />
            Requested: {safeDate(req.requestedAt)}
          </p>

          <p className="text-sm">
            Fulfilled: {safeDate(req.fulfilledAt)}
          </p>

          {/* BLOOD GROUPS */}
          <div className="mt-3">
            <p className="text-sm font-medium">Requested Units:</p>
            <div className="flex flex-wrap gap-2 mt-1">
              {Object.entries(req.requestedUnits || {}).map(([bg, u]) => (
                <span key={bg} className="bg-red-100 px-2 py-1 rounded text-xs">
                  {bg}: {u}
                </span>
              ))}
            </div>
          </div>

          {/* FULFILLED */}
          <div className="mt-3">
            <p className="text-sm font-medium">Fulfilled Units:</p>
            <div className="flex flex-wrap gap-2 mt-1">
              {Object.entries(req.fulfilledUnits || {}).map(([bg, u]) => (
                <span key={bg} className="bg-green-100 px-2 py-1 rounded text-xs">
                  {bg}: {u}
                </span>
              ))}
            </div>
          </div>

          {/* TOTAL SUMMARY */}
          <p className="text-sm mt-2 text-gray-600">
            <FaTint className="inline mr-1" />
            {req.totalFulfilledUnits} / {req.totalRequestedUnits} units fulfilled
          </p>

          {/* ACTION */}
          <button
            onClick={() => handleArchive(req.id)}
            className="mt-3 text-red-600 flex items-center gap-1"
          >
            <FaTrash /> Archive
          </button>
        </div>
      ))}
    </div>
  );
};

export default EmergencyHistory;