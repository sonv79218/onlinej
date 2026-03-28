import { Link, NavLink, useNavigate } from "react-router-dom";
import { logout } from "../services/authService";
import { useAuth } from "../context/useAuth";

export default function Navbar() {
  const { authUser, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (!authUser) {
    return null;
  }

  return (
    <header className="topbar">
      <Link to="/problems" className="brand">Uni OJ</Link>
      <nav className="menu">
        <NavLink to="/problems">Problems</NavLink>
        <NavLink to="/submit">Submit</NavLink>
        {isAdmin && <NavLink to="/admin">Admin</NavLink>}
      </nav>
      <button type="button" className="btn ghost" onClick={handleLogout}>Logout</button>
    </header>
  );
}
