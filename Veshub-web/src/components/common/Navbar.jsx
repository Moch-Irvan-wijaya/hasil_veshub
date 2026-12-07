import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import logo from "../../pages/public/images/logo-veshub.png";
import { getSession, logout } from "../../services/auth";
import { useCart } from "../../context/CartContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const user = getSession()?.user;
  const cart = useCart();
  const close = () => setOpen(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const admin = user?.role === "admin";
  // Admin yang membuka /anggota/* melihat navbar anggota (pratinjau).
  const member = user?.role === "member" || (admin && (pathname.startsWith("/anggota") || sessionStorage.getItem("veshub_view") === "member"));
  const signOut = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="v-nav">
      <div className="v-nav-inner">
        <Link to="/" className="v-brand" onClick={close}>
          <img src={logo} alt="Logo VES Hub" />
          <span>VES Hub</span>
        </Link>

        <nav className={open ? "v-nav-links open" : "v-nav-links"} aria-label="Navigasi utama">
          {member ? (
            <>
              {/* Figma M01–M09: navbar khusus anggota */}
              <NavLink to="/anggota/dashboard" onClick={close}>Dashboard</NavLink>
              <NavLink to="/merchandise" onClick={close}>Katalog</NavLink>
              <NavLink to="/anggota/pesanan" onClick={close}>Pesanan Saya</NavLink>
              <NavLink to="/anggota/event" onClick={close}>Event Panitia</NavLink>
              <NavLink to="/anggota/kepanitiaan" onClick={close}>Kepanitiaan</NavLink>
              <NavLink to="/anggota/profil" onClick={close}>Profil</NavLink>
            </>
          ) : (<>
          <NavLink to="/" end onClick={close}>Beranda</NavLink>
          <NavLink to="/tentang" onClick={close}>Tentang</NavLink>
          <NavLink to="/divisi" onClick={close}>Divisi</NavLink>
          <NavLink to="/berita" onClick={close}>Berita</NavLink>
          <NavLink to="/agenda" onClick={close}>Agenda</NavLink>
          <NavLink to="/merchandise" onClick={close}>Merchandise</NavLink>
          <NavLink to="/cek-pesanan" onClick={close}>Cek Pesanan</NavLink>
          </>)}
        </nav>

        <div className="v-nav-right">
          {!admin && <Link to="/keranjang" className="v-cart" aria-label={`Keranjang, ${cart?.count || 0} item`}>
            <ShoppingCart size={26} />
            {cart?.count > 0 && <span className="v-cart-badge">{cart.count}</span>}
          </Link>}
          {admin ? (
            <Link to="/admin/dashboard" className="v-btn v-btn-gold">Kembali ke Admin</Link>
          ) : member ? (
            <>
              <Link to="/anggota/profil" className="v-nav-user">
                <span className="v-nav-avatar">{(user.name || "A").charAt(0).toUpperCase()}</span>
                <span><strong>{user.name}</strong><small className="v-pill v-pill-open">Approved</small></span>
              </Link>
              <button type="button" className="v-nav-logout" onClick={signOut}>Keluar</button>
            </>
          ) : user ? (
            <Link to={user.role === "admin" ? "/admin/dashboard" : "/anggota/dashboard"} className="v-btn v-btn-gold">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="v-btn v-btn-outline">Masuk</Link>
              <Link to="/register" className="v-btn v-btn-gold">Daftar Anggota</Link>
            </>
          )}
          <button className="v-burger" type="button" aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}