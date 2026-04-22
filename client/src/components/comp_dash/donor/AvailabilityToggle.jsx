import React from "react";

export default function AvailabilityToggle({ available, onToggle }) {
  return (
    <div className="flex items-center justify-between bg-white shadow-md rounded-xl p-4 border border-gray-200">
      <div>
        <h3 className="text-lg font-semibold text-gray-700">Donation Availability</h3>
        <p className="text-gray-500 text-sm">
          Toggle to indicate if you're currently available to donate.
        </p>
      </div>

      <button
        onClick={onToggle}
        className={`relative inline-flex h-7 w-14 rounded-full transition-all 
          ${available ? "bg-green-500" : "bg-gray-400"}
        `}
      >
        <span
          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-all
            ${available ? "translate-x-7" : ""}
          `}
        ></span>
      </button>
    </div>
  );
}
