import React from "react";
import {
  FaCalendarAlt,
  FaHospital,
  FaMapMarkerAlt,
  FaUsers,
  FaTint,
} from "react-icons/fa";

const CampHistory = ({ data }) => {
  const safeDate = (d) =>
    d ? new Date(d).toLocaleDateString() : "—";

  if (!data.length) return <p>No camp history</p>;

  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold mb-4">Camp History</h3>

      {data.map((camp) => (
        <div
          key={camp._id}
          className="bg-white rounded-2xl shadow-md p-6 mb-6 hover:shadow-lg transition"
        >
          {/* HEADER */}
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-lg font-semibold flex items-center gap-2">
                <FaHospital />
                {camp.campName}
              </h4>

              <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                <FaMapMarkerAlt />
                {camp.fullAddress || `${camp.city}, ${camp.state}`}
              </p>
            </div>

            {/* STATUS */}
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
              COMPLETED
            </span>
          </div>

          {/* CAMP DETAILS */}
          <div className="mt-4 grid md:grid-cols-2 gap-3 text-sm text-gray-700">
            <p>
              <FaCalendarAlt className="inline mr-2" />
              Start: {safeDate(camp.startDate)}
            </p>

            <p>
              <FaCalendarAlt className="inline mr-2" />
              End: {safeDate(camp.endDate)}
            </p>
          </div>

          {/* STATS */}
          <div className="mt-5 flex flex-wrap gap-4">
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg">
              <FaUsers className="text-blue-600" />
              <span className="text-sm">
                Donors: <strong>{camp.totalDonors || 0}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2 bg-red-50 px-4 py-2 rounded-lg">
              <FaTint className="text-red-600" />
              <span className="text-sm">
                Units Collected: <strong>{camp.totalUnits || 0}</strong>
              </span>
            </div>
          </div>

          {/* FOOTER */}
          <div className="mt-5 text-xs text-gray-500">
            Created At: {safeDate(camp.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CampHistory;