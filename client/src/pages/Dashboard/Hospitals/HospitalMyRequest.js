// MyRequestsPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Trash2, CheckCircle2, XCircle, Filter } from "lucide-react";
import hospitalService from "../../../services/HospitalService";
import { Navigate, useNavigate } from "react-router-dom";
/**
 * Glassmorphic, animated My Requests page
 * - Uses hospitalAPI.get("/my-requests")
 * - Delete endpoint used: hospitalAPI.delete(`/my-requests/${id}`)
 *
 * Adjust endpoints if your backend uses different paths.
 */

const COLORS = {
  brand: "#DC2626",
  brandDark: "#B91C1C",
  soft: "#FEE2E2",
  grayLight: "#F3F4F6",
  charcoal: "#374151",
  midGray: "#6B7280",
};

const statusBadge = (status) => {
  switch (status) {
    case "open":
      return { label: "OPEN", bg: "bg-white/10", color: "text-white" };
    case "accepted":
      return { label: "ACCEPTED", bg: "bg-amber-600/20", color: "text-amber-300" };
    case "fulfilled":
      return { label: "FULFILLED", bg: "bg-green-600/20", color: "text-green-300" };
    case "rejected":
      return { label: "REJECTED", bg: "bg-red-600/20", color: "text-red-300" };
    case "cancelled":
      return { label: "CANCELLED", bg: "bg-gray-600/10", color: "text-gray-300" };
    default:
      return { label: status?.toUpperCase() || "—", bg: "bg-gray-600/10", color: "text-gray-300" };
  }
};



