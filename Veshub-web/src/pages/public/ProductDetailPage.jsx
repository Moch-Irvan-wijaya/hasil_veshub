import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import DataState from "../../components/common/DataState";
import ProductCard from "../../components/public/ProductCard";
import useFetch from "../../hooks/useFetch";
import { useCart } from "../../context/CartContext";
import { getSession } from "../../services/auth";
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
    const badges = p.type === "batch" ? ["Batch", "Special Offer · Pre-Order"] : ["Stok Tetap"];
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
        <div className="v-article-crumb">
          <Link to="/">Beranda</Link> / <Link to="/merchandise">Merchandise</Link> / <span>{p.name}</span>
        </div>

        <section className="v-pd">
          <div className="v-pd-image">{img && <img src={img} alt={p.name} />}</div>

          <div className="v-pd-info">
            <h1>{p.name}</h1>
            <div className="v-pd-badges">
              {badges.map((b) => <span key={b} className={b === "Stok Tetap" ? "fg-badge fg-badge-info" : "fg-badge"}>{b}</span>)}
              <span className={soldOut ? "v-pill v-pill-finished" : "v-pill v-pill-open"}>{soldOut ? "Habis" : "Tersedia"}</span>
            </div>

            {member && p.member_discount_percent > 0 ? (
              <>
                <span className="fg-strike">{rupiah(p.price)}</span>
                <strong className="v-pd-price">{rupiah(memberPrice(p))}</strong>
                <small className="v-pd-note">Harga anggota (diskon {p.member_discount_percent}%)</small>
              </>
            ) : (
              <>
                <strong className="v-pd-price">{rupiah(p.price)}</strong>
                <small className="v-pd-note">Harga normal (pengunjung)</small>
                {p.member_discount_percent > 0 && (
                  <div className="v-callout v-callout-gold">
                    <strong>Anggota Approved: diskon {p.member_discount_percent}% menjadi {rupiah(memberPrice(p))}</strong>
                    <small>Masuk dengan akun anggota untuk harga diskon otomatis.</small>
                  </div>
                )}
              </>
            )}

            <h3 className="v-pd-label">Deskripsi</h3>
            <p className="v-pd-desc">{p.description}</p>

            {p.has_sizes ? (
              <>
                <div className="v-pd-sizehead">
                  <span className="v-pd-label">Pilih ukuran *</span>
                  <a href="#size-chart" className="v-pd-chartlink">Lihat size chart ↓</a>
                </div>
                <div className="fg-sizes v-pd-sizes" role="radiogroup" aria-label="Ukuran produk">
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
                  <p className="v-pd-small">
                    Ukuran {selected.size}: panjang {selected.length_cm} cm · lebar {selected.width_cm} cm · <b className="v-green">stok {selected.stock} pcs</b>
                  </p>
                )}
                <p className="v-pd-small">Total stok semua ukuran: {p.total_stock}</p>
              </>
            ) : (
              <>
                <div className="v-callout v-callout-blue">Produk ini tidak memiliki pilihan ukuran.</div>
                <p className="v-pd-stock">Stok tersedia: <b className={soldOut ? "" : "v-green"}>{p.total_stock}</b></p>
              </>
            )}

            {!soldOut && (
              <>
                <span className="v-pd-small v-pd-qtylabel">Jumlah</span>
                <div className="v-qty">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Kurangi jumlah">−</button>
                  <strong>{qty}</strong>
                  <button type="button" onClick={() => setQty((q) => Math.min(maxStock || 1, q + 1))} disabled={qty >= maxStock} aria-label="Tambah jumlah">+</button>
                </div>
              </>
            )}

            <div className="v-pd-actions">
              {getSession()?.user?.role === "admin" ? (
                <button className="v-pd-add" disabled>Admin tidak dapat membeli</button>
              ) : soldOut ? (
                <button className="v-pd-add" disabled>Produk Tidak Tersedia</button>
              ) : (
                <button type="button" className="v-pd-add" disabled={needsSize || maxStock < 1} onClick={addToCart}>
                  {needsSize ? "Pilih Ukuran Dahulu" : "Tambah ke Keranjang"}
                </button>
              )}
              <Link to="/merchandise" className="v-btn-dark">Kembali ke Katalog</Link>
            </div>

            {added && (
              <p className="v-toast" role="status">
                ✓ {added}<br /><Link to="/keranjang">Lihat Keranjang →</Link>
              </p>
            )}
          </div>
        </section>

        {p.has_sizes && (
          <section className="v-chart" id="size-chart">
            <div className="v-chart-head">
              <h2>Size Chart {p.name.split(" ")[0]}</h2>
              <small>Ukuran dalam cm · toleransi 1–2 cm</small>
            </div>
            <div className="v-chart-body">
              <table className="v-table">
                <thead><tr><th>Ukuran</th><th>Panjang</th><th>Lebar</th><th>Stok</th></tr></thead>
                <tbody>
                  {p.sizes.map((s) => (
                    <tr key={s.id} className={s.id === sizeId ? "is-selected" : ""}>
                      <td><b>{s.size}</b></td><td>{s.length_cm} cm</td><td>{s.width_cm} cm</td>
                      <td>{s.stock} pcs{s.id === sizeId && <span className="v-chart-mark" aria-label="dipilih">▾</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="v-chart-help">
                <h3>Cara memilih ukuran</h3>
                <ol>
                  <li>Ukur panjang dan lebar baju yang biasa kamu pakai.</li>
                  <li>Bandingkan dengan tabel di samping.</li>
                  <li>Pilih ukuran yang paling mendekati, lalu masukkan ke pesanan.</li>
                </ol>
                <div className="v-callout v-callout-blue">Stok dihitung per ukuran. Ukuran dengan stok habis tidak dapat dipilih.</div>
              </div>
            </div>
          </section>
        )}

        {others.length > 0 && (
          <section className="fg-section-tight">
            <h2 className="v-org-title">Produk Lainnya</h2>
            <div className="fg-grid-4">{others.map((x) => <ProductCard key={x.id} product={x} />)}</div>
          </section>
        )}
      </>
    );
  };

  return (
    <main className="container fg-page v-article-page">
      <DataState loading={loading} error={status === 404 ? "Produk tidak ditemukan." : error}>
        {p && renderBody()}
      </DataState>
    </main>
  );
}