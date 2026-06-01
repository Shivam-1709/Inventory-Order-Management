import { NavLink, Outlet } from "react-router-dom";
import { useApp } from "../context/AppContext";

const navItems = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/products", label: "Products" },
  { to: "/customers", label: "Customers" },
  { to: "/orders", label: "Orders" },
];

export default function Layout() {
  const { message } = useApp();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">IO</span>
          <div>
            <h1>Inventory & Orders</h1>
            <p>Management System</p>
          </div>
        </div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      {message && (
        <div className={`banner banner-${message.type}`} role="alert">
          {message.text}
        </div>
      )}

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
