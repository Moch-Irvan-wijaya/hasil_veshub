import { Link } from "react-router-dom";
import NewsBanner, { newsExcerpt } from "./NewsBanner";
import { fmtDate } from "../../services/veshub";

export default function NewsCard({ item }) {
  return (
    <article className="v-news">
      <NewsBanner item={item} />
      <div className="v-news-body">
        <h3><Link to={`/berita/${item.id}`}>{item.title}</Link></h3>
        <p>{newsExcerpt(item)}</p>
        <span className="v-news-meta">{item.user?.name || "Admin VES"} · {fmtDate(item.published_at)}</span>
        <Link to={`/berita/${item.id}`} className="v-news-link">Baca selengkapnya →</Link>
      </div>
    </article>
  );
}
