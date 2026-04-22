import { useEffect, useState } from "react";
import { FiUsers, FiClipboard, FiActivity, FiBell, FiPlus } from "react-icons/fi";
import { Line } from "react-chartjs-2";
import "chart.js/auto";
import API from "../../../services/API";

const OrgOverview = () => {
  const [camps, setCamps] = useState([]);
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    loadData();
  }, []);


  const loadData = async () => {
  try {
    const campRes = await API.get("/camps");
 const donorRes = await API.get("/org/donors");

    const reqRes = await API.get("/org/requests");

    setCamps(campRes.data.camps || []);  
    setDonors(donorRes.data || []);      
    setRequests(reqRes.data.requests || []);

    setAlerts([
      "3 requests pending approval",
      "2 blood donation camps starting soon",
      "New donor registered today",
    ]);
  } catch (err) {
    console.log(err);
  }
};


  const fulfilled = requests.filter((r) => r.status === "approved").length;
  const pending = requests.filter((r) => r.status === "pending").length;

  const upcoming = camps.filter(
    (camp) => new Date(camp.date) > new Date()
  );

  const chartData = {
    labels: camps.map((c) => c.name),
    datasets: [
      {
        label: "Donor Registrations per Camp",
        data: camps.map((c) => c.registeredDonors?.length || 0),
      },
    ],
  };

  return (
    <div className="px-4 py-6 space-y-10">

      {/* ---------------- TOP SUMMARY CARDS ---------------- */}
      <section>
        <h1 className="text-3xl font-bold text-gray-800 mb-5">Organization Overview</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <SummaryCard label="Total Camps" value={camps.length} icon={<FiClipboard size={28} />} />
          <SummaryCard label="Donor Registrations" value={donors.length} icon={<FiUsers size={28} />} />
          <SummaryCard label="Pending Requests" value={pending} icon={<FiActivity size={28} />} />
          <SummaryCard label="Fulfilled Requests" value={fulfilled} icon={<FiActivity size={28} />} />
        </div>
      </section>

      {/* ---------------- NOTIFICATIONS SECTION ---------------- */}
      <SectionCard title="Notifications" icon={<FiBell />}>
        {alerts.length === 0 ? (
          <p className="text-gray-500">No notifications</p>
        ) : (
          <ul className="space-y-2">
            {alerts.map((a, i) => (
              <li key={i} className="p-3 bg-red-50 text-red-700 rounded-lg">
                {a}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* ---------------- QUICK ACTIONS ---------------- */}
      <SectionCard title="Quick Actions">
        <div className="flex flex-wrap gap-4">
          <button className="bg-red-600 text-white px-5 py-3 rounded-xl flex items-center gap-2">
            <FiPlus /> Create Camp
          </button>
          <button className="bg-gray-800 text-white px-5 py-3 rounded-xl">View Requests</button>
          <button className="bg-gray-700 text-white px-5 py-3 rounded-xl">Manage Donors</button>
          <button className="bg-gray-600 text-white px-5 py-3 rounded-xl">Generate Report</button>
        </div>
      </SectionCard>

      {/* ---------------- UPCOMING CAMPS ---------------- */}
      <SectionCard title="Upcoming Camps">
        {upcoming.length === 0 ? (
          <p className="text-gray-500">No upcoming camps.</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-600 border-b">
                <th className="py-2">Camp Name</th>
                <th className="py-2">Date</th>
                <th className="py-2">Location</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.map((camp) => (
                <tr key={camp._id} className="border-b">
                  <td className="py-3 font-semibold">{camp.name}</td>
                  <td className="py-3 text-gray-600">
                    {new Date(camp.date).toDateString()}
                  </td>
                  <td className="py-3 text-gray-600">{camp.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SectionCard>

      {/* ---------------- RECENT DONORS ---------------- */}
      <SectionCard title="Recent Donor Registrations">
        {donors.length === 0 ? (
          <p className="text-gray-500">No donors yet.</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-600 border-b">
                <th className="py-2">Name</th>
                <th className="py-2">Blood Group</th>
              </tr>
            </thead>
            <tbody>
              {donors.slice(-6).map((d) => (
                <tr key={d._id} className="border-b">
                  <td className="py-3 font-semibold">{d.name}</td>
                  <td className="py-3 text-gray-600">{d.bloodGroup}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SectionCard>

      {/* ---------------- ANALYTICS CHART ---------------- */}
      <SectionCard title="Analytics Overview">
        <Line data={chartData} height={120} />
      </SectionCard>

    </div>
  );
};

export default OrgOverview;


/* ---------------- REUSABLE COMPONENTS ---------------- */

const SummaryCard = ({ icon, label, value }) => (
  <div className="bg-white p-6 rounded-2xl shadow-lg flex items-center gap-4">
    <div className="p-4 bg-red-600 text-white rounded-xl shadow">{icon}</div>
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

const SectionCard = ({ title, icon, children }) => (
  <div className="bg-white p-6 rounded-2xl shadow-lg w-full">
    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
      {icon} {title}
    </h2>
    {children}
  </div>
);
