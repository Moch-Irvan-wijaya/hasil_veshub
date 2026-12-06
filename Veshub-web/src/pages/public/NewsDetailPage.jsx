import { Link, useParams } from "react-router-dom";
import DataState from "../../components/common/DataState";
import NewsBanner, { newsTag } from "../../components/public/NewsBanner";
import useFetch from "../../hooks/useFetch";
import { fmtDate, getNews, getNewsItem } from "../../services/veshub";

/** Tombol lanjutan di bawah artikel, sesuai kategori berita (Figma P05). */
const NEXT = {
  Merchandise: { to: "/merchandise", label: "Lihat Katalog Merchandise" },
  Turnamen: { to: "/agenda", label: "Lihat Agenda" },
  Rekrutmen: { to: "/agenda", label: "Lihat Agenda" },
};

export default function NewsDetailPage() {
  const { id } = useParams();
  const item = useFetch(() => getNewsItem(id), [id]);
  const all = useFetch(getNews);
  const related = (all.data || []).filter((n) => String(n.id) !== String(id)).slice(0, 4);
  const next = item.data && NEXT[newsTag(item.data.title)];

  return (
    <main className="container fg-page v-article-page">
      <DataState loading={item.loading} error={item.status === 404 ? "Berita tidak ditemukan." : item.error}>
        {item.data && (
          <>
            <div className="v-article-crumb">
              <Link to="/">Beranda</Link> / <Link to="/berita">Berita</Link> / <span>{item.data.title}</span>
            </div>
            <h1 className="v-article-title">{item.data.title}</h1>
            <p className="v-article-meta">Ditulis oleh {item.data.user?.name || "Admin VES"} · Diterbitkan {fmtDate(item.data.published_at)}</p>

            <div className="v-article-layout">
              <article className="v-article">
                <div className="v-banner-lg"><NewsBanner item={item.data} linked={false} /></div>
                {String(item.data.content || "").split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
                <div className="v-article-actions">
                  {next && <Link to={next.to} className="btn-primary">{next.label}</Link>}
                  <Link to="/berita" className="v-btn-dark">Kembali ke Berita</Link>
                </div>
              </article>

              <aside className="v-article-aside">
                <h2>Berita Lainnya</h2>
                {related.map((n) => (
                  <Link key={n.id} to={`/berita/${n.id}`} className="v-related">
                    <span className="v-related-thumb" aria-hidden="true"><NewsBanner item={n} linked={false} /></span>
                    <span>
                      <strong>{n.title}</strong>
                      <small>{fmtDate(n.published_at)}</small>
                    </span>
                  </Link>
                ))}
              </aside>
            </div>
          </>
        )}
      </DataState>
    </main>
  );
}