export default function HospitalMyRequestsPage() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all"); // all / open / accepted / fulfilled / rejected / cancelled
  const [page, setPage] = useState(1);
  const pageSizeOptions = [6, 9, 12];
  const [pageSize, setPageSize] = useState(6);
  const [deletingId, setDeletingId] = useState(null);

  const navigate = useNavigate();

  // ----- Load data -----
 const loadData = async () => {
  try {
    setLoading(true);
    const res = await hospitalService.getMyRequests(); // call the service function
    if (res?.success) {
      const activeRequests = (res.requests || []).filter((r) =>
    ["open", "accepted", "pledged"].includes(r.status)
  );

  setRequests(activeRequests);
    }
  } catch (err) {
    console.error("Failed to load requests:", err);
    setRequests([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    loadData();
  }, []);

  // ----- Derived filtered + searched list -----
  const processed = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = [...requests];

    if (filter !== "all") {
      list = list.filter((r) => (r.status || "").toLowerCase() === filter);
    }

    if (q) {
      list = list.filter((r) => {
        // search in hospital contact, groups, units, notes, requestedBy (if populated)
        const requestedBy = r.requestedBy?.fullName || r.contactName || "";
        const groups = Array.isArray(r.bloodGroups) ? r.bloodGroups.join(" ") : "";
        const unitsText =
          r.units || // older single-unit field
          Object.entries(r.unitsRequired || {})
            .map(([k, v]) => `${k}:${v}`)
            .join(" ");

        return (
          requestedBy.toLowerCase().includes(q) ||
          (r.contactPhone || "").toLowerCase().includes(q) ||
          groups.toLowerCase().includes(q) ||
          unitsText.toLowerCase().includes(q) ||
          (r.additionalNotes || "").toLowerCase().includes(q)
        );
      });
    }

    return list;
  }, [requests, query, filter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(processed.length / pageSize));
  const pageSafe = Math.min(Math.max(1, page), totalPages);
  const paginated = processed.slice((pageSafe - 1) * pageSize, pageSafe * pageSize);

  // ----- Helpers -----
  const sumPledgedUnits = (req) => {
    if (!Array.isArray(req.responses)) return 0;
    return req.responses.reduce((acc, r) => acc + (Number(r.units) || 0), 0);
  };

  // ----- Delete (archive/trash) -----
  const handleDelete = async (id) => {
    const ok = window.confirm("Move this request to Trash? This will hide it from your My Requests page.");
    if (!ok) return;
    try {
      setDeletingId(id);
      // NOTE: adjust this endpoint if your backend differs
      await hospitalService.cancelRequest(id);
      // Optimistic removal
      setRequests((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to remove request. Check server logs.");
    } finally {
      setDeletingId(null);
    }
  };

  // UI classes for glass card
  const cardBase =
    "rounded-2xl shadow-2xl border border-white/10 backdrop-blur-lg bg-white/6 p-5 transition hover:scale-[1.02]";

    // Sum pledged units per blood group across all org responses
const sumPledgedByGroup = (req) => {
  const result = {};
  if (!Array.isArray(req.responses)) return result;

  req.responses.forEach((r) => {
    if (!r.pledgeUnits) return;
    Object.entries(r.pledgeUnits).forEach(([bg, units]) => {
      result[bg] = (result[bg] || 0) + Number(units || 0);
    });
  });

  return result;
};

// Find nearest pledge expiry (earliest pledgeTill)
const getNearestPledgeTill = (req) => {
  if (!Array.isArray(req.responses)) return null;

  const dates = req.responses
    .map((r) => r.pledgeTill)
    .filter(Boolean)
    .map((d) => new Date(d));

  if (!dates.length) return null;

  return new Date(Math.min(...dates));
};


  return (
    <div className="min-h-screen p-6 bg-gradient-to-br from-[#0F0F0F] via-[#1A1A1A] to-[#000000] text-white">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-6">My Requests</h1>

        {/* Controls */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-4 mb-6">
          <div className="flex-1 flex items-center gap-3 bg-white/5 rounded-full px-3 py-2 border border-white/6">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by hospital, blood group, units, notes..."
              className="bg-transparent outline-none text-sm placeholder:text-gray-300 w-full"
            />
            <button
              onClick={() => {
                setQuery("");
                setPage(1);
              }}
              title="Clear"
              className="text-sm text-gray-300 hover:text-white px-2 py-1 rounded"
            >
              Clear
            </button>
          </div>

          <div className="flex gap-2 items-center">
            <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-full border border-white/6">
              <Filter size={16} className="text-gray-200" />
              <select
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent outline-none text-sm"
              >
                <option value="all">All</option>
                <option value="open">Open</option>
                <option value="accepted">Accepted</option>
                <option value="pledged">Pledged</option>
              </select>
            </div>

            <div className="flex items-center gap-2 bg-white/5 px-2 py-1 rounded-full border border-white/6">
              <label className="text-sm text-gray-300">Per page</label>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-transparent outline-none text-sm"
              >
                {pageSizeOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center mt-24">
            <Loader2 className="animate-spin w-12 h-12 text-white/70" />
          </div>
        ) : paginated.length === 0 ? (
          <div className="text-center text-gray-300 mt-24">
            No requests found for this filter/search.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginated.map((req) => {
                const s = statusBadge((req.status || "").toLowerCase());
                const pledged = sumPledgedUnits(req);
                return (
                  <motion.article
                    key={req._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={cardBase}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <h2 className="text-lg font-semibold" style={{ color: COLORS.brand }}>
                          {Array.isArray(req.bloodGroups) ? req.bloodGroups.join(", ") : req.bloodGroups} needed
                        </h2>
                        <div className="text-sm text-gray-300 mt-1">
  <strong>Units required:</strong>
  <div className="mt-1 flex flex-wrap gap-2">
    {Object.entries(req.unitsRequired || {}).map(([bg, units]) => (
      <span
        key={bg}
        className="px-2 py-0.5 rounded bg-white/10 text-xs"
      >
        {bg}: {units}
      </span>
    ))}
  </div>
</div>

                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${s.bg} ${s.color}`}>
                          {s.label}
                        </span>
                        <small className="text-xs text-gray-400">{new Date(req.createdAt).toLocaleString()}</small>
                      </div>
                    </div>

                    {/* Notes / contact */}
                    <div className="mt-3 text-sm text-gray-300">
                      {req.additionalNotes ? (
                        <p className="mb-2">
                          <strong>Notes:</strong> {req.additionalNotes}
                        </p>
                      ) : null}

                      <p>
                        <strong>Contact:</strong> {req.contactName || req.requestedBy?.fullName || "—"} • {req.contactPhone || req.requestedBy?.phone || "—"}
                      </p>
                    </div>

                    {/* Responses */}
                    <div className="mt-4 border-t border-white/6 pt-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-gray-200">Organization Responses</h4>
                        <small className="text-xs text-gray-400">{req.responses?.length || 0}</small>
                      </div>

                      {(!req.responses || req.responses.length === 0) ? (
                        <div className="text-sm text-gray-400">No responses yet.</div>
                      ) : (
                        <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                          {req.responses.map((r) => (
                            <div key={r._id} className="flex items-center justify-between bg-white/5 rounded-lg p-2 border border-white/6">
                              <div className="text-sm">
                                <div className="font-medium">{r.orgId?.fullName || r.orgId}</div>
                                <div className="text-xs text-gray-300">{r.note || "—"}</div>
                              </div>
                              <div className="text-right">
                               <div>
  {Object.values(r.pledgeUnits || {}).reduce((a,b)=>a+b,0)} units
</div>
                                <div className="text-xs text-gray-300">{(r.status || "").toUpperCase()}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>


                  {/* Pledged summary */}
<div className="mt-3">
  <h4 className="text-sm font-medium text-gray-200 mb-1">
    Pledged (by blood group)
  </h4>

  {Object.keys(sumPledgedByGroup(req)).length === 0 ? (
    <div className="text-xs text-gray-400">No pledges yet.</div>
  ) : (
    <div className="flex flex-wrap gap-2">
      {Object.entries(sumPledgedByGroup(req)).map(([bg, units]) => (
        <span
          key={bg}
          className="px-2 py-1 rounded bg-red-600/20 text-xs text-red-200"
        >
          {bg}: {units}
        </span>
      ))}
    </div>
  )}
</div>



        {/* Pledge validity */}
{getNearestPledgeTill(req) && (
  <div className="mt-2 text-xs text-amber-300">
    ⏳ Nearest pledge valid till:{" "}
    <strong>
      {getNearestPledgeTill(req).toLocaleString()}
    </strong>
  </div>
)}



                    {/* Footer actions */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="text-sm text-gray-300">
                        {req.status === "fulfilled" ? (
                          <div className="flex items-center gap-2">
                            <CheckCircle2 size={16} className="text-green-300" />{" "}
                            <span>
                              Pledged: <strong style={{ color: COLORS.brand }}>{pledged}</strong> units
                            </span>
                          </div>
                        ) : req.status === "rejected" ? (
                          <div className="flex items-center gap-2">
                            <XCircle size={16} className="text-red-300" /> <span>Request Rejected</span>
                          </div>
                        ) : (
                          <div className="text-xs text-gray-400">Status: {(req.status || "—").toUpperCase()}</div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/6 text-sm text-red-200 hover:bg-red-700/10 transition"
                          onClick={() => handleDelete(req._id)}
                          disabled={deletingId === req._id}
                          title="Trash (archive) this request"
                        >
                          {deletingId === req._id ? (
                            <Loader2 className="animate-spin w-4 h-4" />
                          ) : (
                            <>
                              <cancel size={16} /> cancel
                            </>
                          )}
                        </button>
                         {req.requestType === "emergency" && (
  <button
    onClick={() =>
      navigate(`/dashboard/hospital/request/${req._id}/donors`)
    }
    className="px-3 py-2 bg-blue-600 text-white rounded"
  >
    View Donors
  </button>
)}

                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Pagination controls */}
            <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="text-sm text-gray-300">
                Showing {Math.min((pageSafe - 1) * pageSize + 1, processed.length)} -{" "}
                {Math.min(pageSafe * pageSize, processed.length)} of {processed.length}
              </div>

              <div className="flex items-center gap-2">
                <button
                  className="px-3 py-1 rounded bg-white/6 hover:bg-white/10 disabled:opacity-40"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pageSafe === 1}
                >
                  Prev
                </button>

                <div className="px-3 py-1 rounded bg-white/5 text-sm">
                  Page {pageSafe} / {totalPages}
                </div>

                <button
                  className="px-3 py-1 rounded bg-white/6 hover:bg-white/10 disabled:opacity-40"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={pageSafe === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
