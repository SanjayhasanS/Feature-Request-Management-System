import StatusBadge from "./StatusBadge";

export default function FeatureRequestList({ requests }) {
  return (
    <ul className="request-list">
      {requests.map((r) => (
        <li key={r._id} className="request-item">
          <div className="request-header">
            <h3>{r.title}</h3>
            <StatusBadge status={r.status} />
          </div>
          <p>{r.description}</p>
          <p className="muted small">
            Submitted {new Date(r.createdAt).toLocaleDateString()}
            {!r.isVisible && " · Hidden by admin"}
          </p>
        </li>
      ))}
    </ul>
  );
}
