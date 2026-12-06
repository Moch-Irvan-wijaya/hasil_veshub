import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import DataState from "../../components/common/DataState";
import useFetch from "../../hooks/useFetch";
import { fmtDate, fmtTime, rupiah } from "../../services/veshub";
import { adminDelete, adminGet, adminPost, adminPut, listOf } from "../../services/dashboard";
import { Modal, Notice, ORDER_STATUS, REG_STATUS, StatusPill, useAction } from "./shared";

const Admin = ({ children }) => <DashboardLayout role="admin">{children}</DashboardLayout>;

function Chips({ options, value, onChange }) {
  return (
    <div className="fg-chips">
      {options.map(([label, v]) => (
        <button key={v} type="button" className={value === v ? "active" : ""} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  );
}

/* ================= DASHBOARD ================= */
export function AdminDashboard() {
  const { data: s, loading, error } = useFetch(() => adminGet("/admin/dashboard"));
  const cards = s && [
    [s.active_members, "Anggota aktif"],
    [s.available_products, "Produk tersedia"],
    [s.paid_orders, "Pesanan Paid"],
    [rupiah(s.total_sales), "Total penjualan"],
    [s.open_events, "Event dibuka"],
  ];
  const todo = s && [
    [s.pending_orders, "Pembayaran menunggu validasi", "/admin/pesanan"],
    [s.pending_registrations, "Pendaftaran event menunggu", "/admin/event"],
    [s.pending_members, "Anggota menunggu persetujuan", "/admin/keanggotaan"],
  ];

  return (
    <Admin>
      <DataState loading={loading} error={error}>
        {s && (
          <>
            <div className="fg-stats fg-stats-5">
              {cards.map(([v, l]) => <div className="fg-stat" key={l}><strong>{v}</strong><span>{l}</span></div>)}
            </div>
            <h2 className="fg-section-title">Perlu Ditindaklanjuti</h2>
            <div className="fg-grid-3">
              {todo.map(([n, l, to]) => (
                <article className="fg-card" key={l}>
                  <strong className="fg-price fg-price-lg">{n}</strong>
                  <p className="fg-muted">{l}</p>
                  <Link className="fg-link" to={to}>Buka →</Link>
                </article>
              ))}
            </div>
          </>
        )}
      </DataState>
    </Admin>
  );
}

/* ================= PESANAN ================= */
export function AdminOrders() {
  const [status, setStatus] = useState("waiting_validation");
  const [tick, setTick] = useState(0);
  const { data, loading, error } = useFetch(
    () => adminGet("/admin/orders", status ? { status } : {}).then(listOf),
    [status, tick]
  );
  const [rejectId, setRejectId] = useState(null);
  const [reason, setReason] = useState("");
  const act = useAction();

  const decide = async (id, action) => {
    const ok = await act.run(
      () => adminPost(`/admin/orders/${id}/validate-payment`, { action, reason }),
      action === "approve" ? "Pembayaran disetujui, stok berkurang." : "Pembayaran ditolak."
    );
    if (ok) {
      setRejectId(null);
      setReason("");
      setTick((t) => t + 1);
    }
  };

  return (
    <Admin>
      <h2 className="fg-section-title">Validasi Pembayaran</h2>
      <Chips
        value={status}
        onChange={(v) => { setStatus(v); act.setError(""); act.setOk(""); }}
        options={[["Waiting Validation", "waiting_validation"], ["Pending", "pending"], ["Paid", "paid"], ["Rejected", "rejected"], ["Semua", ""]]}
      />
      <Notice error={act.error} ok={act.ok} />
      <DataState loading={loading} error={error}>
        <div className="fg-card fg-table-wrap">
          <table className="fg-table">
            <thead><tr><th>Kode</th><th>Pembeli</th><th>Item</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {(data || []).map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.order_code}</strong><br /><small className="fg-muted">{fmtDate(o.created_at)}</small></td>
                  <td>{o.buyer_name}<br /><small className="fg-muted">{o.buyer_email} · {o.buyer_phone || "-"}</small></td>
                  <td>{o.items.map((it, i) => <div key={i}>{it.name}{it.size ? ` (${it.size})` : ""} ×{it.quantity}</div>)}</td>
                  <td>{rupiah(o.total_price)}</td>
                  <td><StatusPill map={ORDER_STATUS} value={o.status} />{o.payment?.rejection_reason && <><br /><small className="fg-muted">{o.payment.rejection_reason}</small></>}</td>
                  <td className="fg-actions-cell">
                    {o.payment && <a className="fg-link" href={o.payment.proof_url} target="_blank" rel="noreferrer">Lihat bukti</a>}
                    {o.status === "waiting_validation" && (rejectId === o.id ? (
                      <>
                        <input className="fg-mini-input" placeholder="Alasan penolakan" aria-label="Alasan penolakan" value={reason} onChange={(e) => setReason(e.target.value)} />
                        <button type="button" className="fg-btn fg-btn-danger fg-btn-sm" disabled={act.busy} onClick={() => decide(o.id, "reject")}>Kirim Tolak</button>
                        <button type="button" className="fg-link" onClick={() => setRejectId(null)}>Batal</button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="fg-btn fg-btn-sm" disabled={act.busy} onClick={() => decide(o.id, "approve")}>Setujui</button>
                        <button type="button" className="fg-btn fg-btn-ghost fg-btn-sm" onClick={() => { setRejectId(o.id); setReason(""); }}>Tolak</button>
                      </>
                    ))}
                  </td>
                </tr>
              ))}
              {(data || []).length === 0 && <tr><td colSpan={6} className="fg-muted">Tidak ada pesanan pada filter ini.</td></tr>}
            </tbody>
          </table>
        </div>
      </DataState>
    </Admin>
  );
}

