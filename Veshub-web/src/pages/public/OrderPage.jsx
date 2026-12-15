import { useState } from "react";
import { Link } from "react-router-dom";
import PublicPageHero from "../../components/common/PublicPageHero";
import { useCart } from "../../context/CartContext";
import qrisImage from "./images/qris-ves.jpg";
import { getRequestErrorMessage, getSession } from "../../services/auth";
import useFetch from "../../hooks/useFetch";
import { createOrder, getProducts, resolveImage, rupiah } from "../../services/veshub";

export default function OrderPage() {
  const cart = useCart();
  const user = getSession()?.user;
  const member = cart.isMember();
  const { subtotal, total } = cart.totals();

  const [form, setForm] = useState({ guest_name: "", guest_phone: "", guest_email: "", note: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);

  // Data produk terkini: pilihan ukuran dan stok untuk dicek sebelum kirim (Figma P10B/P10C).
  const { data: products } = useFetch(getProducts);
  const productOf = (it) => products?.find((p) => p.id === it.productId);
  const stockOf = (it) => {
    const p = productOf(it);
    if (!p) return it.maxStock;
    return p.has_sizes ? p.sizes.find((x) => x.id === it.sizeId)?.stock ?? 0 : p.total_stock ?? it.maxStock;
  };
  const noSize = cart.items.filter((it) => productOf(it)?.has_sizes && !it.sizeId);
  const over = cart.items.filter((it) => (it.sizeId || !productOf(it)?.has_sizes) && it.quantity > stockOf(it));
  const filled = member || (form.guest_name && form.guest_phone && form.guest_email);
  const blocked = noSize.length > 0 || over.length > 0;
  const banner = error || (noSize.length > 0 && "Pesanan belum dapat dikirim: ukuran produk belum dipilih.")
    || (over.length > 0 && `Pesanan ditolak: jumlah melebihi stok tersedia pada ukuran ${over[0].sizeLabel || over[0].name} atau produk berstatus Sold Out.`);

  const changeSize = (it, sizeId) => {
    const size = productOf(it).sizes.find((x) => x.id === Number(sizeId));
    cart.remove(it.key);
    cart.add({ ...it, sizeId: size.id, sizeLabel: size.size, maxStock: size.stock, quantity: Math.min(it.quantity, size.stock) });
  };

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        note: form.note || null,
        items: cart.items.map((it) => ({ product_id: it.productId, product_size_id: it.sizeId, quantity: it.quantity })),
      };
      if (!member) {
        payload.guest_name = form.guest_name;
        payload.guest_phone = form.guest_phone;
        payload.guest_email = form.guest_email;
      }
      const order = await createOrder(payload, member);
      setCreated(order);
      cart.clear();
    } catch (err) {
      setError(getRequestErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(created.order_code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  /* ---------- Pesanan dibuat (Figma P11) ---------- */
  if (created) {
    return (
      <main className="container fg-page v-done-page">
        <div className="v-toast v-toast-ok" role="status">✓ Keranjang sudah dikosongkan</div>
        <section className="fg-card v-done">
          <div className="v-done-check" aria-hidden="true">✓</div>
          <h1>Pesanan berhasil dibuat</h1>
          <p className="fg-muted">Simpan kode pesanan untuk mengunggah bukti bayar dan mengecek status.</p>
          <div className="v-done-code">
            <small>Kode Pesanan</small>
            <strong data-testid="order-code">{created.order_code}</strong>
          </div>
          <span className="v-pill v-pill-pending">Pending</span>
          <div className="v-done-kv">
            <p><span>Pembeli</span><strong>{[created.buyer_name, form.guest_phone && form.guest_phone.slice(0, 4) + "xxxx", form.guest_email].filter(Boolean).join(" · ")}</strong></p>
            {created.items.map((it, i) => (
              <p key={i}><span>{i === 0 ? "Item" : ""}</span><strong>{it.name}{it.size ? ` · Ukuran ${it.size}` : ""} ×{it.quantity}</strong></p>
            ))}
            <p><span>Total Bayar</span><strong className="v-gold">{rupiah(created.total_price)}</strong></p>
          </div>
          <div className="qris-section">
            <h3>Bayar dengan QRIS</h3>
            <p>Scan kode QRIS di bawah menggunakan aplikasi pembayaran, lalu bayar sesuai total pesanan.</p>
            <div className="qris-image-container">
              <img src={qrisImage} alt="Kode QRIS VES untuk pembayaran pesanan" />
            </div>
            <p>Setelah pembayaran berhasil, lanjutkan untuk mengunggah bukti pembayaran.</p>
          </div>
          <div className="v-done-actions">
            <Link to={member ? `/anggota/pesanan/${created.id}` : `/cek-pesanan?code=${created.order_code}`} className="btn-primary">Unggah Bukti Bayar</Link>
            <button type="button" className="v-btn-dark" onClick={copyCode}>{copied ? "Kode tersalin ✓" : "Salin Kode"}</button>
          </div>
        </section>
      </main>
    );
  }

  /* ---------- Keranjang kosong ---------- */
  if (cart.items.length === 0) {
    return (
      <>
        <PublicPageHero title="Buat Pesanan" description="Tanpa akun. Harga normal. Kode pesanan dibuat setelah pesanan dikirim." />
        <main className="container fg-page">
          <div className="fg-card fg-empty">
            <h2>Keranjang masih kosong</h2>
            <p className="fg-muted">Tambahkan merchandise ke keranjang terlebih dahulu.</p>
            <Link to="/merchandise" className="fg-btn fg-btn-inline">Lihat Merchandise</Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <PublicPageHero
        title="Buat Pesanan"
        description={member ? "Anggota Approved. Harga diskon otomatis. Kode pesanan dibuat setelah pesanan dikirim." : "Tanpa akun. Harga normal. Kode pesanan dibuat setelah pesanan dikirim."}
      />
      <main className="container fg-page v-order">
        {banner && <p className="v-order-alert" role="alert">{banner}</p>}
        <form className="v-order-layout" onSubmit={submit}>
          <div className="v-order-main">
            <section className="fg-card v-order-card">
              <h2>Data Pembeli</h2>
              {member ? (
                <p className="fg-muted">Memesan sebagai anggota: <strong>{user?.name}</strong> ({user?.email})</p>
              ) : (
                <div className="v-order-grid">
                  <label className="v-field">
                    <span>Nama lengkap *</span>
                    <input required maxLength={100} placeholder="Nama pembeli" value={form.guest_name} onChange={set("guest_name")} />
                  </label>
                  <label className="v-field">
                    <span>Nomor HP *</span>
                    <input required type="tel" pattern="[0-9+ ]{8,20}" title="8–20 digit angka" placeholder="08xxxxxxxxxx" value={form.guest_phone} onChange={set("guest_phone")} />
                  </label>
                  <label className="v-field v-span-2">
                    <span>Email *</span>
                    <input required type="email" placeholder="nama@email.com" value={form.guest_email} onChange={set("guest_email")} />
                  </label>
                </div>
              )}
              <label className="v-field">
                <span>Catatan (opsional)</span>
                <input maxLength={500} placeholder="Catatan lain..." value={form.note} onChange={set("note")} />
              </label>
            </section>

            <section className="fg-card v-order-card">
              <h2>Produk Dipesan</h2>
              {cart.items.map((it) => {
                const p = productOf(it);
                const img = resolveImage(it.image);
                const stock = stockOf(it);
                const missing = noSize.includes(it);
                const tooMany = over.includes(it);
                return (
                  <div className="v-order-item" key={it.key}>
                    <div className="v-order-thumb">{img && <img src={img} alt={it.name} />}</div>
                    <div className="v-order-body">
                      <strong>{it.name}</strong>
                      <p><b className="v-gold">{rupiah(cart.unit(it))}</b> <small>/ pcs</small></p>
                      <div className="v-order-row">
                        {p?.has_sizes && (
                          <label className="v-field">
                            <span>Ukuran *</span>
                            <select className={missing ? "v-bad" : ""} value={it.sizeId || ""} onChange={(e) => changeSize(it, e.target.value)}>
                              <option value="" disabled>Pilih ukuran</option>
                              {p.sizes.map((x) => (
                                <option key={x.id} value={x.id}>{x.size} · panjang {x.length_cm} cm · lebar {x.width_cm} cm</option>
                              ))}
                            </select>
                            {missing && <small className="v-cart-err">Pilih ukuran terlebih dahulu. Jersey wajib dipesan dengan satu ukuran.</small>}
                            {!missing && !tooMany && <small className="fg-muted">Stok ukuran {it.sizeLabel}: {stock} pcs</small>}
                          </label>
                        )}
                        <div className="v-field">
                          <span>Jumlah</span>
                          <div className={tooMany ? "v-qty v-qty-bad" : "v-qty"}>
                            <button type="button" onClick={() => cart.setQty(it.key, it.quantity - 1)} disabled={it.quantity <= 1} aria-label="Kurangi jumlah">−</button>
                            <strong>{it.quantity}</strong>
                            <button type="button" onClick={() => cart.setQty(it.key, it.quantity + 1)} disabled={it.quantity >= stock} aria-label="Tambah jumlah">+</button>
                          </div>
                          {tooMany && <small className="v-cart-err">Jumlah melebihi stok ukuran {it.sizeLabel} (stok: {stock}). Kurangi jumlah pesanan.</small>}
                        </div>
                      </div>
                      {p?.has_sizes && <Link to={`/merchandise/${it.productId}`} className="v-link-gold">Lihat size chart</Link>}
                    </div>
                  </div>
                );
              })}
            </section>
          </div>

          <aside className="fg-card v-order-card v-order-summary">
            <h2>Ringkasan Pesanan</h2>
            {cart.items.map((it) => (
              <p key={it.key}><span>{it.name.split(" - ")[0]}{it.sizeLabel ? ` (${it.sizeLabel})` : ""} ×{it.quantity}</span><strong>{rupiah(cart.unit(it) * it.quantity)}</strong></p>
            ))}
            <p><span>Harga normal</span><strong>{rupiah(subtotal)}</strong></p>
            <p><span>Potongan diskon anggota</span><strong>{rupiah(subtotal - total)}</strong></p>
            <p className="v-cart-total"><span>Total Pembayaran</span><strong>{rupiah(total)}</strong></p>
            <button type="submit" className="btn-primary v-cart-cta" disabled={submitting || !filled || blocked}>{submitting ? "Memproses..." : "Buat Pesanan"}</button>
            <div className="v-callout v-callout-blue">Pembayaran transfer manual. Tidak ada payment gateway.</div>
            <small className="fg-muted">Setelah pesanan dibuat, kamu mendapat kode pesanan unik (status Pending) untuk mengunggah bukti bayar. Stok berkurang saat admin menyetujui pembayaran.</small>
          </aside>
        </form>
      </main>
    </>
  );
}