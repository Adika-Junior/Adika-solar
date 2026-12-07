import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { isManagerOrAdmin, roleLabel } from "@adika-solar/shared";
import { useAuth } from "../context/AuthContext";
import { SearchBar } from "./SearchBar";

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-title">Adika Solar</span>
        <nav className="app-nav">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/devices">Devices</NavLink>
          <NavLink to="/alerts">Alerts</NavLink>
          <NavLink to="/integrations">Integrations</NavLink>
          {user && isManagerOrAdmin(user) && <NavLink to="/admin/users">Users</NavLink>}
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <SearchBar />
        <div className="app-user">
          {user && (
            <>
              <span>
                {user.name} · {roleLabel[user.role]}
              </span>
              <button onClick={handleLogout}>Log out</button>
            </>
          )}
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
