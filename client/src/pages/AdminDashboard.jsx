import { useEffect, useState } from "react";
import {
  getAllFeatureRequests,
  updateRequestStatus,
  updateRequestVisibility,
} from "../api/admin";
import { getErrorMessage } from "../utils/errors";
import StatusBadge from "../components/StatusBadge";
import "./AdminDashboard.css";
const VIEWS = {
  active: {
    title: "Needs attention",
    subtitle:
      "Pending and rejected requests. Approved or hidden ones move out of this list.",
    empty: "Nothing needs attention right now.",
  },
  approved: {
    title: "Approved requests",
    subtitle: "Requests you have approved.",
    empty: "No approved requests yet.",
  },
  hidden: {
    title: "Hidden requests",
    subtitle: "Requests you have hidden. Use Show to bring one back.",
    empty: "No hidden requests.",
  },
};
// Each request belongs to exactly one view
const inView = (r, view) => {
  if (view === "hidden") return !r.isVisible;
  if (view === "approved") return r.isVisible && r.status === "APPROVED";
  return r.isVisible && r.status !== "APPROVED";
};
export default function AdminDashboard({ view = "active" }) {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL"); // only used in "active"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null); // row currently being updated
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState(null); // { text, undo? }
  const info = VIEWS[view] ?? VIEWS.active;
  useEffect(() => {
    let ignore = false; // avoids updating state after the page is left
    getAllFeatureRequests()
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
  }, [attempt]);
  // Toast disappears by itself after a few seconds
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(t);
  }, [notice]);
  const retry = () => {
    setError("");
    setLoading(true);
    setAttempt((a) => a + 1);
  };
  // The update APIs return createdBy as a plain id, so merge only the
  // changed fields into the row we already have (keeps the submitter's name).
  const applyUpdate = (updated) => {
    setRequests((prev) =>
      prev.map((r) =>
        r._id === updated._id
          ? { ...r, status: updated.status, isVisible: updated.isVisible }
          : r
      )
    );
  };
  const runUpdate = async (id, action, makeNotice) => {
    setActionError("");
    setBusyId(id);
    try {
      const updated = await action();
      applyUpdate(updated);
      if (makeNotice) setNotice(makeNotice());
    } catch (err) {
      console.error("Admin update failed:", err);
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };
  const changeStatus = (r, status) => {
    const previous = r.status;
    let moved = "";
    if (r.isVisible && status === "APPROVED") {
      moved = " Moved to Approved requests.";
    } else if (r.isVisible && previous === "APPROVED") {
      moved = " Moved back to Needs attention.";
    }
    runUpdate(
      r._id,
      () => updateRequestStatus(r._id, status),
      () => ({
        text: `${status === "APPROVED" ? "Approved" : "Rejected"} "${r.title}".${moved}`,
        undo: () =>
          runUpdate(
            r._id,
            () => updateRequestStatus(r._id, previous),
            () => ({
              text: `Restored "${r.title}" to ${previous.toLowerCase()}.`,
            })
          ),
      })
    );
  };
  const toggleVisibility = (r) => {
    const makeVisible = !r.isVisible;
    runUpdate(
      r._id,
      () => updateRequestVisibility(r._id, makeVisible),
      () => ({
        text: makeVisible
          ? `"${r.title}" is visible again.`
          : `Hid "${r.title}". Moved to Hidden requests.`,
        undo: () =>
          runUpdate(
            r._id,
            () => updateRequestVisibility(r._id, !makeVisible),
            () => ({
              text: makeVisible
                ? `Hid "${r.title}" again.`
                : `"${r.title}" is visible again.`,
            })
          ),
      })
    );
  };
  let shown = requests.filter((r) => inView(r, view));
  if (view === "active" && statusFilter !== "ALL") {
    shown = shown.filter((r) => r.status === statusFilter);
  }
  return (
    <div className="card">
      <div className="admin-toolbar">
        <div>
          <h2>
            {info.title}
            {!loading && !error && (
              <span className="admin-count">{shown.length}</span>
            )}
          </h2>
          <p className="muted small admin-subtitle">{info.subtitle}</p>
        </div>
        {view === "active" && (
          <label className="admin-filter">
            Status:{" "}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="PENDING">Pending</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </label>
        )}
      </div>
      {loading && <p className="muted">Loading requests...</p>}
      {error && (
        <div className="alert-error">
          {error}{" "}
          <button className="btn btn-secondary" onClick={retry}>
            Retry
          </button>
        </div>
      )}
      {actionError && <div className="alert-error">{actionError}</div>}

      {!loading && !error && shown.length === 0 && (
        <p className="muted">{info.empty}</p>
      )}
      {!loading && !error && shown.length > 0 && (
        <ul className="request-list">
          {shown.map((r) => (
            <li
              key={r._id}
              className={`request-item${r.isVisible ? "" : " is-hidden"}`}
            >
              <div className="request-header">
                <h3>
                  {r.title}
                  {!r.isVisible && <span className="hidden-tag">Hidden</span>}
                </h3>
                <StatusBadge status={r.status} />
              </div>
              <p>{r.description}</p>
              <p className="muted small">
                By {r.createdBy?.name ?? "Unknown user"}
                {r.createdBy?.email && ` (${r.createdBy.email})`} ·{" "}
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
              <div className="admin-actions">
                <button
                  className="btn admin-approve"
                  disabled={busyId === r._id || r.status === "APPROVED"}
                  onClick={() => changeStatus(r, "APPROVED")}
                >
                  Approve
                </button>
                <button
                  className="btn admin-reject"
                  disabled={busyId === r._id || r.status === "REJECTED"}
                  onClick={() => changeStatus(r, "REJECTED")}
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
        </ul>
      )}
      {notice && (
        <div className="admin-toast" role="status">
          <span className="admin-toast-text">{notice.text}</span>
          {notice.undo && (
            <button
              type="button"
              className="admin-toast-undo"
              onClick={() => {
                const undo = notice.undo;
                setNotice(null);
                undo();
              }}
            >
              Undo
            </button>
          )}
          <button
            type="button"
            className="admin-toast-close"
            aria-label="Dismiss"
            onClick={() => setNotice(null)}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}