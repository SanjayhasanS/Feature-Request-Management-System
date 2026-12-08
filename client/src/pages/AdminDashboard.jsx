import { useAuth } from "../hooks/useAuth";

export default function AdminDashboard() {
  const { user } = useAuth();
  return (
    <div className="card">
      <h2>Admin Dashboard</h2>
      <p>Welcome, {user.name}. All feature requests will appear here.</p>
    </div>
  );
}
