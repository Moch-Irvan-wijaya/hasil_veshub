import { Link, NavLink } from "react-router-dom";
import { Menu, ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import logo from "../../pages/public/images/logo-veshub.png";
import { getSession } from "../../services/auth";
import { useCart } from "../../context/CartContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const user = getSession()?.user;
  const cart = useCart();
  const close = () => setOpen(false);

  return (
    <header className="v-nav">
      <div className="v-nav-inner">
        <Link to="/" className="v-brand" onClick={close}>
          <img src={logo} alt="Logo VES Hub" />
          <span>VES Hub</span>
        </Link>

        <nav className={open ? "v-nav-links open" : "v-nav-links"} aria-label="Navigasi utama">
          <NavLink to="/" end onClick={close}>Beranda</NavLink>
          <NavLink to="/tentang" onClick={close}>Tentang</NavLink>
          <NavLink to="/divisi" onClick={close}>Divisi</NavLink>
          <NavLink to="/berita" onClick={close}>Berita</NavLink>
          <NavLink to="/agenda" onClick={close}>Agenda</NavLink>
          <NavLink to="/merchandise" onClick={close}>Merchandise</NavLink>
          <NavLink to="/cek-pesanan" onClick={close}>Cek Pesanan</NavLink>
        </nav>

        <div className="v-nav-right">
          <Link to="/keranjang" className="v-cart" aria-label={`Keranjang, ${cart?.count || 0} item`}>
            <ShoppingCart size={26} />
            {cart?.count > 0 && <span className="v-cart-badge">{cart.count}</span>}
          </Link>
          {user ? (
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