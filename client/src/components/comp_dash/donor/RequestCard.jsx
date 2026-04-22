import React from "react";
import { FaTint, FaMapMarkerAlt, FaClock } from "react-icons/fa";

export default function RequestCard({ name, bloodGroup, location, time, status }) {
  const statusColors = {
    urgent: "bg-red-100 text-red-700 border-red-300",
    normal: "bg-yellow-100 text-yellow-700 border-yellow-300",
    completed: "bg-green-100 text-green-700 border-green-300",
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold text-gray-800">{name}</h3>
        <span
          className={`px-3 py-1 text-sm rounded-full border ${statusColors[status]}`}
        >
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>

      {/* Blood Group */}
      <div className="flex items-center gap-2 mb-2">
        <FaTint className="text-red-600" />
        <p className="text-gray-700 font-medium">Blood Group: {bloodGroup}</p>
      </div>

      {/* Location */}
      <div className="flex items-center gap-2 mb-2">
        <FaMapMarkerAlt className="text-gray-600" />
        <p className="text-gray-600">{location}</p>
      </div>

      {/* Time */}
      <div className="flex items-center gap-2 mb-4">
        <FaClock className="text-gray-600" />
        <p className="text-gray-600">{time}</p>
      </div>

      {/* CTA Button */}
      <button className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-all duration-200">
        View Request
      </button>
    </div>
  );
}
