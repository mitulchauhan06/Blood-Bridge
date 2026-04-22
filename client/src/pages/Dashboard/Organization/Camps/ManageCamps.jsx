// import { useEffect, useState } from "react";
// import API from "../../../../services/API";
// import { Menu } from "@headlessui/react";

// const ManageCamps = () => {
//   const [camps, setCamps] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("All");
//   const [typeFilter, setTypeFilter] = useState("All");
//   const [selectedCamp, setSelectedCamp] = useState(null);

//   // FETCH CAMPS
//   useEffect(() => {
//     loadCamps();
//   }, []);

//   const loadCamps = async () => {
//     try {
//       const { data } = await API.get("/camps/mine");
//       setCamps(data.camps);
//       setFiltered(data.camps);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   // SEARCH + FILTER
//   useEffect(() => {
//     let list = camps;

//     // Search
//     if (search.trim() !== "") {
//       list = list.filter((c) =>
//         c.campName.toLowerCase().includes(search.toLowerCase())
//       );
//     }

//     // Status Filter
//     if (statusFilter !== "All") {
//       list = list.filter((c) => c.status === statusFilter);
//     }

//     // Type Filter
//     if (typeFilter !== "All") {
//       list = list.filter((c) => c.campType === typeFilter);
//     }

//     setFiltered(list);
//   }, [search, statusFilter, typeFilter, camps]);

//   // DELETE CAMP
//   const deleteCamp = async (id) => {
//     if (!window.confirm("Are you sure you want to delete this camp?")) return;

//     try {
//       await API.delete(`/camps/${id}`);
//       loadCamps();
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   // UPDATE STATUS
//   const updateStatus = async (id, newStatus) => {
//     try {
//       await API.patch(`/camps/${id}/status`, { status: newStatus });
//       loadCamps();
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   // STATUS BADGES UI
//   const statusClass = {
//     Upcoming: "bg-blue-100 text-blue-700",
//     Completed: "bg-green-100 text-green-700",
//     Cancelled: "bg-red-100 text-red-700",
//   };

//   return (
//     <div>
//       <h1 className="text-3xl font-bold text-red-600 mb-6">Manage Camps</h1>

//       {/* SEARCH + FILTERS */}
//       <div className="bg-white p-6 mb-6 rounded-xl shadow flex flex-wrap gap-4 items-center">

//         <input
//           type="text"
//           placeholder="Search by camp name..."
//           className="input w-60"
//           onChange={(e) => setSearch(e.target.value)}
//         />

//         <select
//           className="input"
//           onChange={(e) => setStatusFilter(e.target.value)}
//         >
//           <option>All</option>
//           <option>Upcoming</option>
//           <option>Completed</option>
//           <option>Cancelled</option>
//         </select>

//         <select
//           className="input"
//           onChange={(e) => setTypeFilter(e.target.value)}
//         >
//           <option>All</option>
//           <option>Blood Donation</option>
//           <option>Platelet Donation</option>
//           <option>Multi-day Mega Camp</option>
//           <option>Emergency Camp</option>
//         </select>
//       </div>

//       {/* CAMPS TABLE */}
//       <div className="bg-white rounded-xl shadow overflow-x-auto">
//         <table className="w-full text-left">
//           <thead>
//             <tr className="bg-gray-100 border-b">
//               <th className="p-4">Camp Name</th>
//               <th className="p-4">Type</th>
//               <th className="p-4">Date</th>
//               <th className="p-4">City</th>
//               <th className="p-4">Status</th>
//               <th className="p-4">Actions</th>
//             </tr>
//           </thead>

//           <tbody>
//             {filtered.length === 0 ? (
//               <tr>
//                 <td colSpan="6" className="text-center p-6 text-gray-500">
//                   No camps found.
//                 </td>
//               </tr>
//             ) : (
//               filtered.map((camp) => (
//                 <tr key={camp._id} className="border-b hover:bg-gray-50">
//                   <td className="p-4 font-medium">{camp.campName}</td>
//                   <td className="p-4">{camp.campType}</td>
//                   <td className="p-4">
//                     {camp.startDate} - {camp.endDate || "Same Day"}
//                   </td>
//                   <td className="p-4">{camp.city}</td>
//                   <td className="p-4">
//                     <span
//                       className={
//                         "px-3 py-1 rounded-full text-sm " +
//                         statusClass[camp.status]
//                       }
//                     >
//                       {camp.status}
//                     </span>
//                   </td>

