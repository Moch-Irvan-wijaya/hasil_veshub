import { Link } from "react-router-dom";
import logo from "../../pages/public/images/logo-veshub.png";
import jersey from "../../pages/public/images/Jersey.png";
import { resolveImage } from "../../services/veshub";

/** Label kecil di banner. Tabel news belum punya kolom kategori, jadi ditebak dari judulnya. */
export function newsTag(title = "") {
  const t = title.toLowerCase();
  if (/merchandise|jersey|\bpo\b|batch/.test(t)) return "Merchandise";
  if (/recruitment|panitia|rekrut/.test(t)) return "Rekrutmen";
  if (/cup|turnamen|scrim|peserta|nobar|mabar/.test(t)) return "Turnamen";
  return "Berita";
}

export function newsExcerpt(item, max = 110) {
  const first = String(item.content || "").split("\n")[0];
  return first.length > max ? first.slice(0, max) + "…" : first;
}

/** Kalimat pertama isi berita, dipakai sebagai teks kecil di banner. */
function firstSentence(item) {
  const first = String(item.content || "").split("\n")[0];
  return first.split(/(?<=\.)\s/)[0];
}

/** Banner berita ala Figma: pola garis emas, label, judul, dan gambar di kanan. */
export default function NewsBanner({ item }) {
  const tag = newsTag(item.title);
  const hasPhoto = tag === "Merchandise";
  const uploaded = resolveImage(item.image);

  // Jika admin mengunggah gambar banner (hasil ekspor Figma), tampilkan gambar itu apa adanya.
  if (uploaded) {
    return (
      <Link to={`/berita/${item.id}`} className="v-banner v-banner-img" aria-label={`Buka berita ${item.title}`}>
        <img src={uploaded} alt={item.title} />
      </Link>
    );
  }

  return (
    <Link to={`/berita/${item.id}`} className="v-banner" aria-label={`Buka berita ${item.title}`}>
      <div className={hasPhoto ? "v-banner-left has-photo" : "v-banner-left"}>
        <span className="v-banner-tag">{tag}</span>
        <h4 className="v-banner-title">{item.title}</h4>
        <p className="v-banner-sub">{firstSentence(item)}</p>
        <div className="v-banner-foot">
          <div className="v-banner-bar" />
          <div className="v-banner-brand">VES Hub · UKM Veteran Esport</div>
        </div>
      </div>
      {hasPhoto ? (
        <img src={jersey} alt="" className="v-banner-photo" />
      ) : (
        <img src={logo} alt="" className="v-banner-logo" />
      )}
    </Link>
  );
}