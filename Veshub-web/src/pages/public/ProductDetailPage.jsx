import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import DataState from "../../components/common/DataState";
import ProductCard from "../../components/public/ProductCard";
import useFetch from "../../hooks/useFetch";
import { useCart } from "../../context/CartContext";
import { getProduct, getProducts, memberPrice, resolveImage, rupiah } from "../../services/veshub";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { data: p, loading, error, status } = useFetch(() => getProduct(id), [id]);
  const all = useFetch(getProducts);
  const cart = useCart();
  const [sizeId, setSizeId] = useState(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState("");

  const others = (all.data || []).filter((x) => String(x.id) !== String(id)).sort((a, b) => a.id - b.id).slice(0, 4);

  const renderBody = () => {
    const soldOut = p.total_stock === 0 || p.status === "sold_out";
    const selected = p.sizes.find((s) => s.id === sizeId);
    const maxStock = p.has_sizes ? selected?.stock ?? 0 : p.total_stock;
    const member = cart.isMember();
    const needsSize = p.has_sizes && !selected;
    const badges = p.type === "batch" ? ["Batch", "Special Offer"] : ["Stok Tetap"];
    const img = resolveImage(p.image);

    const addToCart = () => {
      cart.add({
        productId: p.id,
        name: p.name,
        image: p.image,
        price: p.price,
        discountPercent: p.member_discount_percent,
        sizeId: selected?.id || null,
        sizeLabel: selected?.size || null,
        quantity: qty,
        maxStock,
      });
      setAdded(`${p.name}${selected ? ` (${selected.size})` : ""} ×${qty} ditambahkan ke keranjang`);
    };

    return (
      <>
        <div className="fg-breadcrumb">
          <Link to="/">Beranda</Link><span>/</span><Link to="/merchandise">Merchandise</Link><span>/</span><span>{p.name}</span>
        </div>

        <section className="fg-detail">
          <div className="fg-detail-image">{img && <img src={img} alt={p.name} />}</div>

          <div className="fg-detail-info">
            <div className="fg-badges fg-badges-static">
              {badges.map((b) => <span key={b} className={b === "Stok Tetap" ? "fg-badge fg-badge-info" : "fg-badge"}>{b}</span>)}
            </div>
            <h1>{p.name}</h1>

            <div className="fg-price-block">
              {member && p.member_discount_percent > 0 ? (
                <>
                  <span className="fg-strike">{rupiah(p.price)}</span>
                  <strong className="fg-price fg-price-lg">{rupiah(memberPrice(p))}</strong>
                  <span className="fg-badge">Diskon anggota {p.member_discount_percent}%</span>
                </>
              ) : (
                <strong className="fg-price fg-price-lg">{rupiah(p.price)}</strong>
              )}
            </div>

            <h3 className="fg-label">Deskripsi</h3>
            <p className="fg-muted">{p.description}</p>

            {p.has_sizes && (
              <>
                <h3 className="fg-label">Pilih ukuran <span className="fg-req">*</span> <a href="#size-chart" className="fg-link fg-small">Lihat size chart ↓</a></h3>
                <div className="fg-sizes" role="radiogroup" aria-label="Ukuran produk">
                  {p.sizes.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={sizeId === s.id}
                      className={sizeId === s.id ? "active" : ""}
                      disabled={s.stock === 0}
                      onClick={() => { setSizeId(s.id); setQty(1); setAdded(""); }}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
                {selected && (
                  <p className="fg-small fg-muted">
                    Ukuran {selected.size}: panjang {selected.length_cm} cm · lebar {selected.width_cm} cm · stok {selected.stock} pcs
                  </p>
                )}
                <p className="fg-small fg-muted">Total stok semua ukuran: {p.total_stock}</p>
              </>
            )}
            {!p.has_sizes && <p className="fg-small fg-muted">Stok: {p.total_stock} · Tanpa ukuran</p>}

            {!soldOut && (
              <>
                <h3 className="fg-label">Jumlah</h3>
                <div className="fg-qty">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Kurangi jumlah">−</button>
                  <strong>{qty}</strong>
                  <button type="button" onClick={() => setQty((q) => Math.min(maxStock || 1, q + 1))} disabled={qty >= maxStock} aria-label="Tambah jumlah">+</button>
                </div>
              </>
            )}

            <div className="fg-actions">
              {soldOut ? (
                <button className="fg-btn fg-btn-disabled" disabled>Produk Tidak Tersedia</button>
              ) : (
                <button type="button" className="fg-btn fg-btn-inline" disabled={needsSize || maxStock < 1} onClick={addToCart}>
                  {needsSize ? "Pilih Ukuran Dahulu" : "Tambah ke Keranjang"}
                </button>
              )}
              <Link to="/merchandise" className="fg-btn fg-btn-ghost fg-btn-inline">Kembali ke Katalog</Link>
            </div>

            {added && (
              <p className="fg-toast" role="status">
                ✓ {added}. <Link to="/keranjang" className="fg-link">Lihat Keranjang →</Link>
              </p>
            )}
          </div>
        </section>

        {p.has_sizes && (
          <section className="fg-card" id="size-chart">
            <h2 className="fg-section-title">Size Chart {p.name.split(" ")[0]}</h2>
            <p className="fg-muted fg-small">Ukuran dalam cm · toleransi 1–2 cm</p>
            <div className="fg-table-wrap">
              <table className="fg-table">
                <thead><tr><th>Ukuran</th><th>Panjang</th><th>Lebar</th><th>Stok</th></tr></thead>
                <tbody>
                  {p.sizes.map((s) => (
                    <tr key={s.id}><td>{s.size}</td><td>{s.length_cm} cm</td><td>{s.width_cm} cm</td><td>{s.stock} pcs</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="fg-muted fg-small">Ukur panjang dan lebar baju yang biasa kamu pakai, lalu pilih ukuran yang paling mendekati. Stok dihitung per ukuran; ukuran yang habis tidak dapat dipilih.</p>
          </section>
        )}

        {others.length > 0 && (
          <section className="fg-section-tight">
            <h2 className="fg-section-title">Produk Lainnya</h2>
            <div className="fg-grid-4">{others.map((x) => <ProductCard key={x.id} product={x} />)}</div>
          </section>
        )}
      </>
    );
  };

  return (
    <main className="container fg-page">
      <DataState loading={loading} error={status === 404 ? "Produk tidak ditemukan." : error}>
        {p && renderBody()}
      </DataState>
    </main>
  );
}