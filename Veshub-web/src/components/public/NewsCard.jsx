import { Link } from "react-router-dom";
import logo from "../../pages/public/images/logo-veshub.png";
import { fmtDate, resolveImage } from "../../services/veshub";

export default function NewsCard({ item }) {
  const img = resolveImage(item.image);
  const excerpt = String(item.content || "").split("\n")[0];

  return (
    <article className="v-news">
      <Link to={`/berita/${item.id}`} className="v-news-banner" aria-label={`Buka berita ${item.title}`}>
        <img src={img || logo} alt="" />
      </Link>
      <div className="v-news-body">
        <h3><Link to={`/berita/${item.id}`}>{item.title}</Link></h3>
        <p>{excerpt}</p>
        <span className="v-news-meta">{item.user?.name || "Admin VES"} · {fmtDate(item.published_at)}</span>
        <Link to={`/berita/${item.id}`} className="v-news-link">Baca selengkapnya →</Link>
      </div>
    </article>
  );
}