

import React, { useEffect, useState } from "react";
import hospitalService from "../../../services/HospitalService";
import { motion } from "framer-motion";

const HospitalHistory = () => {


  const [activeTab, setActiveTab] = useState("org");

const [orgHistory, setOrgHistory] = useState([]);
const [donorHistory, setDonorHistory] = useState([]);

  useEffect(() => {
    fetchAllHistory();
  }, []);


  

 const fetchAllHistory = async () => {
  try {
    const [orgRes, donorRes] = await Promise.all([
             hospitalService.getHospitalOrgHistory(),   
  hospitalService.getHospitalDonorHistory(),
    ]);

    setOrgHistory(orgRes.requests || []);
    setDonorHistory(donorRes.responses || []);

  } catch (err) {
    console.error("Error fetching history:", err);
  }
};
  const safeDate = (d) => (d ? new Date(d).toLocaleString() : "—");

  const statusBadge = (status) => {
    const map = {
      fulfilled: "bg-blue-200 text-blue-800",
      rejected: "bg-red-200 text-red-800",
      cancelled: "bg-gray-200 text-gray-800",
    };
    return (
      <span className={`px-3 py-1 rounded-lg text-sm font-medium ${map[status]}`}>
        {status.toUpperCase()}
      </span>
    );
  };

  const calculateTotalUnits = (units = {}) =>
    Object.values(units).reduce((a, b) => a + Number(b || 0), 0);

    

 
return (
  <div className="p-6">
    {/* Tabs */}
    <div className="flex gap-4 mb-6">
      <button
        onClick={() => setActiveTab("org")}
        className={`px-4 py-2 rounded ${
          activeTab === "org" ? "bg-red-600 text-white" : "bg-gray-200"
        }`}
      >
        Organization
      </button>

      <button
        onClick={() => setActiveTab("donor")}
        className={`px-4 py-2 rounded ${
          activeTab === "donor" ? "bg-red-600 text-white" : "bg-gray-200"
        }`}
      >
        Donors
      </button>
    </div>

    <h2 className="text-3xl font-bold text-red-600 mb-6">
      Request History
    </h2>

    {/* ================= ORG ================= */}
     {activeTab === "org" && (
  orgHistory.length === 0 ? (
    <p className="text-center text-gray-500">
      No organization history
    </p>
  ) : (
    orgHistory.map((req) => (
      <motion.div
        key={req.id}
        className="mb-6 p-5 bg-white/40 rounded-xl"
      >
        <p className="font-bold">
          Organization: {req.organization?.fullName}
        </p>

        <p className="text-sm text-gray-600">
          {req.organization?.email}
        </p>

        <p className="mt-2">
          Request Type: {req.requestType}
        </p>

        <p>
          Status: {statusBadge(req.status)}
        </p>

        <p>
          Requested Units: {req.totalRequestedUnits}
        </p>

        <p>
          Fulfilled Units: {req.totalFulfilledUnits}
        </p>

        <p>
          Requested At: {safeDate(req.requestedAt)}
        </p>

        <p>
          Fulfilled At: {safeDate(req.fulfilledAt)}
        </p>

        {req.receivedBy && (
          <p>
            Received By: {req.receivedBy}
          </p>
        )}

        {req.fulfillmentMethod && (
          <p>
            Method: {req.fulfillmentMethod}
          </p>
        )}
      </motion.div>
    ))
  )
)}

    {/* ================= DONOR ================= */}
    {activeTab === "donor" && (
      donorHistory.length === 0 ? (
        <p className="text-center text-gray-500">No donor history</p>
      ) : (
        donorHistory.map((res) => (
          <motion.div key={res._id} className="mb-6 p-5 bg-white/40 rounded-xl">
            <p className="font-bold">
              {res.donor?.fullName}
            </p>

            <p className="text-sm text-gray-600">
              {res.donor?.email}
            </p>

            <p>Blood Group: {res.bloodGroup}</p>

            <span
              className={`px-2 py-1 rounded ${
                res.status === "completed"
                  ? "bg-green-200 text-green-800"
                  : "bg-red-200 text-red-800"
              }`}
            >
              {res.status}
            </span>
            
            <div className="mt-2 text-sm">
  <p>Status: {res.status}</p>
  <p>Blood Group: {res.bloodGroup}</p>

  {res.status === "completed" && (
    <>
      <p>Received By: {res.receivedBy || "—"}</p>
      <p>Date: {safeDate(res.completedAt)}</p>
    </>
  )}

  {res.status === "rejected" && (
    <>
      <p>Rejected At: {safeDate(res.updatedAt)}</p>
      <p>Note: {res.note || "No reason provided"}</p>
    </>
  )}

  {res.status === "accepted" && (
    <p>Accepted At: {safeDate(res.updatedAt)}</p>
  )}
</div>
            
          </motion.div>
        ))
      )
    )}
  </div>
);

};

export default HospitalHistory;