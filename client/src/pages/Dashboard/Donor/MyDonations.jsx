import React, { useEffect, useState } from "react";
import { FaTint } from "react-icons/fa";
import donorService from "../../../services/donorService";
import { toast } from "react-toastify";

export default function Donations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState("all");


const { filteredDonations, counts } = React.useMemo(() => {
  const filtered = donations.filter((d) => {
    if (filter === "all") return true;
    if (filter === "camp") return d.type === "camp";
    if (filter === "emergency") return d.type === "emergency";
    

    return true;
  });

  const counts = {
    all: donations.length,
    camp: donations.filter((d) => d.type === "camp").length,
    emergency: donations.filter((d) => d.type === "emergency").length,
    
   
   
  };

  return { filteredDonations: filtered, counts };
}, [donations, filter]);

  useEffect(() => {
    loadDonations();
  }, []);

  const loadDonations = async () => {
    setLoading(true);
    try {
      const data = await donorService.getMyDonations();
      setDonations(data);
    } catch (error) {
      toast.error("Failed to load donations");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-6 text-center">Loading...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-700">My Donations</h2>

      <div className="bg-white p-4 rounded-lg shadow-sm border">


       <div className="flex gap-2 mb-4 flex-wrap">
  <button
    onClick={() => setFilter("all")}
    className={`px-3 py-1 rounded ${
      filter === "all" ? "bg-red-600 text-white" : "bg-gray-200"
    }`}
  >
    All ({counts.all})
  </button>

  <button
    onClick={() => setFilter("camp")}
    className={`px-3 py-1 rounded ${
      filter === "camp" ? "bg-red-600 text-white" : "bg-gray-200"
    }`}
  >
    Camp ({counts.camp})
  </button>

  <button
    onClick={() => setFilter("emergency")}
    className={`px-3 py-1 rounded ${
      filter === "emergency" ? "bg-red-600 text-white" : "bg-gray-200"
    }`}
  >
    Emergency ({counts.emergency})
  </button>

</div>

        

        {donations.length === 0 ? (
          <p className="text-center text-gray-700">No donations recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

           {filteredDonations.map((d) => (
  <div
    key={d.id}
    className="p-4 rounded-lg border shadow-sm bg-gray-50 hover:shadow-md transition"
  >
    {/* Header */}
    <div className="flex items-center justify-between">
      <p className="text-sm font-semibold">
        {new Date(d.donatedAt).toLocaleDateString()}
      </p>

      <span
        className={`px-2 py-1 text-xs rounded-full ${
          d.type === "camp"
            ? "bg-green-100 text-green-700"
            : "bg-blue-100 text-blue-700"
        }`}
      >
        {d.type === "camp" ? "Camp Donation" : "Emergency"}
      </span>
    </div>

    {/* Blood */}
    <div className="flex items-center gap-2 mt-2">
      <FaTint className="text-red-600" />
      <p className="font-medium text-gray-700">
        Blood: {d.bloodGroup}
      </p>
    </div>

    {/* CAMP */}
    {d.type === "camp" && (
      <p className="text-sm text-gray-600 mt-1">
        {d.camp?.campName} - {d.camp?.city}
      </p>
    )}

    {/* EMERGENCY */}
    {d.type === "emergency" && (
      <p className="text-sm text-gray-600 mt-1">
        🏥 {d.hospital?.fullName || "Hospital"} <br />
        {d.request?.requestType} request
      </p>
    )}

    {/* Volume only for camp */}
    {d.type === "camp" && (
      <p className="text-sm text-gray-500 mt-1">
        Volume: {d.volumeMl} ml
      </p>
    )}

    {/* Status */}
    <p className="text-sm mt-1 text-gray-500">
      Status: {d.status}
    </p>
  </div>
))}
      


          </div>
        )}
      </div>
    </div>
  );
}