//                   {/* ACTION DROPDOWN */}
//                   <td className="p-4">
//                     <Menu as="div" className="relative inline-block text-left">
//                       <Menu.Button className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">
//                         Manage
//                       </Menu.Button>

//                       <Menu.Items className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-lg p-2 space-y-1 z-50">

//                         <Menu.Item>
//                           {({ active }) => (
//                             <button
//                               onClick={() => setSelectedCamp(camp)}
//                               className={`${
//                                 active && "bg-gray-100"
//                               } w-full text-left px-3 py-2 rounded`}
//                             >
//                               View Details
//                             </button>
//                           )}
//                         </Menu.Item>

//                         <Menu.Item>
//                           {({ active }) => (
//                             <button
//                               onClick={() => updateStatus(camp._id, "Completed")}
//                               className={`${
//                                 active && "bg-gray-100"
//                               } w-full text-left px-3 py-2 rounded`}
//                             >
//                               Mark Completed
//                             </button>
//                           )}
//                         </Menu.Item>

//                         <Menu.Item>
//                           {({ active }) => (
//                             <button
//                               onClick={() => updateStatus(camp._id, "Cancelled")}
//                               className={`${
//                                 active && "bg-gray-100"
//                               } w-full text-left px-3 py-2 rounded`}
//                             >
//                               Cancel Camp
//                             </button>
//                           )}
//                         </Menu.Item>

//                         <Menu.Item>
//                           {({ active }) => (
//                             <button
//                               onClick={() => deleteCamp(camp._id)}
//                               className={`${
//                                 active && "bg-red-100 text-red-600"
//                               } w-full text-left px-3 py-2 rounded`}
//                             >
//                               Delete
//                             </button>
//                           )}
//                         </Menu.Item>
//                       </Menu.Items>
//                     </Menu>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* VIEW DETAILS MODAL */}
//       {selectedCamp && (
//         <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-6">
//           <div className="bg-white w-full max-w-2xl rounded-xl p-6 shadow-xl">
//             <h2 className="text-2xl font-bold mb-4">{selectedCamp.campName}</h2>

//             <div className="space-y-2">
//               <p><strong>Organizer:</strong> {selectedCamp.organizerName}</p>
//               <p><strong>Address:</strong> {selectedCamp.fullAddress}</p>
//               <p><strong>City:</strong> {selectedCamp.city}</p>
//               <p><strong>State:</strong> {selectedCamp.state}</p>
//               <p><strong>Expected Donors:</strong> {selectedCamp.expectedDonors}</p>
//               <p><strong>Blood Groups Needed:</strong> {selectedCamp.bloodGroupsNeeded.join(", ")}</p>
//             </div>

//             <button
//               className="mt-6 bg-red-600 text-white px-5 py-2 rounded-lg"
//               onClick={() => setSelectedCamp(null)}
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ManageCamps;





// src/pages/Dashboard/Organization/Camps/ManageCamps.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Calendar,
  Users,
  Eye,
  Edit2,
  Trash2,
  X,
  Check,
  ChevronDown,
} from "lucide-react";
import organizationService from "../../../../services/orgService";
import API from "../../../../services/API";

