import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import hospitalService from "../../../services/HospitalService";
import { toast } from "react-toastify";


const RequestDonorsPage = () => {
  const { id } = useParams();
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDonors = async () => {
    try {
      const res = await hospitalService.getRequestResponses(id);
      setDonors(res.responses || []);
    } catch (err) {
      console.log("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);


  const handleAction = async (responseId, action) => {
  try {
    await hospitalService.updateResponse(responseId, action);

     setDonors((prev) =>
  prev.map((r) =>
    r._id === responseId ? { ...r, status: action === "accept" ? "accepted" : "rejected" } : r
  )
);

    toast.success(
      action === "accept"
        ? "Donor accepted and moved to Active Donations"
        : "Donor rejected"
    );

    

  } catch (err) {
    alert("Failed to update");
  }
};

  if (loading) return <p>Loading donors...</p>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">
        Responded Donors
      </h2>

      {donors.length === 0 ? (
        <p>No donors yet</p>
      ) : (
        <div className="space-y-4">
          {donors.map((r) => (
            <div
              key={r._id}
              className="p-4 bg-white shadow rounded-lg border"
            >
              <p><strong>Name:</strong> {r.donor?.fullName}</p>
              <p><strong>Blood:</strong> {r.donor?.bloodGroup}</p>
              <p><strong>Phone:</strong> {r.donor?.phone}</p>

              <div className="mt-3 flex gap-2">
                <button 
                disabled={r.status !== "pending"}
                onClick={() => handleAction(r._id, "accept")} className="px-3 py-1 bg-green-600 text-white rounded">
                  Accept
                </button>
                <button 
                disabled={r.status !== "accepted"}
                onClick={() => handleAction(r._id, "reject")} className="px-3 py-1 bg-red-600 text-white rounded">
                  Reject
                  
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RequestDonorsPage;