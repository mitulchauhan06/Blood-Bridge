


import React, { useState, useEffect } from "react";
import { FaMapMarkerAlt, FaCalendarAlt, FaClock, FaSearch } from "react-icons/fa";
import donorService from "../../../services/donorService";
import {useNavigate} from "react-router-dom";

export default function Camps() {
  const [camps, setCamps] = useState([]);
  const [search, setSearch] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [filterType, setFilterType] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();


  const [recommended, setRecommended] = useState([]);
const [all, setAll] = useState([]);


  const itemsPerPage = 6;

  // Load camps
//   useEffect(() => {
//   async function loadData() {
//     const res = await donorService.getCamps();

    
//     setCamps([
//       // ...(res?.recommendedCamps || []),
//       ...(res?.allCamps || [])
//     ]);
//   }
//   loadData();
// }, []);

  



   useEffect(() => {
  async function loadData() {
    const res = await donorService.getCamps();

     console.log("Recommended:", res?.recommendedCamps?.length);
console.log("All:", res?.allCamps?.length);

    setRecommended(res?.recommendedCamps || []);
    setAll(res?.allCamps || []);

    setCamps(res?.recommendedCamps || []);

  }
  loadData();
}, []);
 



  // ---- FILTERED CAMPS ----
  const filteredCamps = camps
    .filter((camp) =>
      camp.campName?.toLowerCase().includes(search.toLowerCase())
    )
    .filter((camp) => (filterCity ? camp.city === filterCity : true))
    .filter((camp) => (filterType ? camp.campType === filterType : true));

  // ---- PAGINATION ----
  const totalPages = Math.ceil(filteredCamps.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const visibleCamps = filteredCamps.slice(startIndex, startIndex + itemsPerPage);

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <h2 className="text-2xl font-semibold text-gray-800">Blood Donation Camps</h2>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search camps..."
            className="w-full pl-10 pr-3 py-2 border rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-red-500"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">

        {/* City Filter */}
        <select
          className="border rounded-lg px-3 py-2 shadow-sm"
          value={filterCity}
          onChange={(e) => setFilterCity(e.target.value)}
        >
          <option value="">All Cities</option>
         {[...new Set(camps.map((c) => c.city))].map((city, index) => (
  <option key={index} value={city}>{city}</option>
))}

        </select>

        {/* Type Filter */}
        <select
          className="border rounded-lg px-3 py-2 shadow-sm"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="">All Types</option>
        {[...new Set(camps.map((c) => c.campType))].map((type, index) => (
  <option key={index} value={type}>{type}</option>
))}

        </select>

      </div>

      {/* Camps Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleCamps.map((camp) => (
          <div
            key={camp._id}
            className="bg-white p-5 rounded-xl border shadow-sm hover:shadow-md transition-all"
          >
            <h3 className="text-lg font-semibold text-gray-800">{camp.campName}</h3>

            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <p className="flex items-center gap-2">
                <FaCalendarAlt className="text-red-600" />
                {camp.isMultiDay
                  ? `${camp.startDate} → ${camp.endDate}`
                  : camp.startDate}
              </p>

              <p className="flex items-center gap-2">
                <FaClock className="text-red-600" />
                {camp.startTime} - {camp.endTime}
              </p>

              <p className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-red-600" />
                {camp.fullAddress || `${camp.city}, ${camp.state}, ${camp.pincode}`}
              </p>
            </div>

            <span className="inline-block mt-4 px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700">
              Upcoming
            </span>

            <button 
            
            className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium"
            onClick={() => navigate(`/dashboard/donor/camps/${camp._id}`)}>

              View Details
            </button>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-6 gap-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => goToPage(page)}
            className={`px-4 py-2 border rounded-lg ${
              currentPage === page
                ? "bg-red-600 text-white"
                : "bg-white text-gray-700"
            }`}
          >
            {page}
          </button>
        ))}
      </div>
    </div>
  );
}
