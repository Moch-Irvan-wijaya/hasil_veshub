import { useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import DataState from "../../components/common/DataState";
import useFetch from "../../hooks/useFetch";
import { getSession } from "../../services/auth";
import { fmtDate, fmtTime, getDivisions, getEvents, rupiah } from "../../services/veshub";
import { myOrders, myProfile, myRegistrations, registerCommittee, saveProfile, uploadMemberProof } from "../../services/dashboard";
import { Notice, ORDER_STATUS, REG_STATUS, StatusPill, useAction } from "./shared";
import { isPast } from "../../services/veshub";

export function MemberDashboard() {
  const user = getSession()?.user || {};
  const orders = useFetch(myOrders);
  const regs = useFetch(myRegistrations);
  const profile = useFetch(myProfile);

  const activeOrders = (orders.data || []).filter((o) => ["pending", "waiting_validation"].includes(o.status)).length;
  const approvedRegs = (regs.data || []).filter((r) => r.status === "approved").length;

  return (
    <DashboardLayout>
      <div className="fg-card">
        <span className="fg-eyebrow">ANGGOTA VES</span>
        <h2 className="fg-title">Selamat datang, {user.name || "Anggota"}!</h2>
        <p className="fg-muted">Pantau pesanan, kepanitiaan, dan profil keanggotaanmu di sini.</p>
      </div>

      <div className="fg-stats fg-stats-dash">
        <div className="fg-stat"><strong>{orders.loading ? "…" : activeOrders}</strong><span>Pesanan aktif</span></div>
        <div className="fg-stat"><strong>{regs.loading ? "…" : approvedRegs}</strong><span>Kepanitiaan disetujui</span></div>
        <div className="fg-stat"><strong className="fg-green">{profile.data?.status ? "Approved" : "…"}</strong><span>Status akun</span></div>
        <div className="fg-stat"><strong>{profile.data?.division || "Belum dipilih"}</strong><span>Divisi</span></div>
      </div>

      <h2 className="fg-section-title">Akses Cepat</h2>
      <div className="fg-grid-3">
        <article className="fg-card"><h3 className="fg-gold">Pesanan Saya</h3><p className="fg-muted">Status dan riwayat pesanan merchandise.</p><Link className="fg-link" to="/anggota/pesanan">Lihat Pesanan →</Link></article>
        <article className="fg-card"><h3 className="fg-gold">Event & Panitia</h3><p className="fg-muted">Daftar jadi panitia dan pantau riwayatnya.</p><Link className="fg-link" to="/anggota/event">Lihat Event →</Link></article>
        <article className="fg-card"><h3 className="fg-gold">Profil Anggota</h3><p className="fg-muted">Perbarui data dan spesialisasi game.</p><Link className="fg-link" to="/anggota/profil">Edit Profil →</Link></article>
      </div>
    </DashboardLayout>
  );
}

function OrderCard({ order, onChanged }) {
  const [file, setFile] = useState(null);
  const act = useAction();
  const canUpload = ["pending", "rejected"].includes(order.status);

  const upload = async () => {
    if (!file) return act.setError("Pilih bukti pembayaran terlebih dahulu.");
    const done = await act.run(() => uploadMemberProof(order.id, file));
    if (done) {
      setFile(null);
      onChanged("Bukti bayar terkirim, menunggu validasi admin.");
    }
  };

  return (
    <article className="fg-card fg-stack">
      <div className="fg-order-head">
        <div>
          <span className="fg-muted fg-small">{fmtDate(order.created_at)}</span>
          <h3 className="fg-gold">{order.order_code}</h3>
        </div>
        <StatusPill map={ORDER_STATUS} value={order.status} />
      </div>
      {order.items.map((it, i) => (
        <p className="fg-sum" key={i}><span>{it.name}{it.size ? ` · ${it.size}` : ""} ×{it.quantity}</span><strong>{rupiah(it.subtotal)}</strong></p>
      ))}
      <p className="fg-sum fg-sum-total"><span>Total (diskon anggota {rupiah(order.discount_amount)})</span><strong className="fg-price">{rupiah(order.total_price)}</strong></p>
      {order.status === "rejected" && <p className="fg-alert">Ditolak: {order.payment?.rejection_reason || "-"}. Silakan unggah ulang bukti bayar.</p>}
      {order.status === "paid" && <p className="fg-notice fg-notice-ok">Pembayaran disetujui. Ambil pesananmu di UKM VES dengan menunjukkan kode pesanan.</p>}
      {canUpload && (
        <div className="fg-upload">
          <input type="file" accept="image/png,image/jpeg" aria-label={`Bukti bayar ${order.order_code}`} onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <button type="button" className="fg-btn fg-btn-inline" disabled={act.busy} onClick={upload}>{act.busy ? "Mengunggah..." : "Unggah Bukti Bayar"}</button>
        </div>
      )}
      <Notice error={act.error} ok={act.ok} />
    </article>
  );
}

export function MemberOrders() {
  const [tick, setTick] = useState(0);
  const [notice, setNotice] = useState("");
  const { data, loading, error } = useFetch(myOrders, [tick]);

  return (
    <DashboardLayout>
      <h2 className="fg-section-title">Pesanan Saya</h2>
      <Notice ok={notice} />
      <DataState loading={loading} error={error}>
        {data?.length === 0 && (
          <div className="fg-card fg-empty"><p>Belum ada pesanan.</p><Link to="/merchandise" className="fg-btn fg-btn-inline">Belanja Merchandise</Link></div>
        )}
        <div className="fg-stack">{(data || []).map((o) => <OrderCard key={o.id} order={o} onChanged={(msg) => { setNotice(msg); setTick((t) => t + 1); }} />)}</div>
      </DataState>
    </DashboardLayout>
  );
}

export function MemberEvents() {
  const [tick, setTick] = useState(0);
  const events = useFetch(getEvents);
  const regs = useFetch(myRegistrations, [tick]);
  const [openId, setOpenId] = useState(null);
  const [position, setPosition] = useState("");
  const act = useAction();

  const joined = new Set((regs.data || []).filter((r) => r.registration_type === "committee").map((r) => r.event_id));
  const open = (events.data || []).filter((e) => e.status === "open" && !isPast(e.registration_deadline));

  const submit = async (e) => {
    e.preventDefault();
    const done = await act.run(() => registerCommittee(openId, position), "Pendaftaran panitia terkirim, menunggu validasi admin.");
    if (done) {
      setOpenId(null);
      setPosition("");
      setTick((t) => t + 1);
    }
  };

  return (
    <DashboardLayout>
      <h2 className="fg-section-title">Daftar Panitia</h2>
      <Notice error={act.error} ok={act.ok} />
      <DataState loading={events.loading} error={events.error}>
        {open.length === 0 && <p className="data-state">Tidak ada event yang membuka pendaftaran panitia.</p>}
        <div className="fg-list">
          {open.map((ev) => (
            <article className="fg-card" key={ev.id}>
              <div className="fg-order-head">
                <div>
                  <h3 className="fg-gold">{ev.title}</h3>
                  <p className="fg-muted fg-small">{fmtDate(ev.event_date)} · {fmtTime(ev.event_date)} · {ev.location}</p>
                </div>
                {joined.has(ev.id) ? <StatusPill map={REG_STATUS} value="pending" /> : (
                  <button type="button" className="fg-btn fg-btn-inline" onClick={() => { setOpenId(openId === ev.id ? null : ev.id); act.setError(""); }}>Daftar Panitia</button>
                )}
              </div>
              {openId === ev.id && (
                <form className="fg-check-form" onSubmit={submit}>
                  <label className="fg-field fg-grow"><span>Bagian kepanitiaan *</span><input required maxLength={100} placeholder="Contoh: Humas, Konsumsi, Dokumentasi" value={position} onChange={(e) => setPosition(e.target.value)} /></label>
                  <button type="submit" className="fg-btn fg-btn-inline" disabled={act.busy}>Kirim</button>
                </form>
              )}
            </article>
          ))}
        </div>
      </DataState>

      <h2 className="fg-section-title">Riwayat Kepanitiaan</h2>
      <DataState loading={regs.loading} error={regs.error}>
        <div className="fg-card fg-table-wrap">
          <table className="fg-table">
            <thead><tr><th>Event</th><th>Bagian</th><th>Tanggal</th><th>Status</th></tr></thead>
            <tbody>
              {(regs.data || []).filter((r) => r.registration_type === "committee").map((r) => (
                <tr key={r.id}><td>{r.event?.title}</td><td>{r.position}</td><td>{fmtDate(r.event?.event_date)}</td><td><StatusPill map={REG_STATUS} value={r.status} /></td></tr>
              ))}
              {(regs.data || []).filter((r) => r.registration_type === "committee").length === 0 && <tr><td colSpan={4} className="fg-muted">Belum ada riwayat kepanitiaan.</td></tr>}
            </tbody>
          </table>
        </div>
      </DataState>
    </DashboardLayout>
  );
}

export function MemberProfile() {
  const profile = useFetch(myProfile);
  const divisions = useFetch(getDivisions);
  const [form, setForm] = useState(null);
  const [photo, setPhoto] = useState(null);
  const act = useAction();

  const current = form || profile.data;
  const set = (k) => (e) => setForm({ ...(form || profile.data), [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const body = new FormData();
    ["name", "phone", "game_role", "hero_pool", "bio", "division_id"].forEach((k) => {
      if (current[k] !== null && current[k] !== undefined) body.append(k, current[k]);
    });
    if (photo) body.append("photo", photo);
    const saved = await act.run(() => saveProfile(body), "Profil berhasil diperbarui.");
    if (saved && saved !== true) {
      setForm(saved);
      const u = getSession();
      if (u) localStorage.setItem("veshub_user", JSON.stringify({ ...u.user, name: saved.name }));
    }
  };

  return (
    <DashboardLayout>
      <h2 className="fg-section-title">Profil & Spesialisasi Game</h2>
      <DataState loading={profile.loading} error={profile.error}>
        {current && (
          <form className="fg-card fg-form" onSubmit={submit}>
            <div className="fg-kv"><p><span>Email</span><strong>{current.email}</strong></p><p><span>NIM</span><strong>{current.nim}</strong></p></div>
            {current.photo_url && <img src={current.photo_url} alt="Foto profil" className="fg-avatar" />}
            <div className="fg-form-grid">
              <label className="fg-field"><span>Nama lengkap</span><input required value={current.name || ""} onChange={set("name")} /></label>
              <label className="fg-field"><span>Nomor HP</span><input type="tel" pattern="[0-9+ ]{8,20}" value={current.phone || ""} onChange={set("phone")} /></label>
              <label className="fg-field"><span>Role game</span><input placeholder="Contoh: Jungler" value={current.game_role || ""} onChange={set("game_role")} /></label>
              <label className="fg-field"><span>Divisi</span>
                <select value={current.division_id || ""} onChange={set("division_id")}>
                  <option value="">Belum dipilih</option>
                  {(divisions.data || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </label>
              <label className="fg-field fg-span-2"><span>Hero pool</span><input placeholder="Contoh: Fanny, Ling, Hayabusa" value={current.hero_pool || ""} onChange={set("hero_pool")} /></label>
              <label className="fg-field fg-span-2"><span>Bio</span><input value={current.bio || ""} onChange={set("bio")} /></label>
              <label className="fg-field fg-span-2"><span>Foto profil (JPG/PNG, maks 2 MB)</span><input type="file" accept="image/png,image/jpeg" onChange={(e) => setPhoto(e.target.files?.[0] || null)} /></label>
            </div>
            <Notice error={act.error} ok={act.ok} />
            <button type="submit" className="fg-btn fg-btn-inline" disabled={act.busy}>{act.busy ? "Menyimpan..." : "Simpan Profil"}</button>
          </form>
        )}
      </DataState>
    </DashboardLayout>
  );
}