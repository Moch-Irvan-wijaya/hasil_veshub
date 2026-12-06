import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import PublicPageHero from "../../components/common/PublicPageHero";
import { useCart } from "../../context/CartContext";
import useFetch from "../../hooks/useFetch";
import { getProducts, resolveImage, rupiah } from "../../services/veshub";

export default function CartPage() {
  const cart = useCart();
  const navigate = useNavigate();
  const { subtotal, total } = cart.totals();
  const member = cart.isMember();
  // Stok terkini dari server: keranjang tidak mengunci stok, jadi bisa turun sejak item ditambahkan (Figma 05).
  const { data: products } = useFetch(getProducts);
  const liveStock = (it) => {
    const p = products?.find((x) => x.id === it.productId);
    if (!p) return null;
    return p.has_sizes ? p.sizes.find((s) => s.id === it.sizeId)?.stock ?? 0 : p.total_stock ?? null;
  };
  const over = cart.items.filter((it) => liveStock(it) !== null && it.quantity > liveStock(it));

  return (
    <>
      <PublicPageHero title="Keranjang Belanja" description="Isi keranjang tersimpan di browser dan hilang saat logout atau browser ditutup." />
      <main className="container fg-page">
        {cart.items.length === 0 ? (
          <div className="fg-card fg-empty v-cart-empty">
            <ShoppingCart size={50} strokeWidth={1.6} />
            <h2>Keranjang masih kosong</h2>
            <p className="fg-muted">Pilih merchandise, ukuran, dan jumlah, lalu tambahkan ke keranjang.</p>
            <Link to="/merchandise" className="fg-btn fg-btn-inline">Lihat Merchandise</Link>
          </div>
        ) : (
          <div className="v-cart-layout">
            <section className="fg-card v-cart-card">
              <div className="v-cart-head">
                <h2>Item di Keranjang</h2>
                <span>{cart.items.length} item</span>
              </div>
              {over.map((it) => (
                <div className="v-cart-alert" role="alert" key={it.key}>
                  Jumlah {it.name.split(" - ")[0]}{it.sizeLabel ? ` ukuran ${it.sizeLabel}` : ""} melebihi stok (stok: {liveStock(it)}). Kurangi jumlah sebelum lanjut.
                </div>
              ))}
              {cart.items.map((it) => {
                const img = resolveImage(it.image);
                const bad = over.includes(it);
                return (
                  <div className="v-cart-item" key={it.key}>
                    <div className="v-cart-thumb">{img && <img src={img} alt={it.name} />}</div>
                    <div className="v-cart-main">
                      <strong>{it.name}</strong>
                      <span>{it.sizeLabel ? `Ukuran ${it.sizeLabel}` : "Tanpa ukuran"}</span>
                      <b className="v-cart-unit">{rupiah(cart.unit(it))}</b>
                    </div>
                    <div className="v-cart-qty">
                    <div className={bad ? "v-qty v-qty-bad" : "v-qty"}>
                      <button type="button" onClick={() => cart.setQty(it.key, it.quantity - 1)} disabled={it.quantity <= 1} aria-label="Kurangi jumlah">−</button>
                      <strong>{it.quantity}</strong>
                      <button type="button" onClick={() => cart.setQty(it.key, it.quantity + 1)} disabled={it.quantity >= it.maxStock} aria-label="Tambah jumlah">+</button>
                    </div>
                    {bad && <small className="v-cart-err">Jumlah melebihi stok (stok: {liveStock(it)}).</small>}
                    </div>
                    <div className="v-cart-side">
                      <strong>{rupiah(cart.unit(it) * it.quantity)}</strong>
                      <button type="button" className="v-link-danger" onClick={() => cart.remove(it.key)}>Hapus</button>
                    </div>
                  </div>
                );
              })}
              <div className="v-cart-foot">
                <Link to="/merchandise" className="v-link-gold">+ Tambah produk lain</Link>
                <button type="button" className="v-link-danger" onClick={() => window.confirm("Kosongkan semua isi keranjang?") && cart.clear()}>Kosongkan Keranjang</button>
              </div>
            </section>

            <div className="v-cart-aside">
              <aside className="fg-card v-cart-summary">
                <h2>Ringkasan Keranjang</h2>
                <p><span>Subtotal (harga normal)</span><strong>{rupiah(subtotal)}</strong></p>
                <p><span>Potongan diskon anggota</span><strong>{rupiah(subtotal - total)}</strong></p>
                <p className="v-cart-total"><span>Total Pembayaran</span><strong>{rupiah(total)}</strong></p>
                <button type="button" className="btn-primary v-cart-cta" disabled={over.length > 0} onClick={() => navigate("/pesanan")}>Lanjut ke Pesanan</button>
                <div className="v-callout v-callout-blue">
                  {member
                    ? "Harga anggota sudah diterapkan. "
                    : ""}
                  Keranjang tidak mengunci stok. Stok diperiksa saat pesanan dibuat dan berkurang saat admin menyetujui pembayaran.
                </div>
              </aside>
              <Link to="/merchandise" className="v-btn-dark v-cart-more">Lanjut Belanja</Link>
            </div>
          </div>
        )}
      </main>
    </>
  );
}