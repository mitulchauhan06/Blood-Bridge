import React from "react";
import { FaTint, FaCalendarAlt, FaMapMarkerAlt } from "react-icons/fa";

export default function DonationCard({ date, location, bloodGroup, status }) {
  return (
    <div className="bg-white shadow-md rounded-xl p-5 border border-gray-200 hover:shadow-lg transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <FaTint className="text-red-600 text-xl" />
          <h3 className="text-lg font-semibold text-gray-700">Donation</h3>
        </div>

        <span
          className={`px-3 py-1 text-sm rounded-full ${
            status === "Completed"
              ? "bg-green-100 text-green-700"
              : status === "Upcoming"
              ? "bg-blue-100 text-blue-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {status}
        </span>
      </div>

      <div className="space-y-2 text-gray-600">
        <p className="flex items-center gap-2">
          <FaCalendarAlt className="text-gray-500" /> {date}
        </p>
        <p className="flex items-center gap-2">
          <FaMapMarkerAlt className="text-gray-500" /> {location}
        </p>
        <p className="font-medium">
          Blood Group: <span className="text-red-600">{bloodGroup}</span>
        </p>
      </div>
    </div>
  );
}
