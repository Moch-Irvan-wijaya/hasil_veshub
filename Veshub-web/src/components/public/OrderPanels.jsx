import { useState } from "react";
import logo from "../../pages/public/images/logo-veshub.png";
import qrisImage from "../../pages/public/images/qris-ves.jpg";
import useFetch from "../../hooks/useFetch";
import { getRequestErrorMessage } from "../../services/auth";
import { fmtDate, fmtTime, getProducts, resolveImage, rupiah, uploadProof } from "../../services/veshub";

export const ORDER_LABEL = { pending: "Pending", waiting_validation: "Waiting Validation", paid: "Paid", rejected: "Rejected" };
const STEP = { pending: 0, waiting_validation: 1, rejected: 1, paid: 2 };
const STEPS = ["Pending", "Waiting Validation", "Paid"];

/** Kartu kiri: progres status, item, dan total (Figma P12 & M05). */
export function OrderSummaryCard({ order, title, showNormal = false }) {
  const { data: products } = useFetch(getProducts);
  const product = (id) => products?.find((p) => p.id === id);
  const step = STEP[order.status] ?? 0;
  const rejected = order.status === "rejected";

  return (
    <section className="fg-card v-check-card">
      {title && <h2 className="v-check-title">{title}</h2>}
      <ol className="v-steps" style={{ "--done": step * 50 }}>
        {STEPS.map((s, i) => (
          <li key={s} className={i < step || (i === step && !rejected) ? "on" : i === step && rejected ? "bad" : ""}>{s}</li>
        ))}
      </ol>
      {!showNormal && (
        <div className="v-check-kv">
          <p><span>Pembeli</span><strong>{order.buyer_name}</strong></p>
          <p><span>Tanggal pesanan</span><strong>{fmtDate(order.created_at)}</strong></p>
        </div>
      )}
      <div className="v-check-items">
        {order.items.map((it, i) => {
          const p = product(it.product_id);
          const img = resolveImage(p?.image);
          const normal = showNormal && p && p.price !== it.price ? ` (normal ${rupiah(p.price)})` : "";
          return (
            <div className="v-check-item" key={i}>
              <span className="v-order-thumb">{img && <img src={img} alt="" />}</span>
              <span>
                <strong>{it.name}</strong>
                <small>{it.size ? `Ukuran ${it.size}` : "Tanpa ukuran"} · {it.quantity} × {rupiah(it.price)}{normal}</small>
              </span>
              <strong>{rupiah(it.subtotal)}</strong>
            </div>
          );
        })}
      </div>
      <div className="v-check-kv">
        <p><span>Subtotal normal</span><strong>{rupiah(order.total_price + order.discount_amount)}</strong></p>
        <p><span>{showNormal ? "Potongan diskon anggota" : "Potongan diskon"}</span>
          <strong className={order.discount_amount ? "v-green" : ""}>{order.discount_amount ? `-${rupiah(order.discount_amount)}` : rupiah(0)}</strong></p>
        <p className="v-cart-total"><span>Total Pembayaran</span><strong>{rupiah(order.total_price)}</strong></p>
      </div>
      <span className={`v-pill v-pill-${order.status}`}>{ORDER_LABEL[order.status] || order.status}</span>
    </section>
  );
}

/** Kartu kanan: unggah bukti / status pembayaran (Figma P12B–E & M05A–D). */
export function PaymentPanel({ order, onUploaded }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileError, setFileError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const rejected = order.status === "rejected";
  const canUpload = ["pending", "rejected"].includes(order.status);

  const pickFile = (e) => {
    e.preventDefault?.();
    const f = e.target.files?.[0] || e.dataTransfer?.files?.[0];
    setFileError("");
    setFile(null);
    setPreview("");
    if (!f) return;
    if (!["image/jpeg", "image/png"].includes(f.type)) return setFileError("Gunakan file JPG atau PNG.");
    if (f.size > 2 * 1024 * 1024) return setFileError("Ukuran gambar maksimal 2 MB.");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const upload = async () => {
    if (!file) return setFileError("Pilih bukti pembayaran terlebih dahulu.");
    setUploading(true);
    setFileError("");
    try {
      const updated = await uploadProof(order, file);
      setFile(null);
      setPreview("");
      setNotice("Bukti bayar terkirim. Status menjadi Waiting Validation hingga admin memeriksa.");
      onUploaded(updated);
    } catch (e) {
      setFileError(getRequestErrorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="fg-card v-check-card">
      {notice && <p className="v-toast" role="status">✓ {notice}</p>}

      {canUpload && (
        <>
          <h2>{rejected ? "Unggah Ulang Bukti Bayar" : "Unggah Bukti Bayar"}</h2>
          {rejected && (
            <div className="v-order-alert v-check-reason">
              <small>Alasan penolakan</small>
              {order.payment?.rejection_reason || "Bukti bayar tidak sesuai."}
            </div>
          )}
          <div className="qris-section">
            <h3>Bayar dengan QRIS</h3>
            <p>Scan kode QRIS di bawah menggunakan aplikasi pembayaran, lalu bayar sesuai total pesanan.</p>
            <div className="qris-image-container">
              <img src={qrisImage} alt="Kode QRIS VES untuk pembayaran pesanan" />
            </div>
            <p>Setelah pembayaran berhasil, unggah bukti pembayaran di bawah ini.</p>
          </div>
          <label className="v-drop" onDragOver={(e) => e.preventDefault()} onDrop={pickFile}>
            <input type="file" accept="image/png,image/jpeg" onChange={pickFile} aria-label="Pilih bukti bayar" />
            {preview ? <img src={preview} alt="Preview bukti bayar" /> : <strong>Seret file ke sini atau pilih file</strong>}
            <small>{file ? file.name : "JPG / PNG · maksimal 2 MB"}</small>
          </label>
          {fileError && <p className="v-cart-err" role="alert">{fileError}</p>}
          <button type="button" className="btn-primary v-check-btn" onClick={upload} disabled={uploading}>
            {uploading ? "Mengunggah..." : rejected ? "Unggah Ulang Bukti Bayar" : "Unggah Bukti Bayar"}
          </button>
          <small className="fg-muted">Setelah diunggah, status {rejected ? "kembali " : ""}menjadi Waiting Validation{rejected ? "." : " hingga admin memeriksa."}</small>
        </>
      )}

      {order.status === "waiting_validation" && (
        <>
          <h2>Bukti Bayar Diterima</h2>
          <div className="v-callout v-callout-blue">Bukti bayar sudah diunggah dan menunggu pemeriksaan admin.</div>
          {order.payment?.proof_url && <img className="v-check-proof" src={order.payment.proof_url} alt="Bukti bayar" />}
        </>
      )}

      {order.status === "paid" && (
        <>
          <h2>Pembayaran Disetujui</h2>
          <div className="v-callout v-callout-green">Pesanan lunas. Stok produk sudah dikurangi.</div>
          <img className="v-check-logo" src={logo} alt="Veteran Esport" />
          <p className="v-check-thanks">Kamu bisa mengambil pesanannya di UKM VES dan jangan lupa tunjukkan screenshot tampilan ini beserta kode pesanannya. Terima kasih!</p>
          <p className="v-check-by"><span>Divalidasi oleh</span><strong>Admin VES{order.payment?.validated_at ? ` · ${fmtDate(order.payment.validated_at)} ${fmtTime(order.payment.validated_at)}` : ""}</strong></p>
        </>
      )}
    </section>
  );
}
