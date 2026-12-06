import { Link } from "react-router-dom";
import logo from "../../pages/public/images/logo-veshub.png";
import jersey from "../../pages/public/images/Jersey.png";
import { resolveImage } from "../../services/veshub";

/** Label kecil di banner. Tabel news belum punya kolom kategori, jadi ditebak dari judulnya. */
export function newsTag(title = "") {
  const t = title.toLowerCase();
  if (/\bhasil\b/.test(t)) return "Hasil";
  if (/jadwal/.test(t)) return "Jadwal";
  if (/mengenal|profil divisi/.test(t)) return "Profil Divisi";
  if (/merchandise|jersey|\bpo\b|batch/.test(t)) return "Merchandise";
  if (/recruitment|panitia|rekrut/.test(t)) return "Rekrutmen";
  if (/cup|turnamen|scrim|peserta|nobar|mabar/.test(t)) return "Turnamen";
  return "Berita";
}

export function newsExcerpt(item, max = 110) {
  const first = String(item.content || "").split("\n")[0];
  return first.length > max ? first.slice(0, max) + "…" : first;
}

/** Warna banner per kategori, mengikuti Figma P04. */
const TONE = { Hasil: "red", Jadwal: "blue" };

/** Kalimat pertama isi berita, dipakai sebagai teks kecil di banner. */
function firstSentence(item) {
  const first = String(item.content || "").split("\n")[0];
  return first.split(/(?<=\.)\s/)[0];
}

/** Banner berita ala Figma: pola garis emas, label, judul, dan gambar di kanan. */
/** linked=false: render sebagai div, untuk dipakai di dalam link lain (mis. thumbnail sidebar). */
export default function NewsBanner({ item, linked = true }) {
  const Wrap = linked ? Link : "div";
  const wrapProps = linked ? { to: `/berita/${item.id}`, "aria-label": `Buka berita ${item.title}` } : {};
  const tag = newsTag(item.title);
  const hasPhoto = tag === "Merchandise";
  const uploaded = resolveImage(item.image);

  // Jika admin mengunggah gambar banner (hasil ekspor Figma), tampilkan gambar itu apa adanya.
  if (uploaded) {
    return (
      <Wrap {...wrapProps} className="v-banner v-banner-img">
        <img src={uploaded} alt={item.title} />
      </Wrap>
    );
  }

  return (
    <Wrap {...wrapProps} className={`v-banner v-banner-${TONE[tag] || "gold"}`}>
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
    </Wrap>
  );
}