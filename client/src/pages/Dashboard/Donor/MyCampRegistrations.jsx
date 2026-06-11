import { useEffect, useState } from "react";
import donorService from "../../../services/donorService";

const MyCampRegistrations = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res = await donorService.getMyRegistrations();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "donated":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-red-600">
        My Camp Registrations
      </h1>

      {data.length === 0 ? (
        <p>No registrations found</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {data.map((item) => (
            <div
              key={item._id}
              className="bg-white p-5 rounded-xl shadow border"
            >
              <h2 className="text-lg font-semibold">
                {item.camp?.campName}
              </h2>

              <p className="text-sm text-gray-500">
                {item.camp?.city}, {item.camp?.state}
              </p>

              <p className="text-sm mt-2">
                {new Date(item.camp?.startDate).toLocaleDateString()}
              </p>

              <span
                className={`inline-block mt-3 px-3 py-1 text-sm rounded-full ${getStatusColor(
                  item.status
                )}`}
              >
                {item.status.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCampRegistrations;