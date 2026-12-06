import { Link, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, CalendarDays, User, LogOut, ShieldCheck, Package, Newspaper, Building2 } from "lucide-react";
import logo from "../pages/public/images/logo-veshub.png";
import { getSession, logout } from "../services/auth";

export default function DashboardLayout({ children, role = "member" }) {
  const navigate = useNavigate();
  const user = getSession()?.user || {};

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const links = role === "admin"
    ? [
        ["Dashboard", "/admin/dashboard", LayoutDashboard],
        ["Pesanan", "/admin/pesanan", ShoppingBag],
        ["Event & Panitia", "/admin/event", CalendarDays],
        ["Keanggotaan", "/admin/keanggotaan", ShieldCheck],
        ["Produk", "/admin/produk", Package],
        ["Berita", "/admin/berita", Newspaper],
        ["Divisi & Profil", "/admin/organisasi", Building2],
      ]
    : [
        ["Dashboard", "/anggota/dashboard", LayoutDashboard],
        ["Katalog", "/merchandise", ShoppingBag],
        ["Pesanan Saya", "/anggota/pesanan", ShoppingBag],
        ["Event & Panitia", "/anggota/event", CalendarDays],
        ["Profil", "/anggota/profil", User],
      ];

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <img src={logo} alt="VES Hub" />
          <strong>VES Hub</strong>
        </Link>
        <nav className="dashboard-nav">
          {links.map(([label, path, Icon]) => (
            <NavLink key={path} to={path} className={({ isActive }) => isActive ? "active" : ""}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <button className="dashboard-logout" onClick={handleLogout}>
          <LogOut size={18} />
          Keluar
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <span>UKM Veteran Esport</span>
            <h1>{role === "admin" ? "Dashboard Admin" : "Dashboard Anggota"}</h1>
          </div>
          <Link to={role === "admin" ? "/admin/dashboard" : "/anggota/profil"} className="dashboard-profile">
            <span>{(user.name || "User").charAt(0).toUpperCase()}</span>
            <div>
              <strong>{user.name || "Pengguna"}</strong>
              <small>{role === "admin" ? "Admin" : "Anggota"}</small>
            </div>
          </Link>
        </header>
        <div className="dashboard-content fg-stack">{children}</div>
      </main>
    </div>
  );
}