const statusOptions = [
  { value: "all", label: "All Status" },
  { value: "Upcoming", label: "Upcoming" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
];

const sortOptions = [
  { value: "date_desc", label: "Date (Newest → Oldest)" },
  { value: "date_asc", label: "Date (Oldest → Newest)" },
  { value: "city_asc", label: "City (A → Z)" },
  { value: "capacity_desc", label: "Capacity (High → Low)" },
];

const ManageCamps = () => {
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // UI state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("date_desc");

  // Modal state
  const [selectedCamp, setSelectedCamp] = useState(null); // camp object
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState({});

  // Load camps
  useEffect(() => {
    loadCamps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadCamps = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await organizationService.getCamps();

      // defensive parsing of response — different shapes possible
      let list = [];
      if (!response) list = [];
      else if (Array.isArray(response)) list = response;
      else if (response.camps) list = response.camps;
      else if (response.data && Array.isArray(response.data.camps)) list = response.data.camps;
      else if (response.data && Array.isArray(response.data)) list = response.data;
      else if (response.data) list = response.data;
      else list = [];

      // ensure array
      if (!Array.isArray(list)) {
        // maybe object with camps property
        if (Array.isArray(list.camps)) list = list.camps;
        else list = [];
      }

      setCamps(list);
    } catch (err) {
      console.error("Error loading camps:", err);
      setError("Failed to load camps.");
    } finally {
      setLoading(false);
    }
  };

  // Derived cities & types for filters
  const cities = useMemo(() => {
    const set = new Set();
    camps.forEach((c) => {
      if (c.city) set.add(c.city);
      // sometimes your camp object used different field names
      if (c.cityName) set.add(c.cityName);
    });
    return ["all", ...Array.from(set).sort()];
  }, [camps]);

  const types = useMemo(() => {
    const set = new Set();
    camps.forEach((c) => {
      if (c.campType) set.add(c.campType);
    });
    return ["all", ...Array.from(set).sort()];
  }, [camps]);

  // Filtering + searching + sorting
  const filteredCamps = useMemo(() => {
    let out = camps.slice();

    // search by campName, city, organizerName, type, status
    if (search && search.trim() !== "") {
      const q = search.trim().toLowerCase();
      out = out.filter((c) => {
        const campName = (c.campName || c.name || "").toString().toLowerCase();
        const city = (c.city || c.location || "").toString().toLowerCase();
        const organizer = (c.organizerName || c.createdByName || "").toString().toLowerCase();
        const type = (c.campType || "").toString().toLowerCase();
        const status = (c.status || "").toString().toLowerCase();
        return (
          campName.includes(q) ||
          city.includes(q) ||
          organizer.includes(q) ||
          type.includes(q) ||
          status.includes(q)
        );
      });
    }

    // status filter
    if (statusFilter && statusFilter !== "all") {
      out = out.filter((c) => (c.status || "").toString().toLowerCase() === statusFilter.toLowerCase());
    }

    // city filter
    if (cityFilter && cityFilter !== "all") {
      out = out.filter((c) => (c.city || "").toString() === cityFilter);
    }

    // type filter
    if (typeFilter && typeFilter !== "all") {
      out = out.filter((c) => (c.campType || "").toString() === typeFilter);
    }

   
    

    // sorting
    switch (sortBy) {
      case "date_asc":
        out.sort((a, b) => {
          const da = a.startDate ? new Date(a.startDate) : new Date(0);
          const db = b.startDate ? new Date(b.startDate) : new Date(0);
          return da - db;
        });
        break;
      case "date_desc":
        out.sort((a, b) => {
          const da = a.startDate ? new Date(a.startDate) : new Date(0);
          const db = b.startDate ? new Date(b.startDate) : new Date(0);
          return db - da;
        });
        break;
      case "city_asc":
        out.sort((a, b) => ("" + (a.city || "")).localeCompare(b.city || ""));
        break;
      case "capacity_desc":
        out.sort((a, b) => (Number(b.expectedDonors) || 0) - (Number(a.expectedDonors) || 0));
        break;
      default:
        break;
    }

    return out;
  }, [camps, search, statusFilter, cityFilter, typeFilter, dateFrom, dateTo, sortBy]);

  // Helpers
  const formatDate = (dStr) => {
    if (!dStr) return "-";
    const d = new Date(dStr);
    if (Number.isNaN(d.getTime())) return dStr;
    return d.toLocaleDateString();
  };

  const formatDateTime = (startDate, startTime, endDate, endTime) => {
    if (!startDate) return "-";
    const sd = startDate ? new Date(startDate) : null;
    let t = formatDate(startDate);
    if (startTime) t += ` • ${startTime}`;
    if (endDate || endTime) {
      const ed = endDate ? new Date(endDate) : null;
      t += ` — ${endDate ? formatDate(endDate) : ""}${endTime ? " • " + endTime : ""}`;
    }
    return t;
  };

  // Modal functions
  const openModal = (camp) => {
    setSelectedCamp(camp);
    setEditValues({ ...camp });
    setIsEditing(false);
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setSelectedCamp(null);
    setIsModalOpen(false);
    setIsEditing(false);
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Are you sure? This will permanently delete the camp.");
    if (!ok) return;
    try {
      await API.delete(`/camps/${id}`); // update endpoint if different
      setCamps((prev) => prev.filter((c) => c._id !== id));
      closeModal();
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete camp.");
    }
  };

  


  const handleSaveEdit = async () => {
    if (!selectedCamp) return;
    try {
      // call update endpoint
      const id = selectedCamp._id;
      const payload = { ...editValues }; // sanitize if required
      const res = await API.put(`/camps/${id}`, payload);
      // update local list (optimistic)
      setCamps((prev) => prev.map((c) => (c._id === id ? (res?.data?.camp || payload) : c)));
      setIsEditing(false);
      alert("Camp updated");
    } catch (err) {
      console.error("Update error", err);
      alert("Update failed");
    }
  };

  // render
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-red-600">Manage Camps</h1>

        <div className="flex gap-3 items-center">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, city, organizer, status..."
              className="pl-10 pr-3 py-2 rounded-lg border shadow-sm w-80 focus:ring-2 focus:ring-red-500 transition"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="px-3 py-2 rounded-lg border shadow-sm focus:ring-2 focus:ring-red-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value === "all" ? "all" : o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <select
            className="px-3 py-2 rounded-lg border shadow-sm focus:ring-2 focus:ring-red-500"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            {sortOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition"
            onClick={() => {
              // reset filters quick action
              setSearch("");
              setStatusFilter("all");
              setCityFilter("all");
              setTypeFilter("all");
             
              setSortBy("date_desc");
            }}
            title="Reset filters"
          >
            <SlidersHorizontal size={18} />
            Reset
          </button>
        </div>
      </div>

      {/* Filters Row (city, type, date range) */}
      <div className="flex gap-3 items-center flex-wrap">
        <div>
          <label className="text-sm text-gray-600 block mb-1">City</label>
          <select
            className="px-3 py-2 rounded-lg border shadow-sm"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "all" ? "All cities" : c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm text-gray-600 block mb-1">Type</label>
          <select
            className="px-3 py-2 rounded-lg border shadow-sm"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            {types.map((t) => (
              <option key={t} value={t}>
                {t === "all" ? "All types" : t}
              </option>
            ))}
          </select>
        </div>


        
      </div>

      {/* Loading */}
      {loading ? (
        <div className="bg-white p-6 rounded-xl shadow text-center border">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/3 mx-auto" />
            <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto" />
            <div className="h-48 bg-gray-200 rounded" />
          </div>
        </div>
      ) : error ? (
        <div className="bg-white p-6 rounded-xl shadow text-center border">
          <p className="text-red-600">Error: {error}</p>
        </div>
      ) : filteredCamps.length === 0 ? (
        <div className="bg-white p-10 rounded-xl shadow text-center border">
          <div className="mx-auto max-w-md">
            <div className="mb-6">
              {/* simple SVG illustration */}
              <svg width="120" height="80" viewBox="0 0 120 80" className="mx-auto mb-4">
                <rect width="120" height="80" rx="8" fill="#f8fafc" />
                <circle cx="30" cy="40" r="10" fill="#fee2e2" />
                <rect x="50" y="30" width="55" height="20" rx="4" fill="#fde68a" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">No camps found</h3>
            <p className="text-gray-500 mb-4">Try adjusting search or filters or create a new camp.</p>
            <button
              className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              onClick={() => (window.location.href = "/dashboard/org/camps/create")}
            >
              Create Camp
            </button>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCamps.map((camp) => (
            <div
              key={camp._id || camp.id}
              className="bg-white p-6 rounded-xl shadow border hover:shadow-lg transition cursor-pointer flex flex-col justify-between"
              onClick={() => openModal(camp)}
            >
              <div>
                <div className="flex items-start justify-between">
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">{camp.campName || camp.name}</h2>
                  <span
                    className={`px-3 py-1 text-sm rounded-full ${
                      (camp.status || "").toLowerCase() === "upcoming"
                        ? "bg-green-100 text-green-700"
                        : (camp.status || "").toLowerCase() === "completed"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {(camp.status || "Upcoming").toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
                  <MapPin size={16} />
                  <div>
                    {(camp.fullAddress || camp.address || "").split(",").slice(0, 2).join(", ")}
                    {camp.city ? ", " + camp.city : ""}
                  </div>
                </div>

               

                <div className="flex items-center gap-2 text-gray-600 text-sm mb-4">
                  <Users size={16} />
                  <div>{camp.expectedDonors || 0} Expected Donors</div>
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-700 flex-wrap">
                  <span className="px-2 py-1 bg-gray-100 rounded">{camp.campType || "Blood Donation"}</span>
                  <span className="px-2 py-1 bg-gray-100 rounded">{camp.organizerName || ""}</span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  className="flex-1 px-3 py-2 rounded-lg bg-white border text-gray-700 hover:bg-gray-50"
                  onClick={(e) => { e.stopPropagation(); openModal(camp); }}
                >
                  <Eye size={16} className="inline-block mr-2" /> View
                </button>
                <button
                  className="px-3 py-2 rounded-lg bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                  onClick={(e) => { e.stopPropagation(); setSelectedCamp(camp); setEditValues({ ...camp }); setIsModalOpen(true); setIsEditing(true); }}
                >
                  <Edit2 size={16} />
                </button>
                <button
                  className="px-3 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200"
                  onClick={(e) => { e.stopPropagation(); handleDelete(camp._id || camp.id); }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && selectedCamp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeModal}></div>

          <div className="relative bg-white rounded-xl shadow-xl max-w-3xl w-full mx-4 p-6 z-10">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-2xl font-semibold">{selectedCamp.campName || selectedCamp.name}</h3>
                <p className="text-sm text-gray-500">{selectedCamp.organizerName}</p>
              </div>

              <div className="flex items-center gap-2">
                {isEditing ? (
                  <button className="px-3 py-2 rounded-lg bg-green-600 text-white" onClick={handleSaveEdit}>
                    <Check size={16} /> Save
                  </button>
                ) : (
                  <button
                    className="px-3 py-2 rounded-lg bg-blue-600 text-white"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit2 size={16} /> Edit
                  </button>
                )}

                <button
                  className="px-3 py-2 rounded-lg bg-red-100 text-red-700"
                  onClick={() => handleDelete(selectedCamp._id || selectedCamp.id)}
                >
                  <Trash2 size={16} /> Delete
                </button>

                <button
                  className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
                  onClick={closeModal}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {/* if editing show form controls, else show read view */}
              {isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-600">Camp Name</label>
                    <input className="input w-full" value={editValues.campName || ""} onChange={(e) => setEditValues(prev => ({ ...prev, campName: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Organizer</label>
                    <input className="input w-full" value={editValues.organizerName || ""} onChange={(e) => setEditValues(prev => ({ ...prev, organizerName: e.target.value }))} />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">Start Date</label>
                    <input type="date" className="input w-full" value={editValues.startDate || ""} onChange={(e) => setEditValues(prev => ({ ...prev, startDate: e.target.value }))} />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">Start Time</label>
                    <input type="time" className="input w-full" value={editValues.startTime || ""} onChange={(e) => setEditValues(prev => ({ ...prev, startTime: e.target.value }))} />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm text-gray-600">Full Address</label>
                    <input className="input w-full" value={editValues.fullAddress || editValues.address || ""} onChange={(e) => setEditValues(prev => ({ ...prev, fullAddress: e.target.value }))} />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">City</label>
                    <input className="input w-full" value={editValues.city || ""} onChange={(e) => setEditValues(prev => ({ ...prev, city: e.target.value }))} />
                  </div>

                  <div>
                    <label className="text-sm text-gray-600">Expected Donors</label>
                    <input className="input w-full" value={editValues.expectedDonors || ""} onChange={(e) => setEditValues(prev => ({ ...prev, expectedDonors: e.target.value }))} />
                  </div>

                   

                  <div className="md:col-span-2">
                    <label className="text-sm text-gray-600">Description</label>
                    <textarea className="input w-full" value={editValues.campDescription || ""} onChange={(e) => setEditValues(prev => ({ ...prev, campDescription: e.target.value }))} />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Type</p>
                    <p className="font-medium">{selectedCamp.campType}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">Organizer</p>
                    <p className="font-medium">{selectedCamp.organizerName}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">Date & Time</p>
                    <p className="font-medium">{formatDateTime(selectedCamp.startDate, selectedCamp.startTime, selectedCamp.endDate, selectedCamp.endTime)}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600">Expected Donors</p>
                    <p className="font-medium">{selectedCamp.expectedDonors || 0}</p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-600">Address</p>
                    <p className="font-medium">{selectedCamp.fullAddress || selectedCamp.address}</p>
                  </div>

                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-600">Description</p>
                    <p className="font-medium whitespace-pre-wrap">{selectedCamp.campDescription}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCamps;




