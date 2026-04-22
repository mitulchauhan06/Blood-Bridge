import React from "react";
import { FaArrowUp } from "react-icons/fa";

export default function StatCard({ title, value, icon, color }) {
  return (
    <div className="bg-white p-5 shadow-md rounded-xl flex items-center gap-4 hover:shadow-lg transition">

      {/* ICON BOX */}
      <div className={`p-4 rounded-full text-white text-xl ${color}`}>
        {icon}
      </div>

      {/* TEXT DETAILS */}
      <div className="flex flex-col">
        <span className="text-gray-600 text-sm">{title}</span>
        <span className="text-2xl font-bold">{value}</span>

        {/* Example: Growth arrow - optional */}
        <span className="text-green-600 flex items-center text-sm">
          <FaArrowUp className="mr-1" /> 12% this month
        </span>
      </div>

    </div>
  );
}
