import React, { useEffect, useState } from "react";
import donorService from "../../../services/donorService";
import { FaHospital, FaTint, FaClock } from "react-icons/fa";

/* ---------------- Helper ---------------- */
const formatDateTime = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
};

export default function MyResponses() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadResponses = async () => {
    try {
      setLoading(true);
      const res = await donorService.getMyResponses();
      setResponses(res.responses || []);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResponses();
  }, []);

  /* ---------------- STATUS UI ---------------- */
  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "accepted":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return <p className="p-4 text-gray-500">Loading responses...</p>;
  }

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-2xl font-semibold text-gray-800">
        My Responses
      </h2>

      {responses.length === 0 && (
        <div className="text-center py-10 text-gray-500">
          No responses yet
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {responses.map((res) => {
          const req = res.request;

          return (
            <div
              key={res._id}
              className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition border border-gray-100"
            >
              {/* HEADER */}
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <FaHospital className="text-red-600" />
                    {req?.requestedBy?.fullName || "Hospital"}
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Request ID: {req?._id}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                    res.status
                  )}`}
                >
                  {res.status}
                </span>
              </div>

              {/* BODY */}
              <div className="mt-4 space-y-2 text-sm text-gray-700">
                <p className="flex items-center gap-2">
                  <FaTint className="text-red-500" />
                  <span className="font-medium">Blood Group:</span>{" "}
                  {req?.bloodGroups?.join(", ")}
                </p>

                <p className="flex items-center gap-2">
                  <FaClock className="text-red-500" />
                  <span className="font-medium">Deadline:</span>{" "}
                  {formatDateTime(req?.neededBefore)}
                </p>

                <p className="text-gray-600">
                  <span className="font-medium">Hospital Address:</span>{" "}
                  {req?.hospitalAddress || "—"}
                </p>

                <p className="text-gray-600">
                  <span className="font-medium">Units Donated:</span>{" "}
                  {res.units || 1}
                </p>

                <p className="text-gray-600">
                  <span className="font-medium">Requested On:</span>{" "}
                  {formatDateTime(req?.createdAt)}
                </p>
              </div>

              {/* NOTE */}
              {res.note && (
                <div className="mt-3 p-2 bg-gray-50 rounded text-sm text-gray-600">
                  <span className="font-medium">Note:</span> {res.note}
                </div>
              )}

              {/* FOOTER */}
              <div className="mt-4 flex justify-between text-xs text-gray-500">
                <span>Response ID: {res._id.slice(-6)}</span>
                <span>Updated: {formatDateTime(res.updatedAt)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}