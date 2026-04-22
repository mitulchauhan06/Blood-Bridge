import React, { useEffect, useState } from "react";
import { FaTint } from "react-icons/fa";
import donorService from "../../../services/donorService";
import { toast } from "react-toastify";

export default function Donations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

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
        {donations.length === 0 ? (
          <p className="text-center text-gray-700">No donations recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {donations.map((d) => (
              <div
                key={d._id}
                className="p-4 rounded-lg border shadow-sm bg-gray-50 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">
                    {new Date(d.donatedAt).toLocaleDateString()}
                  </p>
                  <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
                    Completed
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <FaTint className="text-red-600" />
                  <p className="font-medium text-gray-700">Blood: {d.bloodGroup}</p>
                </div>

                <p className="text-sm text-gray-600 mt-1">
                  {d.camp?.campName || "Unknown Camp"} - {d.camp?.city || "Unknown City"}
                </p>

                <p className="text-sm text-gray-500 mt-1">Volume: {d.volumeMl} ml</p>
                {d.notes && <p className="text-sm text-gray-500 mt-1">Notes: {d.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