/* ================= CRUD GENERIK ================= */
function Crud({ title, url, columns, fields, toForm, rowActions, hint }) {
  const [tick, setTick] = useState(0);
  const reload = () => setTick((t) => t + 1);
  const { data, loading, error } = useFetch(() => adminGet(url).then(listOf), [url, tick]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const act = useAction();

  const blank = () => Object.fromEntries(fields.map((f) => [f.name, f.default ?? ""]));
  const open = (row) => { setForm(row ? toForm(row) : blank()); act.setError(""); act.setOk(""); setModal({ row }); };

  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(
      fields.map((f) => {
        const v = form[f.name];
        return [f.name, v === "" || v == null ? null : f.type === "number" ? Number(v) : v];
      })
    );
    const ok = await act.run(() => (modal.row ? adminPut(`${url}/${modal.row.id}`, body) : adminPost(url, body)), "Data tersimpan.");
    if (ok) { setModal(null); reload(); }
  };
  const remove = async (row) => {
    if (!window.confirm("Hapus data ini?")) return;
    if (await act.run(() => adminDelete(`${url}/${row.id}`), "Data dihapus.")) reload();
  };
  const doAction = async (fn, msg) => { if (await act.run(fn, msg)) reload(); };

  return (
    <>
      <div className="fg-toolbar">
        <h2 className="fg-section-title">{title}</h2>
        <button type="button" className="fg-btn fg-btn-inline" onClick={() => open(null)}>+ Tambah</button>
      </div>
      {hint && <p className="fg-muted fg-small">{hint}</p>}
      <Notice error={modal ? "" : act.error} ok={act.ok} />
      <DataState loading={loading} error={error}>
        <div className="fg-card fg-table-wrap">
          <table className="fg-table">
            <thead><tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}<th>Aksi</th></tr></thead>
            <tbody>
              {(data || []).map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => <td key={c.label}>{c.render(row)}</td>)}
                  <td className="fg-actions-cell">
                    {rowActions?.(row, { doAction, reload, open })}
                    <button type="button" className="fg-btn fg-btn-ghost fg-btn-sm" onClick={() => open(row)}>Ubah</button>
                    <button type="button" className="fg-btn fg-btn-danger fg-btn-sm" onClick={() => remove(row)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {(data || []).length === 0 && <tr><td colSpan={columns.length + 1} className="fg-muted">Belum ada data.</td></tr>}
            </tbody>
          </table>
        </div>
      </DataState>

      {modal && (
        <Modal title={`${modal.row ? "Ubah" : "Tambah"} ${title}`} onClose={() => setModal(null)}>
          <form className="fg-form-grid" onSubmit={submit}>
            {fields.map((f) => (
              <label className={`fg-field ${f.wide ? "fg-span-2" : ""}`} key={f.name}>
                <span>{f.label}{f.required ? " *" : ""}</span>
                {f.type === "textarea" ? (
                  <textarea rows={4} required={f.required} value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                ) : f.type === "select" ? (
                  <select required={f.required} value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}>
                    {f.options.map(([l, v]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                ) : (
                  <input type={f.type || "text"} required={f.required} step={f.type === "number" ? "any" : undefined} placeholder={f.placeholder} value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                )}
              </label>
            ))}
            <div className="fg-span-2"><Notice error={act.error} /></div>
            <div className="fg-span-2 fg-actions">
              <button type="submit" className="fg-btn fg-btn-inline" disabled={act.busy}>{act.busy ? "Menyimpan..." : "Simpan"}</button>
              <button type="button" className="fg-btn fg-btn-ghost fg-btn-inline" onClick={() => setModal(null)}>Batal</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

const dt = (v) => (v ? String(v).slice(0, 16) : "");

/* ================= EVENT & PANITIA ================= */
const EVENT_FIELDS = [
  { name: "title", label: "Judul event", required: true, wide: true },
  { name: "description", label: "Deskripsi", type: "textarea", wide: true },
  { name: "location", label: "Lokasi" },
  { name: "quota", label: "Kuota peserta (0 = tanpa batas)", type: "number", default: 0 },
  { name: "event_date", label: "Tanggal & jam event", type: "datetime-local" },
  { name: "registration_deadline", label: "Batas pendaftaran", type: "datetime-local" },
  { name: "status", label: "Status", type: "select", default: "open", options: [["Open", "open"], ["Closed", "closed"], ["Finished", "finished"]] },
];

function Registrations() {
  const [status, setStatus] = useState("pending");
  const [type, setType] = useState("");
  const [tick, setTick] = useState(0);
  const { data, loading, error } = useFetch(
    () => adminGet("/admin/registrations", { ...(status && { status }), ...(type && { type }) }).then(listOf),
    [status, type, tick]
  );
  const act = useAction();
  const decide = async (id, action) => {
    if (await act.run(() => adminPost(`/admin/registrations/${id}/${action}`, {}), action === "approve" ? "Pendaftaran disetujui." : "Pendaftaran ditolak.")) setTick((t) => t + 1);
  };

  return (
    <>
      <h2 className="fg-section-title">Validasi Pendaftaran Event</h2>
      <Chips value={status} onChange={setStatus} options={[["Pending", "pending"], ["Approved", "approved"], ["Rejected", "rejected"], ["Semua", ""]]} />
      <Chips value={type} onChange={setType} options={[["Semua tipe", ""], ["Peserta", "participant"], ["Panitia", "committee"]]} />
      <Notice error={act.error} ok={act.ok} />
      <DataState loading={loading} error={error}>
        <div className="fg-card fg-table-wrap">
          <table className="fg-table">
            <thead><tr><th>Event</th><th>Tipe</th><th>Nama</th><th>Detail</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {(data || []).map((r) => (
                <tr key={r.id}>
                  <td>{r.event?.title}</td>
                  <td>{r.registration_type === "participant" ? "Peserta" : "Panitia"}</td>
                  <td>{r.guest_name || r.user?.name}</td>
                  <td>{r.registration_type === "participant" ? <>{r.team_name}<br /><small className="fg-muted">{r.guest_email} · {r.guest_phone}</small></> : r.position}</td>
                  <td><StatusPill map={REG_STATUS} value={r.status} /></td>
                  <td className="fg-actions-cell">
                    {r.status === "pending" && (
                      <>
                        <button type="button" className="fg-btn fg-btn-sm" disabled={act.busy} onClick={() => decide(r.id, "approve")}>Setujui</button>
                        <button type="button" className="fg-btn fg-btn-ghost fg-btn-sm" disabled={act.busy} onClick={() => decide(r.id, "reject")}>Tolak</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {(data || []).length === 0 && <tr><td colSpan={6} className="fg-muted">Tidak ada pendaftaran pada filter ini.</td></tr>}
            </tbody>
          </table>
        </div>
      </DataState>
    </>
  );
}

export function AdminEvents() {
  const [tab, setTab] = useState("registrations");
  return (
    <Admin>
      <Chips value={tab} onChange={setTab} options={[["Validasi Pendaftaran", "registrations"], ["Kelola Event", "events"]]} />
      {tab === "registrations" ? (
        <Registrations />
      ) : (
        <Crud
          title="Event"
          url="/admin/events"
          fields={EVENT_FIELDS}
          toForm={(r) => ({ ...r, event_date: dt(r.event_date), registration_deadline: dt(r.registration_deadline) })}
          columns={[
            { label: "Judul", render: (r) => r.title },
            { label: "Tanggal", render: (r) => `${fmtDate(r.event_date)} · ${fmtTime(r.event_date)}` },
            { label: "Kuota", render: (r) => r.quota },
            { label: "Status", render: (r) => <span className="fg-pill fg-pill-neutral">{r.status}</span> },
          ]}
          rowActions={(r, { doAction }) => (
            <>
              {r.status === "open" && <button type="button" className="fg-btn fg-btn-ghost fg-btn-sm" onClick={() => doAction(() => adminPost(`/admin/events/${r.id}/close`, {}), "Pendaftaran ditutup.")}>Tutup</button>}
              {r.status !== "finished" && <button type="button" className="fg-btn fg-btn-ghost fg-btn-sm" onClick={() => doAction(() => adminPost(`/admin/events/${r.id}/finish`, {}), "Event ditandai selesai.")}>Selesai</button>}
            </>
          )}
        />
      )}
    </Admin>
  );
}

/* ================= KEANGGOTAAN ================= */
export function AdminMembership() {
  const [status, setStatus] = useState("pending");
  const [tick, setTick] = useState(0);
  const { data, loading, error } = useFetch(() => adminGet("/admin/members", status ? { status } : {}).then(listOf), [status, tick]);
  const act = useAction();
  const decide = async (id, action) => {
    if (await act.run(() => adminPost(`/admin/members/${id}/${action}`, {}), action === "approve" ? "Anggota disetujui." : "Anggota ditolak.")) setTick((t) => t + 1);
  };

  return (
    <Admin>
      <h2 className="fg-section-title">Validasi Anggota</h2>
      <Chips value={status} onChange={setStatus} options={[["Pending", "pending"], ["Approved", "approved"], ["Rejected", "rejected"], ["Semua", ""]]} />
      <Notice error={act.error} ok={act.ok} />
      <DataState loading={loading} error={error}>
        <div className="fg-card fg-table-wrap">
          <table className="fg-table">
            <thead><tr><th>Nama</th><th>Email kampus</th><th>NIM</th><th>Daftar</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {(data || []).map((m) => (
                <tr key={m.id}>
                  <td>{m.name}</td><td>{m.email}</td><td>{m.member_profile?.nim}</td><td>{fmtDate(m.created_at)}</td>
                  <td><StatusPill map={REG_STATUS} value={m.status} /></td>
                  <td className="fg-actions-cell">
                    {m.status === "pending" && (
                      <>
                        <button type="button" className="fg-btn fg-btn-sm" disabled={act.busy} onClick={() => decide(m.id, "approve")}>Setujui</button>
                        <button type="button" className="fg-btn fg-btn-ghost fg-btn-sm" disabled={act.busy} onClick={() => decide(m.id, "reject")}>Tolak</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {(data || []).length === 0 && <tr><td colSpan={6} className="fg-muted">Tidak ada anggota pada filter ini.</td></tr>}
            </tbody>
          </table>
        </div>
      </DataState>
    </Admin>
  );
}

/* ================= PRODUK ================= */
const SIZED = ["jersey", "t-shirt"];

function SizeManager({ product, onClose, onChanged }) {
  const [tick, setTick] = useState(0);
  const { data, loading, error } = useFetch(() => adminGet(`/admin/products/${product.id}`), [tick]);
  const [rows, setRows] = useState({});
  const [fresh, setFresh] = useState({ size: "", length_cm: "", width_cm: "", stock: 0 });
  const act = useAction();
  const done = () => { setTick((t) => t + 1); onChanged(); };

  useEffect(() => { if (data) setRows(Object.fromEntries(data.sizes.map((s) => [s.id, s]))); }, [data]);

  return (
    <Modal title={`Ukuran & Stok · ${product.name}`} onClose={onClose}>
      <Notice error={act.error} ok={act.ok} />
      <DataState loading={loading} error={error}>
        <div className="fg-table-wrap">
          <table className="fg-table">
            <thead><tr><th>Ukuran</th><th>Panjang</th><th>Lebar</th><th>Stok</th><th /></tr></thead>
            <tbody>
              {(data?.sizes || []).map((s) => {
                const r = rows[s.id] || s;
                const set = (k) => (e) => setRows({ ...rows, [s.id]: { ...r, [k]: e.target.value } });
                return (
                  <tr key={s.id}>
                    <td>{s.size}</td>
                    <td><input className="fg-mini-input" type="number" aria-label={`Panjang ${s.size}`} value={r.length_cm ?? ""} onChange={set("length_cm")} /></td>
                    <td><input className="fg-mini-input" type="number" aria-label={`Lebar ${s.size}`} value={r.width_cm ?? ""} onChange={set("width_cm")} /></td>
                    <td><input className="fg-mini-input" type="number" min="0" aria-label={`Stok ${s.size}`} value={r.stock ?? 0} onChange={set("stock")} /></td>
                    <td className="fg-actions-cell">
                      <button type="button" className="fg-btn fg-btn-sm" onClick={async () => { if (await act.run(() => adminPut(`/admin/products/${product.id}/sizes/${s.id}`, { length_cm: r.length_cm || null, width_cm: r.width_cm || null, stock: Number(r.stock) || 0 }), "Ukuran diperbarui.")) done(); }}>Simpan</button>
                      <button type="button" className="fg-btn fg-btn-danger fg-btn-sm" onClick={async () => { if (window.confirm("Hapus ukuran ini?") && (await act.run(() => adminDelete(`/admin/products/${product.id}/sizes/${s.id}`), "Ukuran dihapus."))) done(); }}>Hapus</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <h3 className="fg-label">Tambah ukuran</h3>
        <div className="fg-check-form">
          <label className="fg-field"><span>Ukuran</span><input placeholder="4XL" value={fresh.size} onChange={(e) => setFresh({ ...fresh, size: e.target.value })} /></label>
          <label className="fg-field"><span>Panjang</span><input type="number" value={fresh.length_cm} onChange={(e) => setFresh({ ...fresh, length_cm: e.target.value })} /></label>
          <label className="fg-field"><span>Lebar</span><input type="number" value={fresh.width_cm} onChange={(e) => setFresh({ ...fresh, width_cm: e.target.value })} /></label>
          <label className="fg-field"><span>Stok</span><input type="number" min="0" value={fresh.stock} onChange={(e) => setFresh({ ...fresh, stock: e.target.value })} /></label>
          <button type="button" className="fg-btn fg-btn-inline" onClick={async () => { if (await act.run(() => adminPost(`/admin/products/${product.id}/sizes`, { size: fresh.size, length_cm: fresh.length_cm || null, width_cm: fresh.width_cm || null, stock: Number(fresh.stock) || 0 }), "Ukuran ditambahkan.")) { setFresh({ size: "", length_cm: "", width_cm: "", stock: 0 }); done(); } }}>Tambah</button>
        </div>
      </DataState>
    </Modal>
  );
}

export function AdminProducts() {
  const [sizeFor, setSizeFor] = useState(null);
  const [tick, setTick] = useState(0);
  return (
    <Admin>
      <Crud
        key={tick}
        title="Produk"
        url="/admin/products"
        hint="Jersey & T-Shirt memakai stok per ukuran (atur lewat tombol Ukuran). Produk lain memakai kolom Stok. Kolom Gambar diisi nama file di folder src/pages/public/images (mis. Jersey.png)."
        fields={[
          { name: "name", label: "Nama produk", required: true, wide: true },
          { name: "description", label: "Deskripsi", type: "textarea", wide: true },
          { name: "category", label: "Kategori", type: "select", required: true, default: "lanyard", options: ["jersey", "t-shirt", "lanyard", "keychain", "pin", "sticker"].map((c) => [c, c]) },
          { name: "type", label: "Jenis", type: "select", default: "fixed", options: [["Stok tetap", "fixed"], ["Batch (PO)", "batch"]] },
          { name: "price", label: "Harga (Rp)", type: "number", required: true },
          { name: "member_discount_percent", label: "Diskon anggota (%)", type: "number", default: 0 },
          { name: "stock", label: "Stok (produk tanpa ukuran)", type: "number", default: 0 },
          { name: "status", label: "Status", type: "select", default: "available", options: [["Available", "available"], ["Sold out", "sold_out"]] },
          { name: "image", label: "Gambar (nama file)", placeholder: "Jersey.png", wide: true },
        ]}
        toForm={(r) => ({ ...r })}
        columns={[
          { label: "Produk", render: (r) => r.name },
          { label: "Kategori", render: (r) => r.category },
          { label: "Harga", render: (r) => rupiah(r.price) },
          { label: "Stok", render: (r) => (SIZED.includes(r.category) ? (r.sizes || []).reduce((n, s) => n + s.stock, 0) : r.stock) },
          { label: "Status", render: (r) => <span className="fg-pill fg-pill-neutral">{r.status}</span> },
        ]}
        rowActions={(r) => SIZED.includes(r.category) && <button type="button" className="fg-btn fg-btn-ghost fg-btn-sm" onClick={() => setSizeFor(r)}>Ukuran</button>}
      />
      {sizeFor && <SizeManager product={sizeFor} onClose={() => setSizeFor(null)} onChanged={() => setTick((t) => t + 1)} />}
    </Admin>
  );
}

/* ================= BERITA ================= */
export function AdminNews() {
  return (
    <Admin>
      <Crud
        title="Berita"
        url="/admin/news"
        hint="Kosongkan tanggal terbit untuk menyimpan sebagai draft, atau klik Terbitkan."
        fields={[
          { name: "title", label: "Judul", required: true, wide: true },
          { name: "content", label: "Isi berita (pisahkan paragraf dengan baris kosong)", type: "textarea", required: true, wide: true },
          { name: "image", label: "Gambar (nama file, mis. news-1.jpg, atau URL)", wide: true },
          { name: "published_at", label: "Tanggal terbit", type: "datetime-local" },
        ]}
        toForm={(r) => ({ ...r, published_at: dt(r.published_at) })}
        columns={[
          { label: "Judul", render: (r) => r.title },
          { label: "Status", render: (r) => (r.published_at ? <span className="fg-pill fg-pill-success">Terbit {fmtDate(r.published_at)}</span> : <span className="fg-pill fg-pill-warning">Draft</span>) },
        ]}
        rowActions={(r, { doAction }) => !r.published_at && (
          <button type="button" className="fg-btn fg-btn-sm" onClick={() => doAction(() => adminPost(`/admin/news/${r.id}/publish`, {}), "Berita diterbitkan.")}>Terbitkan</button>
        )}
      />
    </Admin>
  );
}

/* ================= DIVISI & PROFIL ORGANISASI ================= */
function OrganizationForm() {
  const { data, loading, error } = useFetch(() => adminGet("/admin/organization"));
  const [form, setForm] = useState(null);
  const act = useAction();
  const cur = form || data || {};
  const set = (k) => (e) => setForm({ ...cur, [k]: e.target.value });

  return (
    <DataState loading={loading} error={error}>
      <form className="fg-card fg-form" onSubmit={(e) => { e.preventDefault(); act.run(() => adminPut("/admin/organization", { vision: cur.vision, mission: cur.mission, history: cur.history, achievements: cur.achievements, contact: cur.contact }), "Profil organisasi diperbarui."); }}>
        <label className="fg-field"><span>Visi</span><textarea rows={3} value={cur.vision || ""} onChange={set("vision")} /></label>
        <label className="fg-field"><span>Misi (satu poin per baris)</span><textarea rows={5} value={cur.mission || ""} onChange={set("mission")} /></label>
        <label className="fg-field"><span>Sejarah</span><textarea rows={5} value={cur.history || ""} onChange={set("history")} /></label>
        <label className="fg-field"><span>Pencapaian (satu per baris, format: Judul|Deskripsi)</span><textarea rows={4} value={cur.achievements || ""} onChange={set("achievements")} /></label>
        <label className="fg-field"><span>Kontak resmi</span><input value={cur.contact || ""} onChange={set("contact")} /></label>
        <Notice error={act.error} ok={act.ok} />
        <button type="submit" className="fg-btn fg-btn-inline" disabled={act.busy}>Simpan Profil Organisasi</button>
      </form>
    </DataState>
  );
}

export function AdminOrganization() {
  return (
    <Admin>
      <h2 className="fg-section-title">Profil Organisasi</h2>
      <OrganizationForm />
      <Crud
        title="Divisi"
        url="/admin/divisions"
        fields={[
          { name: "name", label: "Nama divisi", required: true, wide: true },
          { name: "description", label: "Deskripsi", type: "textarea", wide: true },
        ]}
        toForm={(r) => ({ name: r.name, description: r.description })}
        columns={[
          { label: "Divisi", render: (r) => r.name },
          { label: "Anggota", render: (r) => r.members_count },
          { label: "Deskripsi", render: (r) => <span className="fg-muted">{r.description}</span> },
        ]}
      />
    </Admin>
  );
}

