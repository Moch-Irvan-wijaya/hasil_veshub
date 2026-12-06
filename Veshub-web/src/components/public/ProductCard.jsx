import { Link } from "react-router-dom";
import { memberPrice, rupiah, resolveImage, sizeRange } from "../../services/veshub";

export default function ProductCard({ product, member = false }) {
  const soldOut = product.total_stock === 0 || product.status === "sold_out";
  const badges = product.type === "batch" ? ["Batch", "Special Offer"] : ["Stok Tetap"];
  const img = resolveImage(product.image);

  return (
    <article className={`fg-product${soldOut ? " is-soldout" : ""}`}>
      <div className="fg-product-image">
        {img && <img src={img} alt={product.name} />}
        {soldOut && <span className="fg-soldout">SOLD OUT</span>}
        <div className="fg-badges">
          {badges.map((b) => (
            <span key={b} className={b === "Stok Tetap" ? "fg-badge fg-badge-info" : "fg-badge"}>{b}</span>
          ))}
        </div>
      </div>

      <div className="fg-product-info">
        <h3>{product.name}</h3>
        {member && product.member_discount_percent > 0 ? (
          <p className="v-member-price">
            <strong className="fg-price">{rupiah(memberPrice(product))}</strong>
            <s>{rupiah(product.price)}</s>
            <span className="v-pill v-pill-open">-{product.member_discount_percent}%</span>
          </p>
        ) : (
          <strong className="fg-price">{rupiah(product.price)}</strong>
        )}
        <p className="fg-muted">
          {soldOut ? "Stok habis" : `Stok: ${product.total_stock}`} · {sizeRange(product)}
        </p>
        {soldOut ? (
          <span className="fg-btn fg-btn-disabled" aria-disabled="true">Tidak tersedia</span>
        ) : (
          <Link to={`/merchandise/${product.id}`} className="fg-btn">{member ? "Lihat Detail (harga diskon)" : "Lihat Detail"}</Link>
        )}
      </div>
    </article>
  );
}