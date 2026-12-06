import { Link } from "react-router-dom";
import logo from "../../pages/public/images/logo-veshub.png";

export default function Footer() {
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
            <Link to="/register">Daftar Anggota</Link>
          </div>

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