import { useState } from "react";
import { Link } from "react-router-dom";
import PublicPageHero from "../../components/common/PublicPageHero";
import qrisImage from "./images/qris-ves.jpg";
import { useCart } from "../../context/CartContext";
import { getRequestErrorMessage, getSession } from "../../services/auth";
import { createOrder, rupiah } from "../../services/veshub";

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

  /* ---------- Pesanan dibuat ---------- */
  if (created) {
    return (
      <>
        <PublicPageHero title="Pesanan Dibuat" description="Simpan kode pesananmu untuk mengunggah bukti bayar dan mengecek status." />
        <main className="container fg-page">
          <section className="fg-card fg-success">
            <div className="fg-check" aria-hidden="true">✓</div>
            <h2>Pesanan berhasil dibuat</h2>
            <p className="fg-muted">Status: Pending (menunggu bukti bayar)</p>
            <div className="fg-code" data-testid="order-code">{created.order_code}</div>

            <div className="fg-kv">
              <p><span>Pembeli</span><strong>{created.buyer_name}</strong></p>
              {created.items.map((it, i) => (
                <p key={i}><span>Item</span><strong>{it.name}{it.size ? ` · Ukuran ${it.size}` : ""} ×{it.quantity}</strong></p>
              ))}
              <p><span>Total Bayar</span><strong className="fg-price">{rupiah(created.total_price)}</strong></p>
            </div>

            <div className="fg-notice">
              <strong>Transfer sesuai total ke rekening UKM VES</strong>
              <p>Bank Contoh · 1234 5678 90 · a.n. UKM Veteran Esport (diisi admin), atau scan QRIS di bawah. Setelah itu unggah bukti bayar.</p>
            </div>
            <img src={qrisImage} alt="QRIS resmi Veteran Esport" className="fg-qris" />

            <div className="fg-actions fg-center">
              <Link to={`/cek-pesanan?code=${created.order_code}`} className="fg-btn fg-btn-inline">Unggah Bukti Bayar</Link>
              <button type="button" className="fg-btn fg-btn-ghost fg-btn-inline" onClick={copyCode}>{copied ? "Kode tersalin ✓" : "Salin Kode"}</button>
            </div>
          </section>
        </main>
      </>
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
      <main className="container fg-page">
        <form className="fg-two-col" onSubmit={submit}>
          <div className="fg-stack">
            <section className="fg-card">
              <h2 className="fg-gold fg-section-title">Data Pembeli</h2>
              {member ? (
                <p className="fg-muted">Memesan sebagai anggota: <strong>{user?.name}</strong> ({user?.email})</p>
              ) : (
                <div className="fg-form-grid">
                  <label className="fg-field">
                    <span>Nama lengkap *</span>
                    <input required maxLength={100} placeholder="Nama pembeli" value={form.guest_name} onChange={set("guest_name")} />
                  </label>
                  <label className="fg-field">
                    <span>Nomor HP *</span>
                    <input required type="tel" pattern="[0-9+ ]{8,20}" title="8–20 digit angka" placeholder="08xxxxxxxxxx" value={form.guest_phone} onChange={set("guest_phone")} />
                  </label>
                  <label className="fg-field fg-span-2">
                    <span>Email *</span>
                    <input required type="email" placeholder="nama@email.com" value={form.guest_email} onChange={set("guest_email")} />
                  </label>
                </div>
              )}
              <label className="fg-field">
                <span>Catatan (opsional)</span>
                <input maxLength={500} placeholder="Catatan lain..." value={form.note} onChange={set("note")} />
              </label>
            </section>

            <section className="fg-card">
              <h2 className="fg-gold fg-section-title">Produk Dipesan</h2>
              {cart.items.map((it) => (
                <p className="fg-sum" key={it.key}>
                  <span>{it.name}{it.sizeLabel ? ` (${it.sizeLabel})` : ""} ×{it.quantity}</span>
                  <strong>{rupiah(cart.unit(it) * it.quantity)}</strong>
                </p>
              ))}
              <Link to="/keranjang" className="fg-link">Ubah isi keranjang</Link>
            </section>
          </div>

          <aside className="fg-card fg-summary">
            <h2 className="fg-gold fg-section-title">Ringkasan Pesanan</h2>
            <p className="fg-sum"><span>Harga normal</span><strong>{rupiah(subtotal)}</strong></p>
            <p className="fg-sum"><span>Potongan diskon anggota</span><strong>{rupiah(subtotal - total)}</strong></p>
            <p className="fg-sum fg-sum-total"><span>Total Pembayaran</span><strong className="fg-price">{rupiah(total)}</strong></p>
            {error && <p className="fg-alert" role="alert">{error}</p>}
            <button type="submit" className="fg-btn" disabled={submitting}>{submitting ? "Memproses..." : "Buat Pesanan"}</button>
            <div className="fg-notice">
              <strong>Pembayaran transfer manual. Tidak ada payment gateway.</strong>
              <p>Setelah pesanan dibuat, kamu mendapat kode pesanan unik (status Pending) untuk mengunggah bukti bayar. Stok berkurang saat admin menyetujui pembayaran.</p>
            </div>
          </aside>
        </form>
      </main>
    </>
  );
}