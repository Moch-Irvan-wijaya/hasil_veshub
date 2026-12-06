import { Link } from "react-router-dom";
import logo from "../../pages/public/images/logo-veshub.png";

export default function Hero() {
  return (
    <section className="v-hero">
      <div className="container v-hero-grid">
        <div className="v-hero-text">
          <span className="v-eyebrow">UKM Veteran Esport</span>
          <h1>VES Hub</h1>
          <p>Pusat informasi kegiatan, keanggotaan, merchandise, dan pendaftaran event Veteran Esport dalam satu website.</p>
          <div className="v-hero-actions">
            <Link to="/merchandise" className="v-btn v-btn-gold">Lihat Merchandise</Link>
            <Link to="/agenda" className="v-btn v-btn-outline">Lihat Agenda</Link>
          </div>
        </div>
        <img src={logo} alt="Logo VES Hub" className="v-hero-logo" />
      </div>
    </section>
  );
}