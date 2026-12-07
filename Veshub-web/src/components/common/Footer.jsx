import { Link, useNavigate } from "react-router-dom";
import { getSession, logout } from "../../services/auth";
import logo from "../../pages/public/images/logo-veshub.png";

export default function Footer() {
  const member = getSession()?.user?.role === "member";
  const navigate = useNavigate();
  return (
    <footer className="v-footer">
      <div className="container">
        <div className="v-footer-grid">
          <div>
            <Link to="/" className="v-foot-brand">
              <img src={logo} alt="Logo VES Hub" />
              <div>
                <strong>VES Hub</strong>
                <small>UKM Veteran Esport</small>
              </div>
            </Link>
            <p>Pusat informasi kegiatan, keanggotaan, merchandise, dan pendaftaran event Veteran Esport.</p>
          </div>

          {member ? (<>
          <div className="v-foot-col">
            <h3>Menu Anggota</h3>
            <Link to="/anggota/dashboard">Dashboard</Link>
            <Link to="/merchandise">Katalog</Link>
            <Link to="/anggota/pesanan">Pesanan Saya</Link>
            <Link to="/anggota/event">Event Panitia</Link>
          </div>
          <div className="v-foot-col">
            <h3>Akun</h3>
            <Link to="/anggota/kepanitiaan">Kepanitiaan</Link>
            <Link to="/anggota/profil">Profil</Link>
            <button type="button" onClick={() => { logout(); navigate("/"); }}>Keluar</button>
          </div>
          </>) : (<>
          <div className="v-foot-col">
            <h3>Navigasi</h3>
            <Link to="/tentang">Tentang</Link>
            <Link to="/divisi">Divisi</Link>
            <Link to="/berita">Berita</Link>
            <Link to="/agenda">Agenda</Link>
          </div>

          <div className="v-foot-col">
            <h3>Layanan</h3>
            <Link to="/merchandise">Merchandise</Link>
            <Link to="/cek-pesanan">Cek Pesanan</Link>
            {!getSession() && <Link to="/register">Daftar Anggota</Link>}
          </div>
          </>)}

          <div className="v-foot-col">
            <h3>Kontak</h3>
            <span>Instagram: @veteran_esport</span>
            <span>Kontak resmi dari profil organisasi</span>
          </div>
        </div>
        <div className="v-copy">© 2026 UKM Veteran Esport · VES Hub</div>
      </div>
    </footer>
  );
}
/** Footer ringkas untuk halaman Masuk/Daftar (Figma AUTH01–06). */
export function AuthFooter() {
  return (
    <footer className="v-auth-foot">
      <div className="container">
        <Link to="/" className="v-foot-brand">
          <img src={logo} alt="Logo VES Hub" />
          <div>
            <strong>VES Hub</strong>
            <small>Panel Admin · UKM Veteran Esport</small>
          </div>
        </Link>
        <small>© 2026 UKM Veteran Esport · VES Hub</small>
      </div>
    </footer>
  );
}
