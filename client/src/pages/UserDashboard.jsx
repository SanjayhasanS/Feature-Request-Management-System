import { useEffect, useState } from "react";
import { getMyFeatureRequests } from "../api/featureRequests";
import { getErrorMessage } from "../utils/errors";
import FeatureRequestForm from "../components/FeatureRequestForm";
import FeatureRequestList from "../components/FeatureRequestList";

export default function UserDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false; // avoids updating state after the page is left
    getMyFeatureRequests()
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

  const retry = () => {
    setError("");
    setLoading(true);
    setAttempt((a) => a + 1);
  };

  // New requests appear at the top without a reload
  const handleCreated = (created) => setRequests((prev) => [created, ...prev]);

  return (
    <>
      <FeatureRequestForm onCreated={handleCreated} />

      <div className="card">
        <h2>My requests</h2>
        {loading && <p className="muted">Loading your requests...</p>}
        {error && (
          <div className="alert-error">
            {error}{" "}
            <button className="btn btn-secondary" onClick={retry}>
              Retry
            </button>
          </div>
        )}
        {!loading && !error && requests.length === 0 && (
          <p className="muted">
            You haven&apos;t submitted any requests yet. Use the form above to
            send your first one.
          </p>
        )}
        {!loading && !error && requests.length > 0 && (
          <FeatureRequestList requests={requests} />
        )}
      </div>
    </>
  );
}
