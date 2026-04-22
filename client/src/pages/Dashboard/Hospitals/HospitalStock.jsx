import React, { useEffect, useState } from "react";
import { Plus, Minus, AlertTriangle, Droplet } from "lucide-react";
import hospitalService from "../../../services/HospitalService";
import StockModal from "./StockModal";
const HospitalStock = () => {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open , setOpen] = useState(false);
  const[selectedGroup , setSelectedGroup] = useState("null");
  const [actionType , setActionType] = useState("null");

  // Fetch Blood Stock
  const fetchStock = async () => {
    try {
      setLoading(true);
      const data = await hospitalService.getBloodStock();
      setStock(data.stock); // already converted to array in service
    } catch (err) {
      console.log("Failed to load stock", err);
    } finally {
      setLoading(false);
    }
  };

  

  // Increase units
  const increaseUnit = async (bloodGroup) => {
    try {
      const data = await hospitalService.increaseStock(bloodGroup, 1);
      setStock(data.stock);
    } catch (err) {
      console.log("Failed to increase stock", err);
    }
  };

  // Decrease units (Use Blood)
  const decreaseUnit = async (bloodGroup) => {
    try {
      const data = await hospitalService.decreaseStock(bloodGroup, 1);
      setStock(data.stock);
    } catch (err) {
      console.log("Failed to decrease stock", err);
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

  if (loading) return <p className="p-10 text-center">Loading...</p>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-700 mb-6">Blood Stock</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {stock.map((item) => {
          const isExpiring =
            item.expiryDate &&
            new Date(item.expiryDate) - new Date() < 3 * 24 * 60 * 60 * 1000;

          return (
            <div
              key={item.bloodGroup} // use bloodGroup as unique key
              className="bg-white shadow p-5 rounded-2xl border relative"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-red-600">
                  {item.bloodGroup}
                </h2>
                <Droplet className="text-red-600" />
              </div>

              <p className="mt-3 text-gray-600">
                Units Available:{" "}
                <span className="font-bold text-gray-800">{item.units}</span>
              </p>

              {item.component && (
                <p className="text-sm text-gray-500">
                  Component: {item.component}
                </p>
              )}

              {item.expiryDate && (
                <p className="text-sm text-gray-500">
                  Expiry:{" "}
                  <span
                    className={
                      isExpiring ? "text-red-600 font-semibold" : "text-gray-700"
                    }
                  >
                    {new Date(item.expiryDate).toLocaleDateString()}
                  </span>
                </p>
              )}

              {isExpiring && (
                <div className="text-red-600 flex items-center gap-2 mt-2">
                  <AlertTriangle size={18} />
                  <p className="text-sm font-medium">Expiring Soon</p>
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div className="flex items-center gap-3 mt-5">
                <button
                  onClick={() => increaseUnit(item.bloodGroup)}
                  className="bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700 flex items-center gap-1"
                >
                  <Plus size={18} />
                  Add
                </button>

                <button
                  onClick={() => decreaseUnit(item.bloodGroup)}
                  disabled={item.units === 0}
                  className={`px-4 py-2 rounded-xl flex items-center gap-1 text-white ${
                    item.units === 0
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  <Minus size={18} />
                  Use
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HospitalStock;
