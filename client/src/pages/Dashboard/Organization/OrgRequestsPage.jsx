
import React, { useEffect, useState } from "react";
import organizationService from "../../../services/orgService";
import socket from "../../../socket";
import { FaSearch } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

/* ------------------------- Helpers ------------------------- */
const formatDateTime = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const compactBloodSummary = (unitsRequired) => {
  if (!unitsRequired || Object.keys(unitsRequired).length === 0) return "—";
  const entries = Object.entries(unitsRequired);
  const parts = entries.slice(0, 3).map(([group, units]) => `${group}: ${units}`);
  if (entries.length > 3) parts.push(`+${entries.length - 3} more`);
  return parts.join(" • ");
};

/* ------------------------- Modal Component ------------------------- */
const Modal = ({ open, onClose, title, children, footer }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all scale-100">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 p-2 rounded" aria-label="Close">
            <IoClose size={20} />
          </button>
        </div>
        {/* Body */}
        <div className="p-6">{children}</div>
        {/* Footer */}
        {footer && <div className="p-4 border-t bg-gray-50">{footer}</div>}
      </div>
    </div>
  );
};

/* ------------------------- Main Page ------------------------- */
const OrgRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [viewRequest, setViewRequest] = useState(null);

  const [pledgeState, setPledgeState] = useState({ open: false, req: null, pledgeUnit:{} ,  dateTime: "", note: "", submitting: false, error: null });
  const [rejectState, setRejectState] = useState({ open: false, req: null, reason: "", submitting: false, error: null });

  /* ------------------------- Load Requests ------------------------- */
  useEffect(() => {
    loadRequests();

    socket.on("new_org_request", (request) => {
      setRequests((prev) => [request, ...prev]);
    });

    return () => socket.off("new_org_request");
  }, []);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = await organizationService.getOrgRequests();

       console.log("ORG REQUEST RESPONSE:", res);
      const data = res?.success ? res.requests : Array.isArray(res) ? res : [];
      

         console.log("REQUEST DATA:", data);

      setRequests(data);
      setFiltered(data);
    } catch (err) {
      console.error("Failed to load requests:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ------------------------- Filter + Search ------------------------- */
useEffect(() => {
  let data = requests.filter(
    (r) => r.orgStatus !== "cancelled"
  );

  if (search.trim()) {
    const term = search.toLowerCase();
    data = data.filter((r) => {
      const groups = Object.keys(r.unitsRequired || {}).join(" ").toLowerCase();
      return (
        r.contactName?.toLowerCase().includes(term) ||
        r.hospitalName?.toLowerCase().includes(term) ||
        r.hospitalAddress?.toLowerCase().includes(term) ||
        r.contactPhone?.toLowerCase().includes(term) ||
        groups.includes(term)
      );
    });
  }

  if (priorityFilter !== "All") {
    data = data.filter((r) => (r.priority || "Low") === priorityFilter);
  }

  setFiltered(data);
  setPage(1);
}, [search, priorityFilter, requests]);

  /* ------------------------- Respond to Request ------------------------- */
  const respondToRequest = async (requestId, payload) => {
  try {
    // ✅ optimistic UI (use orgStatus)
    setRequests((prev) =>
      prev.map((r) =>
        r._id === requestId
          ? {
              ...r,
              orgStatus:
                payload.action === "reject" ? "rejected" : "pledged",
            }
          : r
      )
    );

    // ✅ send same payload to backend
    await organizationService.respondToRequest(requestId, payload);

  } catch (err) {
    console.error("Failed to respond:", err);
    loadRequests();
    throw err;
  }
};

  /* ------------------------- Pagination ------------------------- */
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (loading) return <p className="p-6 text-gray-500">Loading requests...</p>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold text-gray-700">Hospital Requests</h1>
        <div className="flex gap-3 items-center w-full md:w-auto">
          <div className="flex items-center bg-white rounded-lg px-3 py-2 shadow-sm w-full md:w-72">
            <FaSearch className="text-gray-400 mr-2" />
            <input
              aria-label="Search requests"
              placeholder="Search hospital, contact, or blood group..."
              className="outline-none w-full text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-white shadow-sm px-3 py-2 rounded-lg text-sm"
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {paginated.length === 0 && <div className="p-6 bg-white rounded-lg shadow text-gray-500">No open requests at the moment.</div>}

        {paginated.map((req) => (
          <article key={req._id} className="bg-white rounded-xl shadow p-4 border border-gray-200 flex flex-col hover:shadow-lg transition">
            <header className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-gray-800 font-semibold text-lg">{req.hospitalName || req.contactName}</h3>
                  <span className="text-xs text-gray-500">• {formatDateTime(req.requiredDateTime || req.neededBefore || req.requestDate || req.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{req.hospitalAddress}</p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                    req.priority === "High" ? "bg-red-600 text-white" : req.priority === "Medium" ? "bg-yellow-400 text-gray-800" : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {req.priority || "Low"}
                </span>
                <div className="mt-2 text-sm text-gray-500">{req.orgStatus?.toUpperCase() || "OPEN"}</div>
              </div>
            </header>

            <div className="mt-4 grow">
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <strong>Contact:</strong> {req.contactName || "—"} • {req.contactPhone || "—"}
              </div>
              <div className="mt-3 text-sm">
                <div className="text-xs text-gray-500 mb-2">Blood Summary</div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(req.unitsRequired || {}).slice(0, 4).map(([g, u]) => (
                    <span key={g} className="px-2 py-1 bg-red-50 text-red-600 rounded text-xs font-medium">
                      {g}: {u}
                    </span>
                  ))}
                  {Object.keys(req.unitsRequired || {}).length > 4 && <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">+ more</span>}
                </div>
              </div>
            </div>

            {/* Actions */}
            <footer className="mt-4 flex gap-2">
              <button onClick={() => setViewRequest(req)} className="flex-1 px-4 py-2 bg-white border rounded-md text-sm text-gray-700 hover:bg-gray-50">
                View Details
              </button>
              <button
                onClick={() => setPledgeState({ ...pledgeState, open: true, req, pledgeUnits: {}, dateTime: "", note: "" })}
                className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700"
              >
                Pledge
              </button>
            </footer>
          </article>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 rounded bg-white shadow disabled:opacity-40">
            Prev
          </button>
          <div className="text-sm text-gray-700">
            Page {page} of {totalPages}
          </div>
          <button disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 rounded bg-white shadow disabled:opacity-40">
            Next
          </button>
        </div>
      )}

      {/* -------------------- VIEW DETAILS MODAL -------------------- */}
      <Modal
        open={!!viewRequest}
        onClose={() => setViewRequest(null)}
        title={viewRequest ? `${viewRequest.hospitalName || viewRequest.contactName} — Request` : "Request"}
      >
        {viewRequest && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-semibold text-gray-700">Hospital</h4>
                <p className="text-sm text-gray-600">{viewRequest.hospitalName}</p>
                <p className="text-sm text-gray-600">{viewRequest.hospitalAddress}</p>

                <h4 className="text-sm font-semibold text-gray-700 mt-4">Contact</h4>
                <p className="text-sm text-gray-600">{viewRequest.contactName}</p>
                <p className="text-sm text-gray-600">{viewRequest.contactPhone}</p>
                <p className="text-sm text-gray-600">{viewRequest.contactEmail}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-700">When Needed</h4>
                <p className="text-sm text-gray-600">{formatDateTime(viewRequest.requiredDateTime || viewRequest.neededBefore || viewRequest.requestDate)}</p>

                <h4 className="text-sm font-semibold text-gray-700 mt-4">Created</h4>
                <p className="text-sm text-gray-600">{formatDateTime(viewRequest.createdAt)}</p>

                <h4 className="text-sm font-semibold text-gray-700 mt-4">Status</h4>
                <p className="text-sm text-gray-600">{viewRequest.orgStatus || "open"}</p>
              </div>
            </div>

                <div className="mt-4">
  <h4 className="text-sm font-semibold text-gray-700 mb-3">
    Blood Requirements
  </h4>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
    {Object.entries(viewRequest.unitsRequired || {}).map(
      ([group, units]) => (
        <div
          key={group}
          className="border rounded-xl p-4 bg-red-50"
        >
          <div className="flex items-center justify-between">
            <h5 className="text-lg font-bold text-red-600">
              {group}
            </h5>

            <span className="bg-white border px-3 py-1 rounded-full text-sm font-medium text-gray-700">
              {units} Units
            </span>
          </div>

          <p className="text-sm text-gray-600 mt-2">
            Emergency blood requirement requested by hospital.
          </p>
        </div>
      )
    )}
  </div>
</div>

  

            {viewRequest.additionalNotes && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-700">Notes</h4>
                <p className="text-sm text-gray-600 mt-1">{viewRequest.additionalNotes}</p>
              </div>
            )}

            {Array.isArray(viewRequest.responses) && viewRequest.responses.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-700">Responses</h4>
                <ul className="mt-2 space-y-2">
                  {viewRequest.responses.map((r, idx) => (
                    <li key={idx} className="text-sm text-gray-700">
                      <span className="font-medium">{r.orgId ? r.orgId : "Org"}</span> — {r.status} {r.units ? `(${r.units} units)` : ""}{" "}
                      <span className="text-gray-500">• {formatDateTime(r.createdAt)}</span>
                      {r.note && <div className="text-xs text-gray-500 mt-1">Note: {r.note}</div>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setPledgeState({ open: true, req: viewRequest, pledgeUnits: {}, dateTime: "", note: "" });
                  setViewRequest(null);
                }}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded"
              >
                Pledge
              </button>
              <button
                onClick={() => {
                  setRejectState({ open: true, req: viewRequest, reason: "" });
                  setViewRequest(null);
                }}
                className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded"
              >
                Reject
              </button>
            </div>
          </>
        )}
      </Modal>

   

{/* -------------------- PLEDGE MODAL -------------------- */}
<Modal
  open={pledgeState.open}
  onClose={() =>
    setPledgeState({
      open: false,
      req: null,
      pledgeUnits: {},
        pledgeTill: "",
      note: "",
      submitting: false,
      error: null,
    })
  }
  title={pledgeState.req ? `Pledge — ${pledgeState.req.hospitalName || pledgeState.req.contactName}` : "Pledge"}
  footer={
    <div className="flex gap-2">
      <button
        onClick={() =>
          setPledgeState({
            open: false,
            req: null,
            pledgeUnits: {},
            pledgeTill: "",
            note: "",
            submitting: false,
            error: null,
          })
        }
        className="px-4 py-2 bg-white border rounded text-sm"
      >
        Cancel
      </button>

      <button
        disabled={pledgeState.submitting}
        onClick={async () => {
          // prepare pledgeUnits from state
          const pledgeUnits = {};
          let total = 0;
          if (pledgeState.req && Array.isArray(pledgeState.req.bloodGroups)) {
            pledgeState.req.bloodGroups.forEach((bg) => {
              const v = Number(pledgeState.pledgeUnits?.[bg] || 0);
              if (v > 0) {
                pledgeUnits[bg] = v;
                total += v;
              }
            });
          }

          if (total === 0) {
            setPledgeState((s) => ({ ...s, error: "Enter units for at least one blood group." }));
            return;
          }

          setPledgeState((s) => ({ ...s, submitting: true, error: null }));

          try {
    
              await organizationService.respondToRequest(pledgeState.req._id, {
  action: "pledge",
  pledgeUnits,
  note: pledgeState.note || "",
  pledgeTill: pledgeState.pledgeTill, 
});


            setPledgeState({
              open: false,
              req: null,
              pledgeUnits: {},
              pledgeTill: "",
              note: "",
              submitting: false,
              error: null,
            });
          } catch (err) {
            console.error("ERROR:", err.response?.data || err);
            alert(err.response?.data?.message || "Server error");
            setPledgeState((s) => ({ ...s, submitting: false, error: "Failed to submit pledge." }));
          }
        }}
        className="px-4 py-2 bg-red-600 text-white rounded text-sm"
      >
        {pledgeState.submitting ? "Submitting..." : "Confirm Pledge"}
      </button>
    </div>
  }
>
  {pledgeState.req && (
    <>
      <div className="text-sm text-gray-700 mb-3">
        Pledging to <strong>{pledgeState.req.hospitalName || pledgeState.req.contactName}</strong>
      </div>

      <div className="mb-3">
        <label className="block text-sm text-gray-600 mb-1">Units to pledge (per blood group)</label>

        <div className="grid grid-cols-1 gap-2">
          {pledgeState.req.bloodGroups.map((bg) => (
            <div key={bg} className="flex items-center gap-2">
              <div className="w-24 text-sm font-medium">{bg}</div>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={pledgeState.pledgeUnits?.[bg] ?? ""}
                onChange={(e) =>
                  setPledgeState((s) => ({
                    ...s,
                    pledgeUnits: { ...(s.pledgeUnits || {}), [bg]: Number(e.target.value) || 0 },
                  }))
                }
                className="border p-2 rounded w-32"
              />
              <div className="text-xs text-gray-500">units</div>
            </div>
          ))}
        </div>
      </div>

      <label className="block text-sm text-gray-600 mb-1">Optional note</label>
      <textarea
        value={pledgeState.note}
        onChange={(e) => setPledgeState((s) => ({ ...s, note: e.target.value }))}
        className="w-full border p-2 rounded mb-3"
      />

      <label className="block text-sm text-gray-600 mb-1"> Date & Time</label>
      <input
        type="datetime-local"
        value={pledgeState.pledgeTill}
        onChange={(e) => setPledgeState((s) => ({ ...s, pledgeTill: e.target.value }))}
        className="w-full border p-2 rounded"
      />

      {pledgeState.error && <div className="mt-2 text-red-600 text-sm">{pledgeState.error}</div>}
    </>
  )}
</Modal>


      {/* -------------------- REJECT MODAL -------------------- */}
      <Modal
        open={rejectState.open}
        onClose={() => setRejectState({ open: false, req: null, reason: "", submitting: false, error: null })}
        title={rejectState.req ? `Reject — ${rejectState.req.hospitalName || rejectState.req.contactName}` : "Reject"}
        footer={
          <div className="flex gap-2">
            <button
              onClick={() => setRejectState({ open: false, req: null, reason: "", submitting: false, error: null })}
              className="px-4 py-2 bg-white border rounded text-sm"
            >
              Cancel
            </button>
            <button
              disabled={rejectState.submitting}
              onClick={async () => {
                if (!rejectState.reason.trim()) {
                  setRejectState((s) => ({ ...s, error: "Provide a reason." }));
                  return;
                }
                setRejectState((s) => ({ ...s, submitting: true, error: null }));
                try {
                  await respondToRequest(rejectState.req._id, "reject", 0, rejectState.reason);
                  setRejectState({ open: false, req: null, reason: "", submitting: false, error: null });
                } catch (err) {
                  console.log(err);
                  alert(err.response?.data?.message || "Server error");
                  setRejectState((s) => ({ ...s, submitting: false, error: "Failed to reject request." }));
                }
              }}
              className="px-4 py-2 bg-gray-700 text-white rounded text-sm"
            >
              {rejectState.submitting ? "Submitting..." : "Confirm Reject"}
            </button>
          </div>
        }
      >
        {rejectState.req && (
          <>
            <div className="text-sm text-gray-700 mb-3">
              Rejecting request from <strong>{rejectState.req.hospitalName || rejectState.req.contactName}</strong>
            </div>

            <label className="block text-sm text-gray-600 mb-1">Reason</label>
            <textarea
              value={rejectState.reason}
              onChange={(e) => setRejectState((s) => ({ ...s, reason: e.target.value }))}
              className="w-full border p-2 rounded mb-3"
            />

            {rejectState.error && <div className="mt-2 text-red-600 text-sm">{rejectState.error}</div>}
          </>
        )}
      </Modal>
    </div>
  );
};

export default OrgRequestsPage;
