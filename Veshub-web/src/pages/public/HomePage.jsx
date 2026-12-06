import { Link } from "react-router-dom";
import Hero from "../../components/public/Hero";
import ProductCard from "../../components/public/ProductCard";
import DataState from "../../components/common/DataState";
import NewsCard from "../../components/public/NewsCard";
import useFetch from "../../hooks/useFetch";
import { fmtDate, fmtTime, getEvents, getNews, getProducts, getStats, parseDT } from "../../services/veshub";

const ORDER = { open: 0, closed: 1, finished: 2 };
const LABEL = { open: "Open", closed: "Closed", finished: "Finished" };

export default function HomePage() {
  const stats = useFetch(getStats);
  const news = useFetch(getNews);
  const events = useFetch(getEvents);
  const products = useFetch(getProducts);

  const agenda = (events.data || [])
    .slice()
    .sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.event_date.localeCompare(a.event_date))
    .slice(0, 3);
  const featured = (products.data || []).slice().sort((a, b) => a.id - b.id).slice(0, 4);
  const s = stats.data;
  const statItems = s
    ? [
        [s.active_members, "Anggota aktif"],
        [s.divisions, "Divisi"],
        [s.open_events, "Event sedang dibuka"],
        [s.available_products, "Merchandise tersedia"],
      ]
    : [];

  return (
    <>
      <Hero />

      <div className="container">
        <div className="v-stats">
          {statItems.map(([value, label]) => (
            <div className="v-stat" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <section className="v-sec">
          <div className="v-sec-head">
            <div>
              <h2>Tentang VES</h2>
              <p>Organisasi kemahasiswaan di bidang olahraga elektronik.</p>
            </div>
            <Link to="/tentang" className="v-more">Selengkapnya →</Link>
          </div>
          <div className="v-about">
            <article>
              <h3>Beli Merchandise</h3>
              <p>Tanpa akun. Pilih produk dan ukuran, isi nama, nomor HP, dan email, lalu unggah bukti bayar dengan kode pesanan.</p>
            </article>
            <article>
              <h3>Daftar Event</h3>
              <p>Daftar sebagai peserta turnamen tanpa akun. Pendaftaran divalidasi admin.</p>
            </article>
            <article>
              <h3>Gabung Anggota</h3>
              <p>Khusus mahasiswa kampus (email kampus). Dapat diskon merchandise dan bisa mendaftar sebagai panitia.</p>
            </article>
          </div>
        </section>

        <section className="v-sec">
          <div className="v-sec-head">
            <h2>Berita Terbaru</h2>
            <Link to="/berita" className="v-more">Semua berita →</Link>
          </div>
          <DataState loading={news.loading} error={news.error}>
            <div className="v-news-grid">
              {(news.data || []).slice(0, 3).map((item) => <NewsCard key={item.id} item={item} />)}
            </div>
          </DataState>
        </section>

        <section className="v-sec v-sec-wide">
          <div className="v-sec-head">
            <h2>Agenda Mendatang</h2>
            <Link to="/agenda" className="v-more">Semua agenda →</Link>
          </div>
          <DataState loading={events.loading} error={events.error}>
            <div className="v-agenda">
              {agenda.map((e) => {
                const d = parseDT(e.event_date);
                return (
                  <article className="v-row" key={e.id}>
                    <div className="v-date"><strong>{d?.d}</strong><span>{d?.month}</span></div>
                    <div className="v-row-main">
                      <h3>{e.title}</h3>
                      <p>{e.location} · {fmtDate(e.event_date)} · {fmtTime(e.event_date)} · Batas daftar: {fmtDate(e.registration_deadline)}</p>
                    </div>
                    <span className={`v-pill v-pill-${e.status}`}>{LABEL[e.status]}</span>
                    <strong className="v-quota">Peserta {e.participants_count}/{e.quota}</strong>
                    <Link to={`/agenda/${e.id}`} className="v-detail-btn">Detail</Link>
                  </article>
                );
              })}
            </div>
          </DataState>
        </section>

        <section className="v-sec v-sec-wide">
          <div className="v-sec-head">
            <h2>Merchandise - Open PO Batch 3</h2>
            <Link to="/merchandise" className="v-more">Lihat katalog →</Link>
          </div>
          <DataState loading={products.loading} error={products.error}>
            <div className="v-products">
              {featured.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </DataState>
        </section>
      </div>
    </>
  );
}