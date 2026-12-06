import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PublicPageHero from "../../components/common/PublicPageHero";
import { OrderSummaryCard, PaymentPanel } from "../../components/public/OrderPanels";
import { getRequestErrorMessage } from "../../services/auth";
import { getOrderByCode } from "../../services/veshub";

export default function OrderCheckPage() {
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get("code") || "");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const search = async (value) => {
    setError("");
    setOrder(null);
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

  return (
    <>
      <PublicPageHero title="Cek Pesanan & Unggah Bukti Bayar" description="Masukkan kode pesanan untuk melihat status atau mengunggah bukti bayar." />
      <main className="container fg-page">
        <form className="fg-card v-check-form" onSubmit={(e) => { e.preventDefault(); search(code); }}>
          <label className="v-field">
            <span>Kode pesanan</span>
            <input value={code} onChange={(e) => setCode(e.target.value)} aria-label="Kode pesanan" />
          </label>
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? "Mencari..." : "Cek Pesanan"}</button>
        </form>

        {error && <p className="v-order-alert" role="alert">{error}</p>}

        {order && (
          <div className="v-check-layout">
            <OrderSummaryCard order={order} title={`Pesanan ${order.order_code}`} />
            <PaymentPanel order={order} onUploaded={setOrder} />
          </div>
        )}
      </main>
    </>
  );
}
