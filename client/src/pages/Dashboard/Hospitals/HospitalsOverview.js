import React from "react";
import {
  Activity,
  Users,
  HeartPulse,
  ClipboardList,
  ArrowRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const HospitalOverview = () => {
  const chartData = [
    { month: "Jan", donations: 40 },
    { month: "Feb", donations: 55 },
    { month: "Mar", donations: 35 },
    { month: "Apr", donations: 70 },
    { month: "May", donations: 60 },
    { month: "Jun", donations: 90 },
  ];

  return (
    <div className="p-6 space-y-6 bg-gray-100 min-h-screen">

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl shadow">
          <div className="flex items-center gap-3">
            <Users className="text-red-600 w-10 h-10" />
            <div>
              <p className="text-gray-500">Total Donors</p>
              <h2 className="text-2xl font-bold text-gray-700">1,245</h2>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow">
          <div className="flex items-center gap-3">
            <HeartPulse className="text-red-600 w-10 h-10" />
            <div>
              <p className="text-gray-500">Total Donations</p>
              <h2 className="text-2xl font-bold text-gray-700">890</h2>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow">
          <div className="flex items-center gap-3">
            <Activity className="text-red-600 w-10 h-10" />
            <div>
              <p className="text-gray-500">Blood Stock</p>
              <h2 className="text-2xl font-bold text-gray-700">320 Units</h2>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow">
          <div className="flex items-center gap-3">
            <ClipboardList className="text-red-600 w-10 h-10" />
            <div>
              <p className="text-gray-500">Pending Requests</p>
              <h2 className="text-2xl font-bold text-gray-700">14</h2>
            </div>
          </div>
        </div>

      </div>

      {/* UPCOMING CAMPS */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">
          Upcoming Blood Donation Camps
        </h2>

        <div className="space-y-4">
          {[1, 2, 3].map((c) => (
            <div key={c} className="border rounded-xl p-4 flex justify-between items-center hover:bg-gray-50">
              <div>
                <h3 className="text-lg font-semibold text-gray-700">
                  Community Camp #{c}
                </h3>
                <p className="text-sm text-gray-500">
                  Date: Jan {10 + c}, 2025 • Location: City Hall Ground
                </p>
              </div>
              <button className="text-red-600 hover:underline flex items-center gap-1">
                View <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ANALYTICS */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Donation Analytics</h2>

        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="donations"
                stroke="#DC2626"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RECENT DONORS */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Recent Donors</h2>

        <div className="space-y-3">
          {["Rahul", "Amit", "Sneha"].map((name, i) => (
            <div key={i} className="p-4 border rounded-xl flex justify-between">
              <div>
                <h3 className="font-semibold text-gray-700">{name}</h3>
                <p className="text-sm text-gray-500">Donated: A+ • 1 Unit</p>
              </div>
              <button className="text-red-600 hover:underline">View Profile</button>
            </div>
          ))}
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button className="bg-red-600 text-white p-4 rounded-2xl font-semibold hover:bg-red-700">
          Add Donation Record
        </button>
        <button className="bg-red-600 text-white p-4 rounded-2xl font-semibold hover:bg-red-700">
          Create New Camp
        </button>
        <button className="bg-red-600 text-white p-4 rounded-2xl font-semibold hover:bg-red-700">
          View Blood Stock
        </button>
      </div>

    </div>
  );
};

export default HospitalOverview;
