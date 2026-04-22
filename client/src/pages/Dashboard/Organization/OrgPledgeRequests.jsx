




// OrgPledgeRequests.jsx
import React, { useEffect, useState } from "react";
import organizationService from "../../../services/orgService";
import {
  FaSearch,
  FaHospitalUser,
  FaPhoneAlt,
  FaEnvelope,
  FaTint,
  FaCalendarAlt,
} from "react-icons/fa";
import { IoClose } from "react-icons/io5";



const formatDateTime = (iso) => (iso ? new Date(iso).toLocaleString() : "—");

const sumUnits = (unitsObj = {}) =>
  Object.values(unitsObj || {}).reduce((acc, cur) => acc + Number(cur || 0), 0);


const Pill = ({ children, className = "" }) => (
  <span
    className={`inline-flex items-center gap-2 text-xs font-semibold px-2 py-1 rounded-md ${className}`}
  >
    {children}
  </span>
);

// ----------------- Modal -----------------
const Modal = ({ open, onClose, title, children, footer }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden transform transition-all">
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50 sticky top-0 z-10">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded hover:bg-gray-100 text-gray-600"
          >
            <IoClose size={22} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">{children}</div>

        {footer && <div className="p-4 border-t bg-gray-50 sticky bottom-0">{footer}</div>}
      </div>
    </div>
  );
};

// ----------------- InfoBox -----------------
const InfoBox = ({ label, value, icon = null }) => (
  <div className="p-4 bg-white border rounded-xl shadow-sm">
    <p className="text-xs text-gray-500 uppercase flex items-center gap-2">
      {icon} {label}
    </p>
    <p className="font-medium text-gray-800 mt-1">{value || "—"}</p>
  </div>
);


const OrgPledgeRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewRequest, setViewRequest] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all"); // all | pledged | approved

  useEffect(() => {
    loadPledgedRequests();

    // optional socket listener
    if (global.io) {
      global.io.on("org_pledge_updated", loadPledgedRequests);
    }
    return () => {
      if (global.io) global.io.off("org_pledge_updated", loadPledgedRequests);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadPledgedRequests = async () => {
    setLoading(true);
    try {
      const res = await organizationService.listPledgedRequests();
      const data = res?.success ? res.requests : [];
      setRequests(data);
    } catch (err) {
      console.error("Failed to load pledged requests:", err);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  // search + filter (case-insensitive)
  const filteredRequests = requests
    .filter((req) => {
      if (!search.trim()) return true;
      const term = search.toLowerCase();
      return (
        (req.hospitalName || "").toLowerCase().includes(term) ||
        (req.contactName || "").toLowerCase().includes(term) ||
        (req.hospitalAddress || "").toLowerCase().includes(term) ||
        Object.keys(req.unitsRequired || {})
          .join(" ")
          .toLowerCase()
          .includes(term)
      );
    })
    .filter((req) => {
      if (filterStatus === "all") return true;
      // find any response of this org matching filterStatus
      const pledge = (req.responses || []).find((r) =>
        ["pledged", "approved"].includes(r.status)
      );
      if (!pledge) return false;
      if (filterStatus === "pledged") return pledge.status === "pledged";
      if (filterStatus === "approved") return pledge.status === "approved";
      return true;
    });

  if (loading) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500 text-lg">Loading pledged requests...</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Pledged Requests</h1>
          <p className="text-sm text-gray-500 mt-1">
            Requests you've pledged to — group-wise breakdown included.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white rounded-lg px-3 py-2 shadow">
            <FaSearch className="text-gray-400 mr-2" />
            <input
              placeholder="Search hospital, contact, blood group..."
              className="outline-none w-64 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="bg-white rounded-lg shadow px-3 py-2 flex items-center gap-2">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-3 py-1 rounded-md text-sm font-medium ${
                filterStatus === "all" ? "bg-indigo-600 text-white" : "text-gray-600"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterStatus("pledged")}
              className={`px-3 py-1 rounded-md text-sm font-medium ${
                filterStatus === "pledged" ? "bg-amber-500 text-white" : "text-gray-600"
              }`}
            >
              Pledged
            </button>
            <button
              onClick={() => setFilterStatus("approved")}
              className={`px-3 py-1 rounded-md text-sm font-medium ${
                filterStatus === "approved" ? "bg-green-600 text-white" : "text-gray-600"
              }`}
            >
              Approved
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredRequests.length === 0 ? (
          <div className="p-6 bg-white rounded-lg shadow text-gray-500">No pledged requests found.</div>
        ) : (
          filteredRequests.map((req) => {
            // find the org's pledge (first pledged/approved response)
            const pledge =
              (req.responses || []).find((r) => ["pledged", "approved"].includes(r.status)) || {};
            // support multiple field names gracefully
            const pledgedUnits = pledge.pledgedUnits || pledge.pledgeUnits || pledge.pledgeUnits || {};
            const totalPledged = pledge.units || sumUnits(pledgedUnits);
            const requested = req.unitsRequired || {}; // object of requested per group

            return (
              <article
                key={req._id}
                onClick={() => setViewRequest(req)}
                className="bg-white rounded-2xl shadow-lg p-5 border border-gray-200 hover:shadow-xl transition cursor-pointer flex flex-col justify-between"
              >
                <header className="space-y-1">
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                    <FaHospitalUser className="text-indigo-600" />
                   {req.requestedBy?.hospitalName || req.requestedBy?.fullName || "Hospital"}

                  </h3>
                 <p className="text-gray-500 text-sm">{req.requestedBy?.address || req.hospitalAddress}</p>

                </header>

                {/* Status row */}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-3">
                    <Pill
                      className={`${
                        pledge.status === "approved"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {pledge.status ? pledge.status.toUpperCase() : "PLEDGED"}
                    </Pill>

                    <div className="text-sm text-gray-700 font-semibold">{totalPledged} units</div>
                  </div>

                  <div className="text-xs text-gray-400">Requested</div>
                </div>

                {/* Requested groups */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {Object.entries(requested).map(([grp, amt]) => (
                    <div
                      key={grp}
                      className="flex items-center gap-2 px-3 py-1 bg-red-50 rounded-lg text-sm font-medium text-red-700"
                    >
                      <FaTint className="text-red-400" />
                      <div className="flex flex-col">
                        <span className="text-xs">{grp}</span>
                        <span className="text-sm font-semibold">{amt} req</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pledged mini breakdown */}
                <div className="mt-4">
                  <div className="text-xs text-gray-500 mb-2">Your pledge</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(pledgedUnits).length ? (
                      Object.entries(pledgedUnits).map(([g, u]) => (
                        <div
                          key={g}
                          className="px-3 py-1 bg-gray-100 rounded-md text-sm font-medium flex items-center gap-2"
                        >
                          <FaTint className="text-red-400" />
                          <span>{g}</span>
                          <span className="text-xs text-gray-600">· {u}u</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-sm text-gray-500">No group-wise breakdown available</div>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <div className="text-xs text-gray-400">{formatDateTime(pledge.respondedAt)}</div>
                  <div className="text-xs text-gray-400 flex items-center gap-1">
  <FaCalendarAlt />
  Valid till: {formatDateTime(pledge.pledgeTill)}
</div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewRequest(req);
                    }}
                    className="py-2 px-3 rounded-lg text-sm font-medium bg-gray-100 hover:bg-gray-200 transition border"
                  >
                    View Details
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Modal: View Request */}
      <Modal
        open={!!viewRequest}
        onClose={() => setViewRequest(null)}
        title={
          viewRequest
            ? `${viewRequest.hospitalName || viewRequest.contactName} — ${
                (viewRequest.responses || []).find((r) => ["pledged", "approved"].includes(r.status))
                  ?.status?.toUpperCase() || "PLEDGED"
              }`
            : "Details"
        }
      >
        {viewRequest && (() => {
          const pledge =
            (viewRequest.responses || []).find((r) => ["pledged", "approved"].includes(r.status)) || {};
          const pledgedUnits = pledge.pledgedUnits || pledge.pledgeUnits || pledge.pledgeUnits || {};
          const totalPledged = pledge.units || sumUnits(pledgedUnits);
          const requested = viewRequest.unitsRequired || {};

          return (
            <div className="space-y-8">
              {/* Status Panel */}
              <div
                className={`flex items-center justify-between p-4 rounded-xl border`}
                style={{
                  backgroundColor: pledge.status === "approved" ? "#EFF6FF" : "#ECFDF5",
                }}
              >
                <div>
                  <p className="text-sm text-gray-600">You {pledge.status || "pledged"}</p>
                  <p
                    className="text-3xl font-bold"
                    style={{ color: pledge.status === "approved" ? "#1E40AF" : "#047857" }}
                  >
                    {totalPledged} units
                  </p>
                </div>

                <Pill
                  className={`${
                    pledge.status === "approved" ? "bg-blue-200 text-blue-900" : "bg-emerald-200 text-emerald-900"
                  }`}
                >
                  {pledge.status ? pledge.status.toUpperCase() : "PLEDGED"}
                </Pill>
              </div>

              {/* Hospital Info */}
              <section>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Hospital Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <InfoBox
  label="Hospital Name"
  value={viewRequest.requestedBy?.hospitalName || viewRequest.requestedBy?.fullName}
  icon={<FaHospitalUser />}
/>

                  <InfoBox
  label="Address"
  value={viewRequest.requestedBy?.address || viewRequest.hospitalAddress}
/>

                </div>
              </section>

              {/* Contact Info */}
              <section>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Contact</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <InfoBox label="Person" value={viewRequest.contactName} icon={<FaHospitalUser />} />
                  <InfoBox label="Phone" value={viewRequest.contactPhone} icon={<FaPhoneAlt />} />
                  <InfoBox label="Email" value={viewRequest.contactEmail} icon={<FaEnvelope />} />
                </div>
              </section>

              {/* Requested vs Pledged Breakdown */}
              <section>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Blood Breakdown</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-xl border">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-500">Requested</p>
                      <Pill className="bg-red-50 text-red-700">Total {Object.values(requested).reduce((s, v) => s + Number(v || 0), 0)}u</Pill>
                    </div>

                    <div className="flex flex-col gap-2">
                      {Object.entries(requested).map(([g, u]) => (
                        <div key={g} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FaTint className="text-red-400" />
                            <div>
                              <div className="text-sm font-medium">{g}</div>
                              <div className="text-xs text-gray-500">Requested</div>
                            </div>
                          </div>
                          <div className="font-semibold">{u}u</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-xl border">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-500">Your Pledge</p>
                      <Pill className="bg-green-50 text-green-700">Total {totalPledged}u</Pill>
                    </div>

                    <div className="flex flex-col gap-2">
                      {Object.keys(pledgedUnits).length ? (
                        Object.entries(pledgedUnits).map(([g, u]) => (
                          <div key={g} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <FaTint className="text-red-400" />
                              <div>
                                <div className="text-sm font-medium">{g}</div>
                                <div className="text-xs text-gray-500">Pledged</div>
                              </div>
                            </div>
                            <div className="font-semibold">{u}u</div>
                          </div>
                        ))
                      ) : (
                        <div className="text-sm text-gray-500">No group-wise pledge data available</div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Pledge metadata */}
              <section>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Pledge Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <InfoBox label="Notes" value={pledge.note || "—"} />
                  <InfoBox label="Responded At" value={formatDateTime(pledge.respondedAt)} icon={<FaCalendarAlt />} />
                     <InfoBox label="Valid Till" value={formatDateTime(pledge.pledgeTill)} icon={<FaCalendarAlt />} />
                  <InfoBox label="Status" value={pledge.status?.toUpperCase() || "—"} />
                

                </div>
              </section>

              
            </div>
          );
        })()}
      </Modal>
    </div>
  );
};

export default OrgPledgeRequests;

