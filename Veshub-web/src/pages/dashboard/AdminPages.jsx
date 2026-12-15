import { useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import DataState from "../../components/common/DataState";
import Pagination from "../../components/common/Pagination";
import NewsBanner from "../../components/public/NewsBanner";
import useFetch from "../../hooks/useFetch";
import { fmtDate, fmtTime, getEvents, getProducts, resolveImage, rupiah, toWIB } from "../../services/veshub";
import { adminDelete, adminGet, adminPost, adminPut, adminUpload, listOf } from "../../services/dashboard";
import { getRequestErrorMessage, getSession } from "../../services/auth";
import { Notice, useAction } from "./shared";

const Admin = ({ title, children }) => <DashboardLayout role="admin" title={title}>{children}</DashboardLayout>;

function Head({ title, sub, action }) {
  return (
    <div className="va-head">
      <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
      {action}
    </div>
  );
}

function Chips({ options, value, onChange }) {
  return (
    <div className="fg-chips va-chips">
      {options.map(([label, v]) => (
        <button key={v} type="button" className={value === v ? "active" : ""} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  );
}

/** Dialog konfirmasi Figma A02-B / A02-C / A03B. */
function Dialog({ tone = "ok", title, sub, onClose, children }) {
  return (
    <div className="fg-modal-backdrop" onClick={onClose}>
      <div className="va-dialog" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="va-dialog-head">
          <span className={`va-dialog-icon va-${tone}`} aria-hidden="true">{tone === "ok" ? "✓" : "✕"}</span>
          <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

const Rows = ({ rows }) => (
  <dl className="va-kv">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
);

const when = (v) => (v ? `${fmtDate(v)} ${fmtTime(v)}` : "-");
const day = (d) => (d ? fmtDate(`${d} 00:00`) : "-"); // tanggal "YYYY-MM-DD" dari grafik
const dt = (v) => (v ? toWIB(v).slice(0, 16).replace(" ", "T") : "");
const phoneMask = (p) => (p ? `${String(p).slice(0, 4)}xxxx` : "-");
const STATUS_LABEL = { pending: "Pending", approved: "Approved", rejected: "Rejected", waiting_validation: "Waiting Validation", paid: "Paid", open: "Open", closed: "Closed", finished: "Finished" };
const Pill = ({ s }) => <span className={`v-pill v-pill-${s}`}>{STATUS_LABEL[s] || s}</span>;
const Del = ({ onClick }) => <button type="button" className="va-btn va-btn-red" onClick={onClick}>Hapus</button>;
const Edit = ({ onClick }) => <button type="button" className="va-btn va-btn-dark" onClick={onClick}>Edit</button>;

/** Grafik batang sederhana (tanpa library): rows = [{date, value, title}] */
function BarChart({ rows, label, onPick, picked }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const total = rows.reduce((n, r) => n + r.value, 0);
  return (
    <figure className="va-chart" aria-label={`${label}: total ${total}`}>
      <div className="va-chart-bars">
        {rows.map((r) => (
          <button
            key={r.date}
            type="button"
            className={`va-chart-col${picked === r.date ? " picked" : ""}`}
            title={r.title}
            disabled={!onPick}
            onClick={() => onPick?.(r.date)}
          >
            <span className="va-chart-val">{r.value || ""}</span>
            <span className="va-chart-bar" style={{ height: `${(r.value / max) * 100}%` }} />
            <span className="va-chart-day">{Number(r.date.slice(8))}</span>
          </button>
        ))}
      </div>
      <figcaption>{label} · total {total} pesanan · {day(rows[0]?.date)} – {day(rows.at(-1)?.date)}</figcaption>
    </figure>
  );
}

/* ================= A01 DASHBOARD ================= */
export function AdminDashboard() {
  const { data: s, loading, error } = useFetch(() => adminGet("/admin/dashboard"));
  const paid = useFetch(() => adminGet("/admin/orders", { status: "paid" }).then(listOf));
  const [range, setRange] = useState(14);

  return (
    <Admin title="Dashboard Ringkasan">
      <DataState loading={loading} error={error}>
        {s && (
          <>
            <div className="va-stats">
              {[
                ["Anggota Aktif", s.active_members, "Status Approved"],
                ["Merchandise Tayang", s.available_products, "Status Tersedia"],
                ["Total Penjualan", rupiah(s.total_sales), `${s.paid_orders} pesanan Paid`, "green"],
                ["Event Aktif", s.open_events, "Status Open"],
              ].map(([l, v, sub, tone]) => (
                <div className="va-stat" key={l}><span>{l}</span><strong className={tone}>{v}</strong><small>{sub}</small></div>
              ))}
            </div>

            <div className="va-chart-head">
              <h2 className="va-h2">Pembelian Merchandise</h2>
              <Chips value={range} onChange={setRange} options={[["2 Minggu", 14], ["1 Bulan", 30]]} />
            </div>
            <BarChart
              label={`Pesanan per hari, ${range === 14 ? "2 minggu" : "1 bulan"} terakhir`}
              rows={(s.daily_orders || []).slice(-range).map((d) => ({ date: d.date, value: d.total, title: `${day(d.date)}: ${d.total} pesanan (${d.paid} paid)` }))}
            />

            <h2 className="va-h2">Antrean Validasi</h2>
            <div className="va-queue">
              {[
                ["Pendaftaran anggota Pending", s.pending_members, "Validasi Anggota", "/admin/keanggotaan"],
                ["Bukti bayar Waiting Validation", s.pending_orders, "Validasi Pembayaran", "/admin/pesanan"],
                ["Pendaftaran event Pending", s.pending_registrations, "Validasi Event", "/admin/validasi-event"],
              ].map(([l, n, btn, to]) => (
                <article key={l}>
                  <div><p>{l}</p><strong>{n}</strong></div>
                  <Link to={to} className="v-btn v-btn-outline va-queue-btn">{btn}</Link>
                </article>
              ))}
            </div>

            <h2 className="va-h2">Pesanan Paid Terbaru</h2>
            <table className="v-dtable va-table">
              <thead><tr><th>Kode</th><th>Pembeli</th><th>Tipe</th><th>Total</th><th>Divalidasi oleh</th></tr></thead>
              <tbody>
                {(paid.data || []).slice(0, 4).map((o) => (
                  <tr key={o.id}>
                    <td>{o.order_code}</td>
                    <td>{o.buyer_name}</td>
                    <td><span className={o.is_member ? "va-type va-type-member" : "va-type"}>{o.is_member ? "Anggota" : "Pengunjung"}</span></td>
                    <td>{rupiah(o.total_price)}</td>
                    <td>{o.payment?.validated_by || "Admin VES"} · {when(o.payment?.validated_at)}</td>
                  </tr>
                ))}
                {paid.data?.length === 0 && <tr><td colSpan={5} className="va-empty">Belum ada pesanan Paid.</td></tr>}
              </tbody>
            </table>
          </>
        )}
      </DataState>
    </Admin>
  );
}

/* ================= A02 VALIDASI ANGGOTA ================= */
const CAMPUS = /@student\.upnjatim\.ac\.id$/i;
const MEMBER_TABS = ["pending", "approved", "rejected"];

export function AdminMembership() {
  const [status, setStatus] = useState("pending");
  const [tick, setTick] = useState(0);
  const { data, loading, error } = useFetch(
    () => Promise.all(MEMBER_TABS.map((s) => adminGet("/admin/members", { status: s }))),
    [tick]
  );
  const pages = Object.fromEntries(MEMBER_TABS.map((s, i) => [s, data?.[i]]));
  const rows = listOf(pages[status]);
  const [confirm, setConfirm] = useState(null); // { member, action }
  const act = useAction();

  const decide = async () => {
    const { member, action } = confirm;
    if (await act.run(() => adminPost(`/admin/members/${member.id}/${action}`, {}), action === "approve" ? "Anggota disetujui." : "Anggota ditolak.")) {
      setConfirm(null);
      setTick((t) => t + 1);
    }
  };

  return (
    <Admin title="Validasi Pendaftaran Anggota">
      <Head title="Validasi Anggota" sub="Setujui atau tolak pendaftaran anggota baru. Email harus berdomain kampus." />
      <Chips value={status} onChange={setStatus} options={MEMBER_TABS.map((s) => [`${STATUS_LABEL[s]} (${pages[s]?.total ?? 0})`, s])} />
      <Notice error={confirm ? "" : act.error} ok={act.ok} />
      <DataState loading={loading} error={error}>
        <table className="v-dtable va-table">
          <thead><tr><th>Nama</th><th>Email Kampus</th><th>NIM</th><th>Tgl Daftar</th><th>Cek Domain</th><th>Aksi</th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td><strong>{m.name}</strong></td><td>{m.email}</td><td>{m.member_profile?.nim || "-"}</td><td>{fmtDate(m.created_at)}</td>
                <td>{CAMPUS.test(m.email) ? <span className="v-pill v-pill-open">Valid</span> : <span className="v-pill v-pill-rejected">Tidak valid</span>}</td>
                <td className="va-actions">
                  {m.status === "pending" ? (
                    <>
                      <button type="button" className="va-btn va-btn-green" onClick={() => { act.setError(""); setConfirm({ member: m, action: "approve" }); }}>Setujui</button>
                      <button type="button" className="va-btn va-btn-red" onClick={() => { act.setError(""); setConfirm({ member: m, action: "reject" }); }}>Tolak</button>
                    </>
                  ) : <Pill s={m.status} />}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="va-empty">Tidak ada anggota pada filter ini.</td></tr>}
          </tbody>
        </table>
      </DataState>
      <p className="v-callout v-callout-blue">Admin pemvalidasi dan waktu validasi dicatat otomatis (KF-25). Akun Approved dapat login dan mendapat diskon. Akun Rejected tidak dapat login.</p>

      {confirm && (() => {
        const ok = confirm.action === "approve";
        const m = confirm.member;
        return (
          <Dialog
            tone={ok ? "ok" : "bad"}
            title={ok ? "Setujui Pendaftaran Anggota?" : "Tolak Pendaftaran Anggota?"}
            sub={ok ? "Periksa kembali data pendaftar sebelum menyetujui." : "Pendaftar tidak akan bisa login setelah ditolak."}
            onClose={() => setConfirm(null)}
          >
            <Rows rows={[["Nama", m.name], ["Email Kampus", m.email], ["NIM", m.member_profile?.nim || "-"], ["Tgl Daftar", fmtDate(m.created_at)],
              ["Cek Domain", CAMPUS.test(m.email) ? <span className="va-green">Valid</span> : <span className="va-red">Tidak valid</span>]]} />
            <p className={`v-callout ${ok ? "v-callout-green" : "va-callout-red"}`}>
              {ok ? "Akun berubah menjadi Approved: dapat login dan mendapat diskon merchandise otomatis (AB-03)." : "Akun berubah menjadi Rejected: tidak dapat login."}
              <br />Admin pemvalidasi dan waktu validasi dicatat otomatis (KF-25).
            </p>
            <Notice error={act.error} />
            <div className="va-dialog-actions">
              <button type="button" className={`va-btn ${ok ? "va-btn-green" : "va-btn-red"}`} disabled={act.busy} onClick={decide}>{ok ? "Ya, Setujui" : "Ya, Tolak"}</button>
              <button type="button" className="va-btn va-btn-dark" onClick={() => setConfirm(null)}>Batal</button>
            </div>
          </Dialog>
        );
      })()}
    </Admin>
  );
}

/* ================= A03 VALIDASI PEMBAYARAN ================= */
export function AdminOrders() {
  const [tick, setTick] = useState(0);
  const { data, loading, error } = useFetch(() => adminGet("/admin/orders", { status: "waiting_validation" }).then(listOf), [tick]);
  const products = useFetch(getProducts);
  const [selId, setSelId] = useState(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const act = useAction();
  const list = data || [];
  const o = list.find((x) => x.id === selId) || list[0];

  const stockOf = (it) => {
    const p = (products.data || []).find((x) => x.id === it.product_id);
    if (!p) return null;
    return it.size ? p.sizes?.find((s) => s.size === it.size)?.stock ?? 0 : p.total_stock ?? p.stock;
  };

  const decide = async (action) => {
    if (await act.run(
      () => adminPost(`/admin/orders/${o.id}/validate-payment`, { action, reason }),
      action === "approve" ? `Pembayaran ${o.order_code} disetujui, stok berkurang.` : `Pembayaran ${o.order_code} ditolak.`
    )) {
      setRejecting(false);
      setReason("");
      setSelId(null);
      setTick((t) => t + 1);
    }
  };

  return (
    <Admin title="Validasi Pembayaran">
      <Head title="Validasi Pembayaran" sub="Periksa bukti bayar. Stok berkurang otomatis pada ukuran yang dipesan saat disetujui." />
      <Notice error={rejecting ? "" : act.error} ok={act.ok} />
      <DataState loading={loading} error={error}>
        <div className="va-split">
          <table className="v-dtable va-table va-pick">
            <thead><tr><th>Kode</th><th>Pembeli</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id} className={x === o ? "on" : ""} onClick={() => setSelId(x.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setSelId(x.id)}>
                  <td>{x.order_code}</td><td>{x.buyer_name}</td><td>{rupiah(x.total_price)}</td><td><Pill s={x.status} /></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={4} className="va-empty">Tidak ada bukti bayar yang menunggu validasi.</td></tr>}
            </tbody>
          </table>

          {o && (() => {
            const normal = o.total_price + o.discount_amount;
            const checks = o.items.map((it) => ({ it, stock: stockOf(it) }));
            return (
              <aside className="va-card va-order">
                <div className="va-order-head">
                  <h3>Pesanan {o.order_code}</h3>
                  <span className={o.is_member ? "va-type va-type-member" : "va-type"}>{o.is_member ? "Anggota" : "Pengunjung"}</span>
                </div>
                <Rows rows={[["Pembeli", o.buyer_name], ["Tanggal pesanan", fmtDate(o.created_at)]]} />
                <hr />
                <Rows rows={o.items.map((it) => [`${it.name} · ${it.size ? `Ukuran ${it.size}` : "Tanpa ukuran"}`, `${it.quantity} × ${rupiah(it.price)}`])} />
                <hr />
                <Rows rows={[
                  ["Subtotal normal", rupiah(normal)],
                  ...(o.discount_amount > 0 ? [["Potongan diskon anggota", <span className="va-green" key="d">-{rupiah(o.discount_amount)}</span>]] : []),
                  ["Total", <span className="va-total" key="t">{rupiah(o.total_price)}</span>],
                ]} />
                <h4>Bukti Bayar</h4>
                <a href={o.payment?.proof_url} target="_blank" rel="noreferrer" className="va-proof">
                  {o.payment ? <img src={o.payment.proof_url} alt={`Bukti bayar ${o.order_code}`} /> : <span>Belum ada bukti</span>}
                </a>
                <h4>Pemeriksaan Stok (per ukuran)</h4>
                {checks.map(({ it, stock }, i) => {
                  const ok = stock == null || stock >= it.quantity;
                  return (
                    <p key={i} className={ok ? "va-check va-green" : "va-check va-red"}>
                      {it.name}{it.size ? ` ukuran ${it.size}` : ""}: stok {stock ?? "?"}, dipesan {it.quantity} {ok ? "✓" : "✕ stok tidak cukup"}
                    </p>
                  );
                })}
                <div className="va-order-actions">
                  <button type="button" className="va-btn va-btn-green" disabled={act.busy} onClick={() => decide("approve")}>Setujui (Paid + kurangi stok)</button>
                  <button type="button" className="va-btn va-btn-red" disabled={act.busy} onClick={() => { act.setError(""); setRejecting(true); }}>Tolak</button>
                </div>
                <small className="va-note">Tercatat: admin pemvalidasi + waktu validasi (KF-25)</small>
              </aside>
            );
          })()}
        </div>
      </DataState>

      {rejecting && o && (
        <Dialog tone="bad" title="Tolak Pembayaran?" sub={`Pesanan ${o.order_code} · ${o.buyer_name} · ${rupiah(o.total_price)}`} onClose={() => setRejecting(false)}>
          <label className="v-field">
            <span>Alasan penolakan *</span>
            <textarea rows={4} required placeholder="Contoh: nominal transfer tidak sesuai total pesanan." value={reason} onChange={(e) => setReason(e.target.value)} />
            <small className="fg-muted">Alasan ditampilkan ke pembeli pada halaman Cek Pesanan.</small>
          </label>
          <Notice error={act.error} />
          <div className="va-dialog-actions">
            <button type="button" className="va-btn va-btn-red" disabled={act.busy || !reason.trim()} onClick={() => decide("reject")}>Tolak Pembayaran</button>
            <button type="button" className="va-btn va-btn-dark" onClick={() => setRejecting(false)}>Batal</button>
          </div>
        </Dialog>
      )}
    </Admin>
  );
}

/* ================= RIWAYAT TRANSAKSI (revisi) ================= */
const TX_FILTERS = [["Semua", ""], ["Pending", "pending"], ["Waiting Validation", "waiting_validation"], ["Paid", "paid"], ["Rejected", "rejected"]];
const BuyerType = ({ o }) => <span className={o.is_member ? "va-type va-type-member" : "va-type"}>{o.is_member ? "Anggota" : "Pengunjung"}</span>;

export function AdminTransactions() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [tick, setTick] = useState(0);
  const act = useAction();
  const { data, loading, error } = useFetch(
    () => adminGet("/admin/orders", { page, ...(status && { status }), ...(search && { search }), ...(date && { date }) }),
    [status, search, date, page, tick]
  );
  const stats = useFetch(() => adminGet("/admin/dashboard"));
  const rows = listOf(data);

  // Pilih tanggal -> langsung tampilkan pesanan yang sudah di-ACC (Paid) pada tanggal itu
  const pickDate = (d) => { setDate(d); if (d) setStatus("paid"); setPage(1); };

  const confirmPickup = async (o) => {
    if (!window.confirm(`Tandai pesanan ${o.order_code} sudah diambil? Status ini tidak bisa dikembalikan menjadi "Belum".`)) return;
    if (await act.run(() => adminPost(`/admin/orders/${o.id}/pickup`), `Pesanan ${o.order_code} ditandai sudah diambil.`)) setTick((t) => t + 1);
  };

  return (
    <Admin title="Riwayat Transaksi">
      <Head title="Riwayat Transaksi" sub="Semua pesanan merchandise beserta status pembayaran dan validasinya." />
      {stats.data?.daily_orders && (
        <BarChart
          label="Pembelian Paid per hari, 1 bulan terakhir (klik batang untuk melihat pesanannya)"
          onPick={pickDate}
          picked={date}
          rows={stats.data.daily_orders.map((d) => ({ date: d.date, value: d.paid, title: `${day(d.date)}: ${d.paid} pesanan paid · ${rupiah(d.paid_amount)}` }))}
        />
      )}
      <Notice error={act.error} ok={act.ok} />
      <form className="va-tx-filter" onSubmit={(e) => { e.preventDefault(); setSearch(q.trim()); setPage(1); }}>
        <Chips value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={TX_FILTERS} />
        <label className="v-field va-date">
          <span>Tanggal pesanan</span>
          <input type="date" value={date} max={toWIB(new Date().toISOString()).slice(0, 10)} onChange={(e) => pickDate(e.target.value)} />
        </label>
        {date && <button type="button" className="va-btn va-btn-dark va-date-reset" onClick={() => pickDate("")}>Semua tanggal</button>}
        <label className="v-field va-search">
          <span>Cari</span>
          <input type="search" placeholder="Kode pesanan atau nama pembeli, lalu Enter" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </form>
      <DataState loading={loading} error={error}>
        <table className="v-dtable va-table">
          <thead><tr><th>Kode</th><th>Tanggal</th><th>Pembeli</th><th>Tipe</th><th>Total</th><th>Status</th><th>Divalidasi</th><th>Aksi</th><th>Konfirmasi Pengambilan</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td><strong>{o.order_code}</strong></td>
                <td>{when(o.created_at)}</td>
                <td>{o.buyer_name}</td>
                <td><BuyerType o={o} /></td>
                <td>{rupiah(o.total_price)}</td>
                <td><Pill s={o.status} /></td>
                <td>{o.payment?.validated_at ? `${o.payment.validated_by || "Admin VES"} · ${fmtDate(o.payment.validated_at)}` : "-"}</td>
                <td><button type="button" className="va-btn va-btn-dark" onClick={() => setDetail(o)}>Detail</button></td>
                <td>
                  {o.picked_up_at ? (
                    <span className="v-pill v-pill-paid" title={when(o.picked_up_at)}>Sudah diambil · {fmtDate(o.picked_up_at)}</span>
                  ) : o.status === "paid" ? (
                    <button type="button" className="va-btn va-btn-dark" disabled={act.busy} onClick={() => confirmPickup(o)}>Belum · Tandai sudah</button>
                  ) : "-"}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={9} className="va-empty">Tidak ada transaksi pada filter ini.</td></tr>}
          </tbody>
        </table>
        {data && (
          <p className="va-note">
            Menampilkan {rows.length} dari {data.total ?? rows.length} transaksi
            {date && <> pada <strong>{day(date)}</strong>{status === "paid" && " yang sudah di-ACC (Paid)"}</>}.
          </p>
        )}
        {data?.last_page > 1 && <Pagination page={page} totalPages={data.last_page} onChange={setPage} />}
      </DataState>

      {detail && (
        <Dialog tone={detail.status === "rejected" ? "bad" : "ok"} title={`Pesanan ${detail.order_code}`} sub={`Dibuat ${when(detail.created_at)}`} onClose={() => setDetail(null)}>
          <Rows rows={[
            ["Pembeli", detail.buyer_name],
            ["Tipe", <BuyerType key="t" o={detail} />],
            ["Email", detail.buyer_email || "-"],
            ["Nomor HP", detail.buyer_phone || "-"],
            ...detail.items.map((it) => [`${it.name}${it.size ? ` · ${it.size}` : ""}`, `${it.quantity} × ${rupiah(it.price)}`]),
            ...(detail.discount_amount > 0 ? [["Potongan diskon anggota", <span key="d" className="va-green">-{rupiah(detail.discount_amount)}</span>]] : []),
            ["Total", <span key="tt" className="va-total">{rupiah(detail.total_price)}</span>],
            ["Status", <Pill key="s" s={detail.status} />],
            ...(detail.payment?.rejection_reason ? [["Alasan ditolak", detail.payment.rejection_reason]] : []),
            ["Divalidasi", detail.payment?.validated_at ? `${detail.payment.validated_by || "Admin VES"} · ${when(detail.payment.validated_at)}` : "-"],
            ["Pengambilan", detail.picked_up_at ? `Sudah diambil · ${when(detail.picked_up_at)}` : "Belum diambil"],
          ]} />
          {detail.payment?.proof_url && (
            <a href={detail.payment.proof_url} target="_blank" rel="noreferrer" className="va-proof va-proof-sm">
              <img src={detail.payment.proof_url} alt={`Bukti bayar ${detail.order_code}`} />
            </a>
          )}
          <div className="va-dialog-actions"><button type="button" className="va-btn va-btn-dark" onClick={() => setDetail(null)}>Tutup</button></div>
        </Dialog>
      )}
    </Admin>
  );
}

/* ================= A04 VALIDASI EVENT ================= */
export function AdminEventValidation() {
  const events = useFetch(() => adminGet("/admin/events").then(listOf));
  const [eventId, setEventId] = useState("");
  const [type, setType] = useState("participant");
  const [status, setStatus] = useState("");
  const [tick, setTick] = useState(0);
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const pub = useFetch(getEvents, [tick]); // dimuat ulang setelah setujui/tolak agar kuota ikut berubah
  const ev = (events.data || []).find((e) => String(e.id) === String(eventId)) || events.data?.[0];
  const regs = useFetch(
    () => (ev ? adminGet("/admin/registrations", { event_id: ev.id, type, page, ...(status && { status }) }) : Promise.resolve(null)),
    [ev?.id, type, status, page, tick]
  );
  const rows = listOf(regs.data);
  const act = useAction();
  const pubEv = (pub.data || []).find((e) => e.id === ev?.id);
  const filled = pubEv?.participants_count ?? 0;
  const committeeFilled = pubEv?.committee_count ?? 0;
  const committeeTotal = pubEv?.committee_quota ?? ev?.committee_quota ?? 0;
  const slots = pubEv?.committee_slots || ev?.committee_slots || [];

  const decide = async (id, action) => {
    if (await act.run(() => adminPost(`/admin/registrations/${id}/${action}`, {}), action === "approve" ? "Pendaftaran disetujui." : "Pendaftaran ditolak.")) {
      setDetail(null);
      setTick((t) => t + 1);
    }
  };
  const isP = type === "participant";

  return (
    <Admin title={`Validasi Pendaftaran Event - ${isP ? "Peserta" : "Panitia"}`}>
      <Head title="Validasi Pendaftaran Event" sub="Validasi peserta (pengunjung) dan panitia (anggota)." />
      <DataState loading={events.loading} error={events.error}>
        <div className="va-event-top">
          <label className="v-field">
            <span>Event</span>
            <select value={ev?.id ?? ""} onChange={(e) => { setEventId(e.target.value); setPage(1); }}>
              {(events.data || []).map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
            </select>
          </label>
          {ev && (isP ? (
            <div className="va-card va-quota">
              <small>Kuota peserta (Approved)</small>
              <div><strong>{filled} / {ev.quota || "∞"}</strong><span className="v-event-bar"><span style={{ width: `${ev.quota ? Math.min(100, (filled / ev.quota) * 100) : 0}%` }} /></span></div>
            </div>
          ) : (
            <div className="va-card va-quota">
              <small>Kuota panitia (Approved)</small>
              <div><strong>{committeeFilled} / {committeeTotal || "∞"}</strong><span className="v-event-bar"><span style={{ width: `${committeeTotal ? Math.min(100, (committeeFilled / committeeTotal) * 100) : 0}%` }} /></span></div>
              <div className="v-slot-list">
                <small>Kuota per bagian kepanitiaan</small>
                {slots.map((sl) => {
                  const full = sl.quota > 0 && sl.filled >= sl.quota;
                  return (
                    <div className="v-slot-row" key={sl.position}>
                      <div className="v-slot-top"><span>{sl.position}</span><strong className={full ? "full" : ""}>{sl.filled} / {sl.quota || "∞"}{full ? " · Penuh" : ""}</strong></div>
                      <span className="v-event-bar"><span style={{ width: `${sl.quota ? Math.min(100, (sl.filled / sl.quota) * 100) : 0}%` }} /></span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <Chips value={type} onChange={(v) => { setType(v); setPage(1); }} options={[["Peserta (Pengunjung)", "participant"], ["Panitia (Anggota)", "committee"]]} />
        <Chips value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[["Semua status", ""], ["Pending", "pending"], ["Approved", "approved"], ["Rejected", "rejected"]]} />
        <Notice error={act.error} ok={act.ok} />
        <DataState loading={regs.loading} error={regs.error}>
          <table className="v-dtable va-table">
            <thead><tr><th>Nama</th><th>Kontak</th><th>{isP ? "Nama Tim" : "Bagian"}</th><th>Status</th><th>Divalidasi</th><th>Aksi</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.guest_name || r.user?.name}</strong></td>
                  <td>{isP ? `${phoneMask(r.guest_phone)} · ${r.guest_email}` : r.user?.email}</td>
                  <td>{isP ? r.team_name : r.position}</td>
                  <td><Pill s={r.status} /></td>
                  <td>{r.validated_at ? `${r.admin?.name || "Admin VES"} · ${fmtDate(r.validated_at)}` : "-"}</td>
                  <td className="va-actions">
                    {r.status === "pending" && (
                      <>
                        <button type="button" className="va-btn va-btn-green" disabled={act.busy} onClick={() => decide(r.id, "approve")}>Setujui</button>
                        <button type="button" className="va-btn va-btn-red" disabled={act.busy} onClick={() => decide(r.id, "reject")}>Tolak</button>
                      </>
                    )}
                    <button type="button" className="va-btn va-btn-dark" onClick={() => setDetail(r)}>Detail</button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={6} className="va-empty">Belum ada pendaftar.</td></tr>}
            </tbody>
          </table>
          {regs.data && <p className="va-note">Menampilkan {rows.length} dari {regs.data.total ?? rows.length} pendaftar {isP ? "peserta" : "panitia"}.</p>}
          {regs.data?.last_page > 1 && <Pagination page={page} totalPages={regs.data.last_page} onChange={setPage} />}
        </DataState>
      </DataState>
      <p className="v-callout v-callout-blue">Peserta yang disetujui tampil di halaman event publik. Panitia yang disetujui tampil di halaman detail event untuk anggota.</p>

      {detail && (
        <Dialog
          tone={detail.status === "rejected" ? "bad" : "ok"}
          title={detail.registration_type === "participant" ? "Detail Pendaftaran Peserta" : "Detail Pendaftaran Panitia"}
          sub={`${ev?.title} · diajukan ${when(detail.created_at)}`}
          onClose={() => setDetail(null)}
        >
          <Rows rows={detail.registration_type === "participant" ? [
            ["Nama perwakilan", detail.guest_name],
            ["Nama tim", detail.team_name],
            ["Nomor HP", detail.guest_phone],
            ["Email", detail.guest_email],
            ["NPM", detail.guest_npm || "-"],
            ["Program studi", detail.guest_prodi || "-"],
            ["Fakultas", detail.guest_faculty || "-"],
            ["Nick game", detail.game_nick || "-"],
            ["ID game", detail.game_id || "-"],
            ["Status", <Pill key="s" s={detail.status} />],
            ["Divalidasi", detail.validated_at ? `${detail.admin?.name || "Admin VES"} · ${when(detail.validated_at)}` : "-"],
          ] : [
            ["Nama anggota", detail.user?.name],
            ["Email", detail.user?.email],
            ["NIM", detail.user?.member_profile?.nim || "-"],
            ["Nomor HP", detail.user?.member_profile?.phone || "-"],
            ["Fakultas", detail.guest_faculty || "-"],
            ["Program studi", detail.guest_prodi || "-"],
            ["Bagian", detail.position],
            ["Status", <Pill key="s" s={detail.status} />],
            ["Divalidasi", detail.validated_at ? `${detail.admin?.name || "Admin VES"} · ${when(detail.validated_at)}` : "-"],
          ]} />
          <Notice error={act.error} />
          <div className="va-dialog-actions">
            {detail.status === "pending" ? (
              <>
                <button type="button" className="va-btn va-btn-green" disabled={act.busy} onClick={() => decide(detail.id, "approve")}>Setujui</button>
                <button type="button" className="va-btn va-btn-red" disabled={act.busy} onClick={() => decide(detail.id, "reject")}>Tolak</button>
              </>
            ) : <button type="button" className="va-btn va-btn-dark" onClick={() => setDetail(null)}>Tutup</button>}
          </div>
        </Dialog>
      )}
    </Admin>
  );
}

/* ================= FORM HELPER ================= */
/** Pilih file gambar (JPG/PNG ≤ 2 MB), langsung diunggah; onChange menerima URL-nya. */
function ImageUpload({ value, onChange, children }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) return setErr("Gambar harus JPG atau PNG.");
    if (file.size > 2 * 1024 * 1024) return setErr("Ukuran gambar maksimal 2 MB.");
    setErr("");
    setBusy(true);
    try {
      onChange(await adminUpload(file));
    } catch (x) {
      setErr(getRequestErrorMessage(x));
    } finally {
      setBusy(false);
    }
  };
  return (
    <label className="va-upload">
      {children}
      <input type="file" className="va-file" accept="image/png,image/jpeg" onChange={pick} disabled={busy} />
      <span className="va-upload-btn">{busy ? "Mengunggah..." : `${value ? "Ganti" : "Pilih"} Gambar (JPG/PNG ≤ 2 MB)`}</span>
      {err && <small className="va-red" role="alert">{err}</small>}
    </label>
  );
}

/** Satu field form: text / textarea / select / number / datetime-local. */
function Field({ f, form, setForm }) {
  const v = form[f.name] ?? "";
  const set = (e) => setForm({ ...form, [f.name]: e.target.value });
  return (
    <label className={`v-field ${f.wide ? "v-span-2" : ""}`}>
      <span>{f.label}{f.required ? " *" : ""}</span>
      {f.type === "textarea" ? <textarea rows={f.rows || 5} required={f.required} placeholder={f.placeholder} value={v} onChange={set} />
        : f.type === "select" ? <select required={f.required} value={v} onChange={set}>{f.options.map(([l, o]) => <option key={o} value={o}>{l}</option>)}</select>
        : <input type={f.type || "text"} required={f.required} min={f.min} step={f.type === "number" ? "any" : undefined} placeholder={f.placeholder} value={v} onChange={set} />}
      {f.hint && <small className="fg-muted">{f.hint}</small>}
    </label>
  );
}

/** List ↔ form dalam satu halaman (Figma A05/A06/A09: list lalu halaman "Tambah / Ubah"). */
function useEditor(url, fields, toForm) {
  const [editing, setEditing] = useState(null); // null = list, {} = baru, row = ubah
  const [form, setForm] = useState(() => Object.fromEntries(fields.map((f) => [f.name, f.default ?? ""])));
  const [tick, setTick] = useState(0);
  const act = useAction();
  const open = (row) => {
    act.setError(""); act.setOk("");
    setForm(row ? toForm(row) : blank());
    setEditing(row || {});
  };
  const blank = () => Object.fromEntries(fields.map((f) => [f.name, f.default ?? ""]));
  const body = () => Object.fromEntries(fields.map((f) => {
    const v = form[f.name];
    return [f.name, v === "" || v == null ? null : f.type === "number" ? Number(v) : v];
  }));
  const save = async (e, extra) => {
    e.preventDefault();
    const saved = await act.run(() => (editing?.id ? adminPut(`${url}/${editing.id}`, body()) : adminPost(url, body())), "Data tersimpan.");
    if (saved && extra) await act.run(() => extra(saved), "Data tersimpan.");
    if (saved) { setEditing(null); setForm(blank()); setTick((t) => t + 1); }
  };
  const remove = async (row) => {
    if (!window.confirm("Hapus data ini?")) return;
    if (await act.run(() => adminDelete(`${url}/${row.id}`), "Data dihapus.")) setTick((t) => t + 1);
  };
  return { editing, setEditing, form, setForm, open, save, remove, act, tick, reload: () => setTick((t) => t + 1) };
}

function FormActions({ busy, onCancel, label = "Simpan" }) {
  return (
    <div className="va-form-actions">
      <button type="submit" className="btn-primary" disabled={busy}>{busy ? "Menyimpan..." : label}</button>
      <button type="button" className="v-btn v-btn-dark" onClick={onCancel}>Batal</button>
    </div>
  );
}

/* ================= A05 BERITA ================= */
const NEWS_FIELDS = [
  { name: "title", label: "Judul berita", required: true, wide: true },
  { name: "content", label: "Isi berita", type: "textarea", required: true, wide: true, rows: 8, hint: "Pisahkan paragraf dengan baris kosong." },
  { name: "image", label: "Gambar (JPG/PNG, maks. 2 MB)" },
  { name: "published_at", label: "Waktu terbit", type: "datetime-local", hint: "Kosongkan untuk menyimpan sebagai draft." },
];

export function AdminNews() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const ed = useEditor("/admin/news", NEWS_FIELDS, (r) => ({ ...r, published_at: dt(r.published_at) }));
  const { data, loading, error } = useFetch(() => adminGet("/admin/news", { page }), [page, ed.tick]);
  const rows = listOf(data).filter((n) => n.title.toLowerCase().includes(q.toLowerCase()));

  if (ed.editing) {
    const isNew = !ed.editing.id;
    return (
      <Admin title="Tambah / Ubah Berita">
        <Head title={isNew ? "Tambah Berita" : "Ubah Berita"} sub="Perbarui judul, konten, gambar, dan waktu terbit." />
        <form className="va-card va-form v-order-grid" onSubmit={ed.save}>
          {NEWS_FIELDS.slice(0, 2).map((f) => <Field key={f.name} f={f} form={ed.form} setForm={ed.setForm} />)}
          <div className="v-field">
            <span>{NEWS_FIELDS[2].label}</span>
            <ImageUpload value={ed.form.image} onChange={(url) => ed.setForm({ ...ed.form, image: url })}>
              <div className="va-drop">
                <NewsBanner item={{ ...ed.editing, title: ed.form.title || "Judul berita", content: ed.form.content, image: ed.form.image }} linked={false} />
              </div>
            </ImageUpload>
          </div>
          <Field f={NEWS_FIELDS[3]} form={ed.form} setForm={ed.setForm} />
          <div className="v-span-2"><Notice error={ed.act.error} /><FormActions busy={ed.act.busy} onCancel={() => ed.setEditing(null)} /></div>
        </form>
      </Admin>
    );
  }

  return (
    <Admin title="Kelola Berita">
      <Head title="Kelola Berita" sub="Tambah, ubah, dan hapus berita organisasi." action={<button type="button" className="btn-primary va-add" onClick={() => ed.open(null)}>+ Tambah Berita</button>} />
      <label className="v-field va-search"><span>Cari</span><input placeholder="Cari judul berita..." value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <Notice error={ed.act.error} ok={ed.act.ok} />
      <DataState loading={loading} error={error}>
        <table className="v-dtable va-table">
          <thead><tr><th>Gambar</th><th>Judul</th><th>Penulis</th><th>Terbit</th><th>Aksi</th></tr></thead>
          <tbody>
            {rows.map((n) => (
              <tr key={n.id}>
                <td><span className="va-thumb-news"><NewsBanner item={n} linked={false} /></span></td>
                <td>{n.title}</td>
                <td>{n.user?.name || "Admin VES"}</td>
                <td>{n.published_at ? `${fmtDate(n.published_at)} ${fmtTime(n.published_at)}` : (
                  <button type="button" className="va-btn va-btn-dark" onClick={async () => { if (await ed.act.run(() => adminPost(`/admin/news/${n.id}/publish`, {}), "Berita diterbitkan.")) ed.reload(); }}>Draft · Terbitkan</button>
                )}</td>
                <td className="va-actions"><Edit onClick={() => ed.open(n)} /><Del onClick={() => ed.remove(n)} /></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="va-empty">Tidak ada berita.</td></tr>}
          </tbody>
        </table>
        {data?.last_page > 1 && <Pagination page={page} totalPages={data.last_page} onChange={setPage} />}
      </DataState>
    </Admin>
  );
}

/* ================= A06 AGENDA / EVENT ================= */
const EVENT_FIELDS = [
  { name: "title", label: "Judul event", required: true, wide: true },
  { name: "description", label: "Deskripsi & aturan", type: "textarea", required: true, wide: true, rows: 8, hint: "Baris yang diawali \"-\" tampil sebagai daftar aturan." },
  { name: "location", label: "Lokasi / platform" },
  { name: "event_date", label: "Waktu pelaksanaan", type: "datetime-local" },
  { name: "registration_deadline", label: "Batas pendaftaran", type: "datetime-local", hint: "Pendaftaran otomatis ditutup setelah batas ini (AB-05)." },
  { name: "quota", label: "Kuota peserta", type: "number", min: 0, default: 0, hint: "Hanya berlaku untuk peserta. 0 = tanpa batas." },
  { name: "status", label: "Status", type: "select", default: "open", options: [["Open", "open"], ["Closed", "closed"], ["Finished", "finished"]] },
];

/** Kuota panitia: total + per bagian kepanitiaan. 0 = tanpa batas. */
const COMMITTEE_FIELDS = [
  { name: "committee_quota", label: "Kuota panitia (total)", type: "number", min: 0, default: 0, hint: "0 = tanpa batas." },
  { name: "committee_quota_acara", label: "Kuota bagian Acara", type: "number", min: 0, default: 0 },
  { name: "committee_quota_pdd", label: "Kuota bagian PDD", type: "number", min: 0, default: 0 },
  { name: "committee_quota_humas", label: "Kuota bagian Humas", type: "number", min: 0, default: 0 },
  { name: "committee_quota_perlengkapan", label: "Kuota bagian Perlengkapan", type: "number", min: 0, default: 0 },
];
const EVENT_FORM_FIELDS = [...EVENT_FIELDS, ...COMMITTEE_FIELDS];

/** committee_slots dari API -> field form (committee_quota_acara, dan seterusnya) */
const committeeToForm = (r) =>
  Object.fromEntries((r.committee_slots || []).map((sl) => [`committee_quota_${sl.position.toLowerCase()}`, sl.quota]));

export function AdminEvents() {
  const ed = useEditor("/admin/events", EVENT_FORM_FIELDS, (r) => ({ ...r, event_date: dt(r.event_date), registration_deadline: dt(r.registration_deadline), ...committeeToForm(r) }));
  const { data, loading, error } = useFetch(() => adminGet("/admin/events").then(listOf), [ed.tick]);
  const pub = useFetch(getEvents, [ed.tick]);
  const countOf = (id) => (pub.data || []).find((e) => e.id === id)?.participants_count ?? 0;
  const committeeOf = (id) => (pub.data || []).find((e) => e.id === id)?.committee_count ?? 0;

  if (ed.editing) {
    return (
      <Admin title="Tambah / Ubah Event">
        <Head title={ed.editing.id ? "Ubah Event" : "Tambah Event"} sub="Lengkapi data event atau turnamen." />
        <form className="va-card va-form va-grid-event" onSubmit={ed.save}>
          {EVENT_FIELDS.map((f) => <Field key={f.name} f={f} form={ed.form} setForm={ed.setForm} />)}
          <div className="va-committee-box">
            <h3>Kuota Panitia</h3>
            <p>Kuota dihitung dari panitia yang disetujui (Approved). Total kuota panitia berlaku untuk seluruh bagian kepanitiaan; isi 0 untuk tanpa batas.</p>
            <div className="va-committee-grid">
              {COMMITTEE_FIELDS.map((f) => <Field key={f.name} f={f} form={ed.form} setForm={ed.setForm} />)}
            </div>
          </div>
          <div className="va-span-all"><Notice error={ed.act.error} /><FormActions busy={ed.act.busy} onCancel={() => ed.setEditing(null)} /></div>
        </form>
      </Admin>
    );
  }

  return (
    <Admin title="Kelola Agenda / Event">
      <Head title="Kelola Agenda / Event" sub="Atur event, batas pendaftaran, kuota peserta dan panitia, serta status." action={<button type="button" className="btn-primary va-add" onClick={() => ed.open(null)}>+ Tambah Event</button>} />
      <Notice error={ed.act.error} ok={ed.act.ok} />
      <DataState loading={loading} error={error}>
        <table className="v-dtable va-table">
          <thead><tr><th>Judul</th><th>Lokasi</th><th>Tanggal</th><th>Batas Daftar</th><th>Peserta / Kuota</th><th>Panitia / Kuota</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            {(data || []).map((e) => (
              <tr key={e.id}>
                <td><strong>{e.title}</strong></td><td>{e.location || "-"}</td><td>{fmtDate(e.event_date)}</td><td>{fmtDate(e.registration_deadline)}</td>
                <td>{countOf(e.id)}/{e.quota || "∞"}</td><td>{committeeOf(e.id)}/{e.committee_quota || "∞"}</td><td><Pill s={e.status} /></td>
                <td className="va-actions"><Edit onClick={() => ed.open(e)} /><Del onClick={() => ed.remove(e)} /></td>
              </tr>
            ))}
            {data?.length === 0 && <tr><td colSpan={8} className="va-empty">Belum ada event.</td></tr>}
          </tbody>
        </table>
      </DataState>
    </Admin>
  );
}

/* ================= A07 DIVISI ================= */
const DIV_FIELDS = [
  { name: "name", label: "Nama divisi", required: true, placeholder: "Nama divisi" },
  { name: "description", label: "Deskripsi & tugas", type: "textarea", required: true, rows: 4, placeholder: "Deskripsi divisi..." },
];

export function AdminDivisions() {
  const ed = useEditor("/admin/divisions", DIV_FIELDS, (r) => ({ name: r.name, description: r.description }));
  const { data, loading, error } = useFetch(() => adminGet("/admin/divisions").then(listOf), [ed.tick]);
  const editing = ed.editing || {}; // tanpa baris terpilih = form "Tambah Divisi"

  return (
    <Admin title="Kelola Divisi">
      <Head title="Kelola Divisi" sub="Tambah, ubah, dan hapus divisi organisasi." />
      <Notice ok={ed.act.ok} />
      <div className="va-split va-split-div">
        <DataState loading={loading} error={error}>
          <table className="v-dtable va-table">
            <thead><tr><th>Nama</th><th>Deskripsi</th><th>Anggota</th><th>Aksi</th></tr></thead>
            <tbody>
              {(data || []).map((d) => (
                <tr key={d.id} className={editing.id === d.id ? "on" : ""}>
                  <td><strong>{d.name}</strong></td><td className="va-desc">{d.description}</td><td>{d.members_count ?? 0}</td>
                  <td className="va-actions va-stack"><Edit onClick={() => ed.open(d)} /><Del onClick={() => ed.remove(d)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataState>
        <form className="va-card va-side-form" onSubmit={ed.save}>
          <h3>{editing.id ? "Ubah Divisi" : "Tambah Divisi"}</h3>
          {DIV_FIELDS.map((f) => <Field key={f.name} f={f} form={ed.form} setForm={ed.setForm} />)}
          <Notice error={ed.act.error} />
          <button type="submit" className="btn-primary va-block" disabled={ed.act.busy}>Simpan Divisi</button>
          {editing.id && <button type="button" className="v-btn v-btn-dark va-block" onClick={() => ed.open(null)}>Batal</button>}
        </form>
      </div>
    </Admin>
  );
}

/* ================= A08 PROFIL ORGANISASI ================= */
export function AdminOrganization() {
  const { data, loading, error } = useFetch(() => adminGet("/admin/organization"));
  const [form, setForm] = useState(null);
  const [savedAt, setSavedAt] = useState(null);
  const act = useAction();
  const cur = form || data || {};
  const set = (k) => (e) => setForm({ ...cur, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const r = await act.run(() => adminPut("/admin/organization", { vision: cur.vision, mission: cur.mission, history: cur.history, achievements: cur.achievements, contact: cur.contact }), "Profil organisasi diperbarui.");
    if (r) setSavedAt(r.updated_at || new Date().toISOString());
  };

  return (
    <Admin title="Kelola Profil Organisasi">
      <Head title="Profil Organisasi" sub="Konten ini tampil di halaman Tentang (publik)." />
      <DataState loading={loading} error={error}>
        <form className="va-card va-form v-order-grid" onSubmit={submit}>
          <label className="v-field"><span>Visi</span><textarea rows={4} value={cur.vision || ""} onChange={set("vision")} /></label>
          <label className="v-field"><span>Misi</span><textarea rows={6} value={cur.mission || ""} onChange={set("mission")} /><small className="fg-muted">Satu poin per baris.</small></label>
          <label className="v-field v-span-2"><span>Sejarah singkat</span><textarea rows={4} value={cur.history || ""} onChange={set("history")} /></label>
          <label className="v-field v-span-2"><span>Pencapaian</span><textarea rows={4} value={cur.achievements || ""} onChange={set("achievements")} /><small className="fg-muted">Satu per baris, format: Judul|Deskripsi.</small></label>
          <label className="v-field"><span>Kontak resmi</span><input value={cur.contact || ""} onChange={set("contact")} /><small className="fg-muted">Satu kolom kontak, tampil di halaman Tentang dan footer.</small></label>
          <div className="v-span-2">
            <Notice error={act.error} ok={act.ok} />
            <button type="submit" className="btn-primary va-save" disabled={act.busy}>{act.busy ? "Menyimpan..." : "Simpan Profil"}</button>
            {(savedAt || cur.updated_at) && <p className="va-note">Terakhir diubah · {fmtDate(savedAt || cur.updated_at)}</p>}
          </div>
        </form>
      </DataState>
    </Admin>
  );
}

/* ================= A09 PRODUK & DISKON ================= */
const SIZED = ["jersey", "t-shirt"];
const CAT = { jersey: "Jersey", "t-shirt": "T-Shirt", lanyard: "Lanyard", keychain: "Keychain", pin: "Pin", sticker: "Sticker" };
const PRODUCT_FIELDS = [
  { name: "name", label: "Nama produk", required: true, wide: true },
  { name: "description", label: "Deskripsi", type: "textarea", wide: true, rows: 4 },
  { name: "category", label: "Kategori", type: "select", required: true, default: "jersey", options: Object.entries(CAT).map(([v, l]) => [l, v]), hint: "Jersey dan T-Shirt memakai ukuran; kategori lain tanpa ukuran (AB-12)." },
  { name: "type", label: "Jenis produk", default: "fixed" },
  { name: "price", label: "Harga (Rp)", type: "number", required: true, min: 0 },
  { name: "member_discount_percent", label: "Diskon anggota (%)", type: "number", required: true, min: 0, default: 10 },
  { name: "status", label: "Status", type: "select", default: "available", options: [["Tersedia", "available"], ["Sold Out", "sold_out"]] },
  { name: "stock", label: "Stok", type: "number", min: 0, default: 0 },
  { name: "image", label: "Gambar (nama file)" },
];
const F = Object.fromEntries(PRODUCT_FIELDS.map((f) => [f.name, f]));
const stockSum = (p) => (SIZED.includes(p.category) ? (p.sizes || []).reduce((n, s) => n + Number(s.stock || 0), 0) : p.stock);

export function AdminProducts() {
  const ed = useEditor("/admin/products", PRODUCT_FIELDS, (r) => ({ ...r, price: Number(r.price), member_discount_percent: Number(r.member_discount_percent) }));
  const { data, loading, error } = useFetch(() => adminGet("/admin/products").then(listOf), [ed.tick]);
  const [sizes, setSizes] = useState([]);

  const open = (row) => {
    ed.open(row);
    setSizes((row?.sizes || []).map((s) => ({ ...s, length_cm: s.length_cm == null ? "" : Number(s.length_cm), width_cm: s.width_cm == null ? "" : Number(s.width_cm) })));
  };

  if (ed.editing) {
    const f = ed.form;
    const sized = SIZED.includes(f.category);
    const memberP = Math.round(Number(f.price || 0) * (1 - Number(f.member_discount_percent || 0) / 100));
    const img = resolveImage(f.image);
    const setSize = (i, k) => (e) => setSizes(sizes.map((s, j) => (j === i ? { ...s, [k]: e.target.value } : s)));
    const syncSizes = async (saved) => {
      if (!sized) return true;
      const id = saved.id || ed.editing.id;
      const before = ed.editing.sizes || [];
      const val = (s) => ({ size: s.size, length_cm: s.length_cm || null, width_cm: s.width_cm || null, stock: Number(s.stock) || 0 });
      for (const old of before) if (!sizes.some((s) => s.id === old.id)) await adminDelete(`/admin/products/${id}/sizes/${old.id}`);
      for (const s of sizes) {
        if (!s.size) continue;
        if (s.id) await adminPut(`/admin/products/${id}/sizes/${s.id}`, val(s));
        else await adminPost(`/admin/products/${id}/sizes`, val(s));
      }
      return true;
    };

    return (
      <Admin title="Tambah / Ubah Produk">
        <Head title={ed.editing.id ? "Ubah Produk" : "Tambah Produk"} sub="Atur harga, jenis, kategori, ukuran, stok, dan persentase diskon anggota." />
        <form onSubmit={(e) => ed.save(e, syncSizes)}>
          <div className="va-product">
            <div className="va-card va-form va-grid-3">
              <Field f={{ ...F.name, wide: false }} form={f} setForm={ed.setForm} />
              <Field f={{ ...F.description, wide: false }} form={f} setForm={ed.setForm} />
              <div className="va-row-2">
                <Field f={F.category} form={f} setForm={ed.setForm} />
                <div className="v-field">
                  <span>Jenis produk</span>
                  <div className="va-toggle">
                    {[["Stok Tetap", "fixed"], ["Batch (Special Offer)", "batch"]].map(([l, v]) => (
                      <button key={v} type="button" className={f.type === v ? "on" : ""} onClick={() => ed.setForm({ ...f, type: v })}>{l}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="va-row-3">
                <Field f={F.price} form={f} setForm={ed.setForm} />
                <Field f={F.member_discount_percent} form={f} setForm={ed.setForm} />
                <Field f={F.status} form={f} setForm={ed.setForm} />
                {!sized && <Field f={F.stock} form={f} setForm={ed.setForm} />}
              </div>
            </div>

            <aside className="va-card va-img-card">
              <h3>Gambar Produk</h3>
              <ImageUpload value={f.image} onChange={(url) => ed.setForm({ ...f, image: url })}>
                <div className="va-img">{img ? <img src={img} alt={f.name || "Produk"} /> : <span>Belum ada gambar</span>}</div>
              </ImageUpload>
              <small className="fg-muted">Pratinjau harga</small>
              <p className="va-price-normal">Normal: {rupiah(f.price)}</p>
              <p className="va-price-member">Anggota: {rupiah(memberP)} (-{Number(f.member_discount_percent || 0)}%)</p>
            </aside>
          </div>

          {sized && (
            <div className="va-card va-sizes">
              <div className="va-sizes-head">
                <div><h3>Ukuran &amp; Stok per Ukuran</h3><small className="fg-muted">Ukuran bersifat unik per produk (AB-13). Jersey: S–4XL.</small></div>
                <button type="button" className="v-btn v-btn-outline v-btn-sm" onClick={() => setSizes([...sizes, { size: "", length_cm: "", width_cm: "", stock: 0 }])}>+ Tambah Ukuran</button>
              </div>
              <table className="v-dtable va-table va-size-table">
                <thead><tr><th>Ukuran</th><th>Panjang (cm)</th><th>Lebar (cm)</th><th>Stok</th><th /></tr></thead>
                <tbody>
                  {sizes.map((s, i) => (
                    <tr key={s.id || `new-${i}`}>
                      <td><input aria-label="Ukuran" value={s.size} readOnly={!!s.id} onChange={setSize(i, "size")} /></td>
                      <td><input aria-label={`Panjang ${s.size}`} type="number" value={s.length_cm ?? ""} onChange={setSize(i, "length_cm")} /></td>
                      <td><input aria-label={`Lebar ${s.size}`} type="number" value={s.width_cm ?? ""} onChange={setSize(i, "width_cm")} /></td>
                      <td><input aria-label={`Stok ${s.size}`} type="number" min="0" value={s.stock ?? 0} onChange={setSize(i, "stock")} /></td>
                      <td><Del onClick={() => setSizes(sizes.filter((_, j) => j !== i))} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="va-sizes-total"><span>Total stok (otomatis dari semua ukuran)</span><strong>{stockSum({ category: f.category, sizes })} pcs</strong></div>
            </div>
          )}
          <Notice error={ed.act.error} />
          <FormActions busy={ed.act.busy} onCancel={() => ed.setEditing(null)} label="Simpan Produk" />
        </form>
      </Admin>
    );
  }

  return (
    <Admin title="Kelola Produk & Diskon Anggota">
      <Head title="Produk & Diskon" sub="Kelola katalog, stok (per ukuran), jenis, kategori, dan diskon anggota per produk." action={<button type="button" className="btn-primary va-add" onClick={() => open(null)}>+ Tambah Produk</button>} />
      <Notice error={ed.act.error} ok={ed.act.ok} />
      <DataState loading={loading} error={error}>
        <table className="v-dtable va-table">
          <thead><tr><th>Gambar</th><th>Nama</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Jenis</th><th>Diskon Anggota</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            {(data || []).map((p) => (
              <tr key={p.id}>
                <td>{resolveImage(p.image) ? <img className="va-thumb" src={resolveImage(p.image)} alt="" /> : <span className="va-thumb" />}</td>
                <td><strong>{p.name}</strong></td>
                <td>{CAT[p.category]}</td>
                <td>{rupiah(p.price)}</td>
                <td><strong>{stockSum(p)}</strong>{SIZED.includes(p.category) && <small className="va-sub">{(p.sizes || []).length} ukuran</small>}</td>
                <td><span className={p.type === "batch" ? "va-type va-type-member" : "va-type va-type-blue"}>{p.type === "batch" ? "Batch" : "Stok Tetap"}</span></td>
                <td>{Number(p.member_discount_percent)}%</td>
                <td>{p.status === "available" ? <span className="v-pill v-pill-open">Tersedia</span> : <span className="v-pill v-pill-rejected">Sold Out</span>}</td>
                <td className="va-actions"><Edit onClick={() => open(p)} /><Del onClick={() => ed.remove(p)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </DataState>
    </Admin>
  );
}

/* ================= KELOLA AKUN (revisi) ================= */
const ROLE_FILTERS = [["Semua", ""], ["Anggota", "member"], ["Admin", "admin"]];

export function AdminAccounts() {
  const me = getSession()?.user;
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [tick, setTick] = useState(0);
  const [modal, setModal] = useState(null); // { mode: create|edit|reset, user }
  const [form, setForm] = useState({});
  const act = useAction();
  const { data, loading, error } = useFetch(
    () => adminGet("/admin/accounts", { page, ...(role && { role }), ...(search && { search }) }),
    [role, search, page, tick]
  );
  const rows = listOf(data);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const open = (mode, user) => {
    act.setError(""); act.setOk("");
    setForm(mode === "edit"
      ? { name: user.name, email: user.email, status: user.status, nim: user.member_profile?.nim || "", phone: user.member_profile?.phone || "" }
      : { name: "", email: "", password: "", confirm: "" });
    setModal({ mode, user });
  };

  const submit = async (e) => {
    e.preventDefault();
    const { mode, user } = modal;
    if (mode !== "edit" && form.password !== form.confirm) return act.setError("Konfirmasi password tidak sama.");
    const ok = await act.run(
      () => mode === "create" ? adminPost("/admin/accounts", { name: form.name, email: form.email, password: form.password })
        : mode === "edit" ? adminPut(`/admin/accounts/${user.id}`, { name: form.name, email: form.email, status: form.status, nim: form.nim || null, phone: form.phone || null })
        : adminPost(`/admin/accounts/${user.id}/reset-password`, { password: form.password }),
      mode === "create" ? "Akun admin ditambahkan." : mode === "edit" ? "Akun diperbarui." : `Password ${user.name} berhasil direset.`
    );
    if (ok) { setModal(null); setTick((t) => t + 1); }
  };

  const remove = async (u) => {
    if (!window.confirm(`Hapus akun ${u.name} (${u.email})? Tindakan ini tidak bisa dibatalkan.`)) return;
    if (await act.run(() => adminDelete(`/admin/accounts/${u.id}`), "Akun dihapus.")) setTick((t) => t + 1);
  };

  const title = modal && { create: "Tambah Akun Admin", edit: `Ubah Akun ${modal.user?.name}`, reset: `Reset Password ${modal.user?.name}` }[modal.mode];

  return (
    <Admin title="Kelola Akun">
      <Head title="Kelola Akun" sub="Kelola akun anggota dan admin: ubah data, status, reset password, atau hapus." action={<button type="button" className="btn-primary va-add" onClick={() => open("create")}>+ Tambah Admin</button>} />
      <form className="va-tx-filter" onSubmit={(e) => { e.preventDefault(); setSearch(q.trim()); setPage(1); }}>
        <Chips value={role} onChange={(v) => { setRole(v); setPage(1); }} options={ROLE_FILTERS} />
        <label className="v-field va-search">
          <span>Cari</span>
          <input type="search" placeholder="Nama atau email, lalu Enter" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </form>
      <Notice error={modal ? "" : act.error} ok={act.ok} />
      <DataState loading={loading} error={error}>
        <table className="v-dtable va-table">
          <thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>NIM</th><th>Nomor HP</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.name}</strong>{u.id === me?.id && <small className="va-sub">(akun kamu)</small>}</td>
                <td>{u.email}</td>
                <td><span className={u.role === "admin" ? "va-type va-type-member" : "va-type va-type-blue"}>{u.role === "admin" ? "Admin" : "Anggota"}</span></td>
                <td>{u.member_profile?.nim || "-"}</td>
                <td>{u.member_profile?.phone || "-"}</td>
                <td><Pill s={u.status} /></td>
                <td className="va-actions">
                  <Edit onClick={() => open("edit", u)} />
                  <button type="button" className="va-btn va-btn-dark" onClick={() => open("reset", u)}>Reset Password</button>
                  {u.id !== me?.id && <Del onClick={() => remove(u)} />}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7} className="va-empty">Tidak ada akun pada filter ini.</td></tr>}
          </tbody>
        </table>
        {data && <p className="va-note">Menampilkan {rows.length} dari {data.total ?? rows.length} akun.</p>}
        {data?.last_page > 1 && <Pagination page={page} totalPages={data.last_page} onChange={setPage} />}
      </DataState>

      {modal && (
        <Dialog title={title} sub={modal.mode === "create" ? "Akun admin langsung aktif (Approved)." : modal.user?.email} onClose={() => setModal(null)}>
          <form onSubmit={submit}>
            {modal.mode !== "reset" && (
              <>
                <label className="v-field"><span>Nama *</span><input required maxLength={100} value={form.name} onChange={set("name")} /></label>
                <label className="v-field"><span>Email *</span><input required type="email" maxLength={100} value={form.email} onChange={set("email")} /></label>
              </>
            )}
            {modal.mode === "edit" && (
              <>
                <label className="v-field">
                  <span>Status</span>
                  <select value={form.status} onChange={set("status")}>
                    <option value="approved">Approved (aktif)</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected (tidak bisa login)</option>
                  </select>
                </label>
                {modal.user.role === "member" && (
                  <div className="v-order-grid">
                    <label className="v-field"><span>NIM</span><input maxLength={20} value={form.nim} onChange={set("nim")} /></label>
                    <label className="v-field"><span>Nomor HP</span><input type="tel" maxLength={20} value={form.phone} onChange={set("phone")} /></label>
                  </div>
                )}
              </>
            )}
            {modal.mode !== "edit" && (
              <>
                <label className="v-field"><span>{modal.mode === "reset" ? "Password baru *" : "Password *"}</span><input required type="password" minLength={8} autoComplete="new-password" placeholder="Minimal 8 karakter" value={form.password} onChange={set("password")} /></label>
                <label className="v-field"><span>Konfirmasi password *</span><input required type="password" minLength={8} autoComplete="new-password" value={form.confirm} onChange={set("confirm")} /></label>
              </>
            )}
            <Notice error={act.error} />
            <div className="va-dialog-actions">
              <button type="submit" className="va-btn va-btn-green" disabled={act.busy}>{act.busy ? "Menyimpan..." : "Simpan"}</button>
              <button type="button" className="va-btn va-btn-dark" onClick={() => setModal(null)}>Batal</button>
            </div>
          </form>
        </Dialog>
      )}
    </Admin>
  );
}
