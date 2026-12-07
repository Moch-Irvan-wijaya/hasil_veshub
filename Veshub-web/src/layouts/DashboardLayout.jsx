import { Link, NavLink, useNavigate } from "react-router-dom";
import logo from "../pages/public/images/logo-veshub.png";
import { getSession, logout } from "../services/auth";
import { adminGet } from "../services/dashboard";
import useFetch from "../hooks/useFetch";
import PublicLayout from "./PublicLayout";

/** Sidebar admin Figma A01: grup menu + badge antrean validasi. */
const GROUPS = [
  ["Ringkasan", [["Dashboard", "/admin/dashboard"]]],
  ["Validasi", [
    ["Validasi Anggota", "/admin/keanggotaan", "pending_members"],
    ["Validasi Pembayaran", "/admin/pesanan", "pending_orders"],
    ["Validasi Event", "/admin/validasi-event", "pending_registrations"],
  ]],
  ["Konten", [["Berita", "/admin/berita"], ["Agenda / Event", "/admin/event"], ["Divisi", "/admin/divisi"], ["Profil Organisasi", "/admin/organisasi"]]],
  ["Merchandise", [["Produk & Diskon", "/admin/produk"], ["Riwayat Transaksi", "/admin/transaksi"]]],
  ["Akun", [["Kelola Akun", "/admin/akun"]]],
  // Pratinjau: admin hanya melihat, aksi daftar/beli diblokir.
  ["Lihat Tampilan", [["Tampilan Pengunjung", "/", null, "visitor"], ["Tampilan Anggota", "/anggota/dashboard", null, "member"]]],
];

export default function DashboardLayout({ children, role = "member", title = "Dashboard" }) {
  const navigate = useNavigate();
  const user = getSession()?.user || {};
  const { data: stats } = useFetch(() => (role === "admin" ? adminGet("/admin/dashboard") : Promise.resolve(null)), [role]);
  // Figma M01–M09: area anggota memakai navbar atas + footer, sama seperti halaman publik.
  if (role === "member") return <PublicLayout>{children}</PublicLayout>;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="va-shell">
      <aside className="va-side">
        <Link to="/admin/dashboard" className="va-brand">
          <img src={logo} alt="" />
          <span><strong>VES Hub</strong><small>Panel Admin</small></span>
        </Link>
        <nav className="va-nav">
          {GROUPS.map(([group, links]) => (
            <div key={group}>
              <p className="va-group">{group}</p>
              {links.map(([label, path, badge, view]) => (
                <NavLink key={path} to={path} end className={({ isActive }) => (isActive ? "active" : "")}
                  onClick={view ? () => sessionStorage.setItem("veshub_view", view) : undefined}>
                  {label}
                  {badge && stats?.[badge] > 0 && <span className="va-badge">{stats[badge]}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <button type="button" className="va-logout" onClick={handleLogout}>Keluar</button>
      </aside>

      <main className="va-main">
        <header className="va-top">
          <h1>{title}</h1>
          <div className="va-user">
            <span className="va-avatar">{(user.name || "A").charAt(0).toUpperCase()}</span>
            <span><strong>{user.name || "Admin VES"}</strong><small>Pengurus</small></span>
          </div>
        </header>
        <div className="va-content">{children}</div>
      </main>
    </div>
  );
}
