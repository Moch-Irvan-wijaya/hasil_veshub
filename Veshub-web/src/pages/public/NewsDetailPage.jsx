import { Link, useParams } from "react-router-dom";
import DataState from "../../components/common/DataState";
import logo from "../../pages/public/images/logo-veshub.png";
import useFetch from "../../hooks/useFetch";
import { fmtDate, getNews, getNewsItem, resolveImage } from "../../services/veshub";

export default function NewsDetailPage() {
  const { id } = useParams();
  const item = useFetch(() => getNewsItem(id), [id]);
  const all = useFetch(getNews);
  const related = (all.data || []).filter((n) => String(n.id) !== String(id)).slice(0, 3);

  return (
    <main className="container fg-page">
      <DataState loading={item.loading} error={item.status === 404 ? "Berita tidak ditemukan." : item.error}>
        {item.data && (
          <>
            <div className="fg-breadcrumb">
              <Link to="/">Beranda</Link><span>/</span><Link to="/berita">Berita</Link><span>/</span><span>{item.data.title}</span>
            </div>
            <h1 className="fg-title">{item.data.title}</h1>
            <p className="fg-muted">Ditulis oleh {item.data.user?.name || "Admin VES"} · Diterbitkan {fmtDate(item.data.published_at)}</p>

            <div className="fg-article-layout">
              <article className="fg-card fg-article">
                <div className="fg-article-banner">
                  <img src={resolveImage(item.data.image) || logo} alt="" className={item.data.image ? "" : "is-logo"} />
                </div>
                {String(item.data.content || "").split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
                <Link to="/berita" className="fg-link">← Kembali ke berita</Link>
              </article>

              <aside className="fg-card">
                <h2 className="fg-gold fg-aside-title">Berita Lainnya</h2>
                {related.map((n) => (
                  <Link key={n.id} to={`/berita/${n.id}`} className="fg-related">
                    <strong>{n.title}</strong>
                    <small className="fg-muted">{fmtDate(n.published_at)}</small>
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