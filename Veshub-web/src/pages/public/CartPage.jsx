import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import PublicPageHero from "../../components/common/PublicPageHero";
import { useCart } from "../../context/CartContext";
import { resolveImage, rupiah } from "../../services/veshub";

export default function CartPage() {
  const cart = useCart();
  const navigate = useNavigate();
  const { subtotal, total } = cart.totals();
  const member = cart.isMember();

  return (
    <>
      <PublicPageHero title="Keranjang Belanja" description="Isi keranjang tersimpan di browser dan hilang saat logout atau browser ditutup." />
      <main className="container fg-page">
        {cart.items.length === 0 ? (
          <div className="fg-card fg-empty">
            <ShoppingCart size={38} />
            <h2>Keranjang masih kosong</h2>
            <p className="fg-muted">Pilih merchandise, ukuran, dan jumlah, lalu tambahkan ke keranjang.</p>
            <Link to="/merchandise" className="fg-btn fg-btn-inline">Lihat Merchandise</Link>
          </div>
        ) : (
          <div className="fg-two-col">
            <section className="fg-card">
              <h2 className="fg-gold fg-section-title">Item Keranjang</h2>
              {cart.items.map((it) => {
                const img = resolveImage(it.image);
                return (
                  <div className="fg-cart-item" key={it.key}>
                    <div className="fg-thumb">{img && <img src={img} alt={it.name} />}</div>
                    <div className="fg-cart-main">
                      <strong>{it.name}</strong>
                      <span className="fg-muted fg-small">{it.sizeLabel ? `Ukuran ${it.sizeLabel}` : "Tanpa ukuran"} · {rupiah(cart.unit(it))} / pcs</span>
                      <div className="fg-qty">
                        <button type="button" onClick={() => cart.setQty(it.key, it.quantity - 1)} disabled={it.quantity <= 1} aria-label="Kurangi jumlah">−</button>
                        <strong>{it.quantity}</strong>
                        <button type="button" onClick={() => cart.setQty(it.key, it.quantity + 1)} disabled={it.quantity >= it.maxStock} aria-label="Tambah jumlah">+</button>
                      </div>
                    </div>
                    <div className="fg-cart-side">
                      <strong className="fg-price">{rupiah(cart.unit(it) * it.quantity)}</strong>
                      <button type="button" className="fg-link fg-danger-link" onClick={() => cart.remove(it.key)}>Hapus</button>
                    </div>
                  </div>
                );
              })}
            </section>

            <aside className="fg-card fg-summary">
              <h2 className="fg-gold fg-section-title">Ringkasan</h2>
              <p className="fg-sum"><span>Subtotal normal</span><strong>{rupiah(subtotal)}</strong></p>
              <p className="fg-sum"><span>Potongan diskon anggota</span><strong>{rupiah(subtotal - total)}</strong></p>
              <p className="fg-sum fg-sum-total"><span>Total</span><strong className="fg-price">{rupiah(total)}</strong></p>
              {!member && <p className="fg-small fg-muted">Harga normal untuk pengunjung. Login sebagai anggota Approved untuk mendapat diskon.</p>}
              <button type="button" className="fg-btn" onClick={() => navigate("/pesanan")}>Lanjut ke Pemesanan</button>
              <Link to="/merchandise" className="fg-btn fg-btn-ghost">Tambah Produk Lain</Link>
            </aside>
          </div>
        )}
      </main>
    </>
  );
}