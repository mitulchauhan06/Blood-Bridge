import React, { useState } from "react";

// Import the two separate form components
import OrgRequestForm from "./Request_Form/OrgRequestForm";
import EmergencyRequestForm from "./Request_Form/EmergencyRequestForm";
export default function HospitalRequestPage() {
  // requestType: "org" or "emergency"
  const [requestType, setRequestType] = useState("org"); // Org form shown by default

  return (
    <div className="max-w-4xl mx-auto mt-10 p-4">
      <h1 className="text-2xl font-bold mb-6 text-center">Create Blood Request</h1>

      {/* Buttons to select request type */}
      <div className="flex justify-center gap-4 mb-6">
        <button
          onClick={() => setRequestType("org")}
          className={`px-6 py-2 rounded font-semibold ${
            requestType === "org" ? "bg-red-500 text-white" : "bg-gray-200"
          }`}
        >
          Request to Organization
        </button>
        <button
          onClick={() => setRequestType("emergency")}
          className={`px-6 py-2 rounded font-semibold ${
            requestType === "emergency" ? "bg-red-500 text-white" : "bg-gray-200"
          }`}
        >
          Emergency Request to Donor
        </button>
      </div>

      {/* Conditional Rendering of Forms */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        {requestType === "org" && <OrgRequestForm />}
        {requestType === "emergency" && <EmergencyRequestForm />}
      </div>
    </div>
  );
}
