import { useAuth } from "../hooks/useAuth";

export default function UserDashboard() {
  const { user } = useAuth();
  return (
    <div className="card">
      <h2>User Dashboard</h2>
      <p>Welcome, {user.name}. Your feature requests will appear here.</p>
    </div>
  );
}
