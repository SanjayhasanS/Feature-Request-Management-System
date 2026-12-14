import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { homeFor } from "../utils/roleHome";
import { getAllFeatureRequests } from "../api/admin";
import "./Navbar.css";

const ICONS = {
  home: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10",
  approved: "M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4L12 14.01l-3-3",
  hidden:
    "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24 M1 1l22 22",
  list: "M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
};

function Icon({ name }) {
  return (
    <svg
      className="menu-icon"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

function MenuLink({ to, icon, label, count, onNavigate, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      role="menuitem"
      onClick={onNavigate}
      className={({ isActive }) => `menu-item${isActive ? " active" : ""}`}
    >
      <Icon name={icon} />
      <span className="menu-label">{label}</span>
      {count != null && <span className="menu-badge">{count}</span>}
    </NavLink>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState(null); // { active, approved, hidden }
  const menuRef = useRef(null);

  const initial = (user.name || "?").trim().charAt(0).toUpperCase();
  const isAdmin = user.role === "ADMIN";

  // Close the menu on outside click or Esc
  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Admin: refresh the badge counts every time the menu opens
  useEffect(() => {
    if (!open || !isAdmin) return;
    let ignore = false;
    getAllFeatureRequests()
      .then((list) => {
        if (ignore) return;
        setCounts({
          active: list.filter((r) => r.isVisible && r.status !== "APPROVED")
            .length,
          approved: list.filter((r) => r.isVisible && r.status === "APPROVED")
            .length,
          hidden: list.filter((r) => !r.isVisible).length,
        });
      })
      .catch(() => {
        // counts are optional; the menu still works without them
      });
    return () => {
      ignore = true;
    };
  }, [open, isAdmin]);

  const close = () => setOpen(false);

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to={homeFor(user.role)} className="brand">
        Feature Requests
      </Link>

      <div className="nav-right">
        <div className="menu" ref={menuRef}>
          <button
            type="button"
            className={`menu-trigger${open ? " open" : ""}`}
            onClick={() => setOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-label="Open menu"
            title="Menu"
          >
            <span className="menu-avatar">{initial}</span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          </button>

          {open && (
            <div className="menu-panel" role="menu">
              <div className="menu-profile">
                <span className="menu-avatar large">{initial}</span>
                <div>
                  <div className="menu-name">{user.name}</div>
                  <div className="menu-role">
                    {isAdmin ? "Administrator" : "User"}
                  </div>
                </div>
              </div>

              <div className="menu-divider" />

              {isAdmin ? (
                <>
                  <MenuLink
                    to="/admin"
                    end
                    icon="home"
                    label="Dashboard"
                    count={counts?.active}
                    onNavigate={close}
                  />
                  <MenuLink
                    to="/admin/approved"
                    icon="approved"
                    label="Approved requests"
                    count={counts?.approved}
                    onNavigate={close}
                  />
                  <MenuLink
                    to="/admin/hidden"
                    icon="hidden"
                    label="Hidden requests"
                    count={counts?.hidden}
                    onNavigate={close}
                  />
                </>
              ) : (
                <MenuLink
                  to="/dashboard"
                  icon="list"
                  label="My requests"
                  onNavigate={close}
                />
              )}

              <div className="menu-divider" />

              <button
                type="button"
                className="menu-item"
                role="menuitem"
                onClick={handleLogout}
              >
                <Icon name="logout" />
                <span className="menu-label">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}