import { useEffect, useState } from "react";
import {
  getAllFeatureRequests,
  updateFeatureRequestStatus,
  updateFeatureRequestVisibility,
} from "../api/admin";
import { getErrorMessage } from "../utils/errors";
import StatusBadge from "../components/StatusBadge";
const FILTERS = ["ALL", "PENDING", "APPROVED", "REJECTED"];
export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);//row currently updating
  const [attempt, setAttempt] = useState(0);//to trigger re-fetch after action
  useEffect(() => {
    let ignore = false; // avoids updating state after the page is left
    getAllFeatureRequests(filter === "ALL" ? "" : filter)
      .then((data) => {
        if (!ignore) setRequests(data);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [filter, attempt]);
  const handleFilterChange = (e) => {
    setFilter(e.target.value);
    setError("");
    setActionError("");
    setLoading(true);
  };
  const retry =() => {
    setError("");
    setLoading(true);
    setAttempt((a) => a + 1);
  };
  const applyUpdate = (updated) => {
    setRequests((prev) =>
      prev
        .map((r)=>
          r._id === updated._id 
            ? {...r, status: updated.status, isVisible: updated.isVisible}
            : r
        )
        .filter((r)=> filter ==="ALL"|| r.status === filter)
    );
  };
  const runUpdate = async (id, action) => {
    setActionError("");
    setBusyId(id);
    try {
      const updated = await action();
      applyUpdate(updated);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };
  const changeStatus = (id, status) => 
    runUpdate(id, () => updateFeatureRequestStatus(id, status));
  const toggleVisibility =(r) => 
    runUpdate(r._id, () => updateRequestVisibility(r._id, !r.isVisible));
    return (
      <div className="card">
        <div className="admin-toolbar">
          <h2>All feature requests</h2>
          <label className="admin-filter">
            Show:{""}
            <select value={filter} onChange={handleFilterChange}>
              {FILTERS.map((f) => (
                <option key={f} value={f}>
                  {f === "ALL" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
                </option>
              ))}
              </select>
          </label>
        </div>
      {loading && <p className="muted">Loading requests...</p>}
      {error && (
        <div className="alert alert-danger">
          {error}{" "}
          <button className="btn btn-secondary" onClick={retry}>
            Retry
          </button>
        </div>
      )}
      {actionError && <div className="alert-error">{actionError}</div>}
      {!loading && !error && requests.length === 0 && (
        <p className="muted">No requests found.</p>
      )}
      {!loading && !error && requests.length > 0 && (
        <u1 className="request-list">
          {requests.map((r) => (
            <li key={r._id} className="request-item">
              <div className="request-header">
                <h3>{r.title}</h3>
                <StatusBadge status={r.status} />
              </div>
              <p>{r.description}</p>
              <p className="muted-small">
                By {r.createdBy?.name?? "Unknown user"}
                {new Date(r.createdAt).toLocaleString()}
                {!r.isVisible &&". Hidden"}
              </p>
              <div className="admin-actions">
                <button 
                  className="btn admin-approve"
                  disabled={busyId === r._id || r.status === "APPROVED"}
                  onClick={() => changeStatus(r._id, "APPROVED")}
                >
                  Approve
                </button>
                <button
                  className="btn admin-reject"
                  disabled={busyId === r._id || r.status === "REJECTED"}
                  onClick={() => changeStatus(r._id, "REJECTED")}
                >
                  Reject
                </button>
                <button
                  className="btn btn-secondary"
                  disabled={busyId === r._id}
                  onClick={() => toggleVisibility(r)}
                >
                  {r.isVisible ? "Hide" : "Show"}
                </button>
              </div>
            </li>
          ))}
        </u1>
      )}
    </div>
  );
} 