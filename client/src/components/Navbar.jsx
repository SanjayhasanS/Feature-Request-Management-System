import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { homeFor } from "../utils/roleHome";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to={homeFor(user.role)} className="brand">
        Feature Requests
      </Link>
      <div className="nav-right">
        {user.role === "ADMIN" ? (
          <Link to="/admin">Manage Requests</Link>
        ) : (
          <Link to="/dashboard">My Requests</Link>
        )}
        <span className="nav-user">
          {user.name} ({user.role})
        </span>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
