



// import React, { useEffect, useState, useCallback } from "react";
// import axios from "../../../../services/API";
// import {
//   FaCalendarAlt,
//   FaNotesMedical,
//   FaTrash,
//   FaTint,
//   FaHospital,
//   FaTruck,
//   FaUserCheck,
// } from "react-icons/fa";

// const OrgHistory = () => {
//   const [history, setHistory] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const orgId = localStorage.getItem("userId");

//   const loadHistory = useCallback(async () => {
//     try {
//       setLoading(true);
//       const res = await axios.get("/org/history");
//       if (res.data.success) {
//         setHistory(res.data.requests || []);
//       }
//     } catch (err) {
//       console.error("Error loading history:", err);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     loadHistory();
//   }, [loadHistory]);


 

//   const handleArchive = async (id) => {
//     try {
//       await axios.patch(`/org/archive/${id}`);
//       setHistory((prev) => prev.filter((h) => h._id !== id));
//     } catch (err) {
//       console.error("Archive error:", err);
//     }
//   };

//   const StatusBadge = ({ status }) => {
//     const map = {
//       rejected: "bg-red-100 text-red-700",
//       fulfilled: "bg-green-100 text-green-700",

//     };
//     return (
//       <span
//         className={`px-3 py-1 rounded-full text-sm font-semibold ${
//           map[status] || "bg-gray-100 text-gray-700"
//         }`}
//       >
//         {status.toUpperCase()}
//       </span>
//     );
//   };

//   const safeDate = (d) =>
//     d ? new Date(d).toLocaleString() : "—";

//   return (
//     <div className="p-6">
//       <h2 className="text-2xl font-bold mb-6">Request History</h2>

//       {loading && <p className="text-gray-500">Loading history...</p>}

//       {!loading && history.length === 0 && (
//         <p className="text-gray-500">No history available.</p>
//       )}

//       {history.map((req) => {
//         const myResponse = req.myResponse;
//         if (!myResponse) return null;

//         return (
//           <div
//             key={req._id}
//             className="bg-white rounded-2xl shadow-md p-6 mb-6 hover:shadow-lg transition"
//           >
//             {/* HEADER */}
//             <div className="flex justify-between items-start">
//               <div>
//                 <h3 className="text-lg font-semibold flex items-center gap-2">
//                   <FaHospital />
//                   {req.requestedBy?.fullName || "Hospital"}
//                 </h3>
//                 <p className="text-sm text-gray-500">
//                   {req.requestedBy?.email} • {req.requestedBy?.phone}
//                 </p>
//               </div>
//               <StatusBadge status={myResponse.status} />
//             </div>

//             {/* REQUEST INFO */}
//             <div className="mt-4 grid md:grid-cols-2 gap-3 text-sm text-gray-700">
//               <p>
//                 <FaCalendarAlt className="inline mr-2" />
//                 Requested On: {safeDate(req.requestDate)}
//               </p>

//               <p>
//                 Needed Before: {safeDate(req.neededBefore)}
//               </p>

//               <p className="md:col-span-2">
//                 <FaNotesMedical className="inline mr-2" />
//                 <strong>Blood Groups:</strong>{" "}
//                 {req.bloodGroups.join(", ")}
//               </p>

//               <div className="md:col-span-2 flex flex-wrap gap-2">
//                 <FaTint className="mt-1" />
//                 {Object.entries(req.unitsRequired || {}).map(([bg, u]) => (
//                   <span
//                     key={bg}
//                     className="px-3 py-1 text-xs rounded-full bg-red-50 border text-red-700"
//                   >
//                     {bg}: {u}
//                   </span>
//                 ))}
//               </div>
//             </div>

//             {/* FULFILLED DETAILS */}
//             {myResponse.status === "fulfilled" && (
//               <div className="mt-5 p-4 rounded-xl bg-green-50 border border-green-200">
//                 <h4 className="font-semibold text-green-800 mb-3">
//                   Fulfillment Details
//                 </h4>

//                 <p className="text-sm mb-2">
//                   <strong>Total Units Supplied:</strong>{" "}
//                   {myResponse.units || 0}
//                 </p>

//                 {myResponse.fulfilledUnits && (
//                   <div className="flex flex-wrap gap-2 mb-3">
//                     {Object.entries(myResponse.fulfilledUnits).map(
//                       ([bg, u]) => (
//                         <span
//                           key={bg}
//                           className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-700 border"
//                         >
//                           {bg}: {u}
//                         </span>
//                       )
//                     )}
//                   </div>
//                 )}

//                 <p className="text-sm">
//                   <FaCalendarAlt className="inline mr-2" />
//                   Fulfilled At: {safeDate(myResponse.fulfilledAt)}
//                 </p>

//                 <p className="text-sm">
//                   <FaTruck className="inline mr-2" />
//                   Method:{" "}
//                   <strong>
//                     {myResponse.fulfillmentMethod || "pickup"}
//                   </strong>
//                 </p>

//                 {myResponse.deliveryDate && (
//                   <p className="text-sm">
//                     Delivery Date: {safeDate(myResponse.deliveryDate)}
//                   </p>
//                 )}

//                 {myResponse.receivedBy && (
//                   <p className="text-sm flex items-center gap-2">
//                     <FaUserCheck />
//                     Received By: {myResponse.receivedBy}
//                   </p>
//                 )}

//                 {myResponse.remarks && (
//                   <p className="text-sm mt-2">
//                     <strong>Remarks:</strong> {myResponse.remarks}
//                   </p>
//                 )}
//               </div>
//             )}

//             {/* REJECTED */}
//             {myResponse.status === "rejected" && (
//               <p className="mt-4 text-red-600 font-medium">
//                 You rejected this request.
//               </p>
//             )}

//             {/* FOOTER */}
//             <div className="flex justify-between items-center mt-5">
//               <p className="text-xs text-gray-500">
//                 Last Updated: {safeDate(myResponse.respondedAt)}
//               </p>

//               <button
//                 onClick={() => handleArchive(req._id)}
//                 className="flex items-center gap-2 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-sm"
//               >
//                 <FaTrash className="text-red-500" />
//                 Archive
//               </button>
//             </div>
//           </div>
//         );
//       })}
//     </div>
//   );
// };

// export default OrgHistory;
















import React, { useEffect, useState, useCallback } from "react";
import axios from "../../../../services/API";
import EmergencyHistory from "./EmergencyHistory";
import CampHistory from "./CampHistory";

const OrgHistory = () => {
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState("all");
  const [emergencyHistory, setEmergencyHistory] = useState([]);
  const [campHistory, setCampHistory] = useState([]);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);

      const res = await axios.get("/org/history");

      if (res.data.success) {
        setEmergencyHistory(res.data.emergency || []);
        setCampHistory(res.data.camps || []);
      }
    } catch (err) {
      console.error("Error loading history:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  if (loading) return <p className="p-6">Loading history...</p>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">History</h2>

      {/* FILTER BUTTONS */}
      <div className="flex gap-3 mb-6">
        <button onClick={() => setFilter("all")} className="btn">All</button>
        <button onClick={() => setFilter("emergency")} className="btn">Emergency</button>
        <button onClick={() => setFilter("camp")} className="btn">Camps</button>
      </div>

      {/* RENDER */}
      {filter === "all" && (
        <>
          <EmergencyHistory data={emergencyHistory} />
          <CampHistory data={campHistory} />
        </>
      )}

      {filter === "emergency" && (
        <EmergencyHistory data={emergencyHistory} />
      )}

      {filter === "camp" && (
        <CampHistory data={campHistory} />
      )}
    </div>
  );
};

export default OrgHistory;

