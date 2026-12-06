import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PublicPageHero from "../../components/common/PublicPageHero";
import Pill from "../../components/common/Pill";
import { getRequestErrorMessage } from "../../services/auth";
import { fmtDate, getOrderByCode, rupiah, uploadProof } from "../../services/veshub";

const STATUS = {
  pending: ["Pending", "warning"],
  waiting_validation: ["Waiting Validation", "info"],
  paid: ["Paid", "success"],
  rejected: ["Rejected", "danger"],
};

export default function OrderCheckPage() {
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get("code") || "");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileError, setFileError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  const search = async (value) => {
    setError("");
    setNotice("");
    setOrder(null);
    setFile(null);
    setPreview("");
    if (!value.trim()) return;
    setLoading(true);
    try {
      setOrder(await getOrderByCode(value));
    } catch (e) {
      setError(e.response?.status === 404 ? "Kode pesanan tidak ditemukan. Periksa kembali kodenya." : getRequestErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.get("code")) search(params.get("code"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    setFileError("");
    setFile(null);
    setPreview("");
    if (!f) return;
    if (!["image/jpeg", "image/png"].includes(f.type)) {
      setFileError("Gunakan file JPG atau PNG.");
      e.target.value = "";
      return;
    }
    if (f.size > 2 * 1024 * 1024) {
      setFileError("Ukuran gambar maksimal 2 MB.");
      e.target.value = "";
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const upload = async () => {
    if (!file) {
      setFileError("Pilih bukti pembayaran terlebih dahulu.");
      return;
    }
    setUploading(true);
    setFileError("");
    try {
      setOrder(await uploadProof(order, file));
      setFile(null);
      setPreview("");
      setNotice("Bukti bayar terkirim. Status menjadi Waiting Validation hingga admin memeriksa.");
    } catch (e) {
      setFileError(getRequestErrorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  const [label, tone] = order ? STATUS[order.status] || [order.status, "neutral"] : [];
  const canUpload = order && ["pending", "rejected"].includes(order.status);

  return (
    <>
      <PublicPageHero title="Cek Pesanan & Unggah Bukti Bayar" description="Masukkan kode pesanan untuk melihat status atau mengunggah bukti bayar." />
      <main className="container fg-page">
        <form className="fg-card fg-check-form" onSubmit={(e) => { e.preventDefault(); search(code); }}>
          <label className="fg-field fg-grow">
            <span>Kode pesanan</span>
            <input placeholder="Contoh: VES-123456" value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
          <button type="submit" className="fg-btn fg-btn-inline" disabled={loading}>{loading ? "Mencari..." : "Cek Pesanan"}</button>
        </form>

        {error && <p className="data-state data-state-error" role="alert">{error}</p>}

        {order && (
          <section className="fg-card fg-order-result">
            <div className="fg-order-head">
              <div>
                <span className="fg-muted fg-small">Kode pesanan</span>
                <h2 className="fg-gold">{order.order_code}</h2>
              </div>
              <Pill tone={tone}>{label}</Pill>
            </div>

            <div className="fg-kv">
              <p><span>Pembeli</span><strong>{order.buyer_name}</strong></p>
              <p><span>Tanggal pesanan</span><strong>{fmtDate(order.created_at)}</strong></p>
            </div>

            <div className="fg-items">
              {order.items.map((it, i) => (
                <div className="fg-sum" key={i}>
                  <span>
                    <strong>{it.name}</strong>
                    <br /><small className="fg-muted">{it.size ? `Ukuran ${it.size} · ` : ""}{it.quantity} × {rupiah(it.price)}</small>
                  </span>
                  <strong>{rupiah(it.subtotal)}</strong>
                </div>
              ))}
            </div>
            <p className="fg-sum"><span>Subtotal normal</span><strong>{rupiah(order.total_price + order.discount_amount)}</strong></p>
            <p className="fg-sum"><span>Potongan diskon</span><strong>{rupiah(order.discount_amount)}</strong></p>
            <p className="fg-sum fg-sum-total"><span>Total Pembayaran</span><strong className="fg-price">{rupiah(order.total_price)}</strong></p>

            {order.status === "waiting_validation" && (
              <p className="fg-notice">Bukti bayar sudah diunggah. Admin sedang memeriksa pembayaranmu.</p>
            )}
            {order.status === "paid" && (
              <p className="fg-notice fg-notice-ok">
                Pembayaran disetujui{order.payment?.validated_at ? ` · ${fmtDate(order.payment.validated_at)}` : ""}. Kamu bisa mengambil pesanannya di UKM VES dan jangan lupa tunjukkan screenshot tampilan ini beserta kode pesanannya. Terima kasih!
              </p>
            )}
            {order.status === "rejected" && (
              <p className="fg-alert" role="alert">
                Pembayaran ditolak{order.payment?.rejection_reason ? `: ${order.payment.rejection_reason}` : "."} Silakan unggah ulang bukti bayar yang benar.
              </p>
            )}

            {notice && <p className="fg-toast" role="status">✓ {notice}</p>}

            {canUpload && (
              <div className="fg-upload">
                <h3 className="fg-gold">Unggah Bukti Bayar</h3>
                <p className="fg-muted fg-small">Setelah diunggah, status menjadi Waiting Validation hingga admin memeriksa. Format JPG/PNG, maksimal 2 MB.</p>
                <input type="file" accept="image/png,image/jpeg" onChange={pickFile} aria-label="Pilih bukti bayar" />
                {preview && <img src={preview} alt="Preview bukti bayar" className="fg-proof" />}
                {fileError && <p className="fg-alert" role="alert">{fileError}</p>}
                <button type="button" className="fg-btn fg-btn-inline" onClick={upload} disabled={uploading}>
                  {uploading ? "Mengunggah..." : "Unggah Bukti Bayar"}
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}