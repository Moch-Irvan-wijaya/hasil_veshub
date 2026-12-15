import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import DataState from "../../components/common/DataState";
import Pagination from "../../components/common/Pagination";
import PublicPageHero from "../../components/common/PublicPageHero";
import { ORDER_LABEL, OrderSummaryCard, PaymentPanel } from "../../components/public/OrderPanels";
import useFetch from "../../hooks/useFetch";
import { getSession } from "../../services/auth";
import { fmtDate, fmtTime, getDivisions, getEvent, getEvents, isPast, parseDT, rupiah } from "../../services/veshub";
import { myOrders, myProfile, myRegistrations, registerCommittee, saveProfile } from "../../services/dashboard";
import { Notice, useAction } from "./shared";

const EVENT_LABEL = { open: "Open", closed: "Closed", finished: "Finished" };
const REG_LABEL = { pending: "Pending", approved: "Approved", rejected: "Rejected" };
const POSITIONS = [
  ["Acara", "Rundown dan jalannya acara"],
  ["PDD", "Publikasi & Dokumentasi"],
  ["Humas", "Hubungan masyarakat"],
  ["Perlengkapan", "Alat, tempat, logistik, dan konsumsi"],
];
const GAME_ROLES = ["Jungler", "Roamer", "Gold Laner", "EXP Laner", "Mid Laner", "IGL", "Support", "Lainnya"];
const PER_PAGE = 5;

const itemsText = (o) => o.items.map((it) => `${it.name.split(" - ")[0]}${it.size ? ` (${it.size})` : ""} ×${it.quantity}`).join(", ");
const committeeRegs = (regs) => (regs || []).filter((r) => r.registration_type === "committee");

/** Baris event dengan kotak tanggal (Figma M01 & M07). */
function EventRow({ ev, reg }) {
  const d = parseDT(ev.event_date);
  const canJoin = ev.status === "open" && !isPast(ev.registration_deadline);
  return (
    <article className="v-row">
      <div className="v-date"><strong>{d?.d}</strong><span>{d?.month}</span></div>
      <div className="v-row-main">
        <h3>{ev.title}</h3>
        <p>{ev.location} · {fmtDate(ev.event_date)} · {fmtTime(ev.event_date)} · Batas daftar: {fmtDate(ev.registration_deadline)}</p>
      </div>
      <span className={`v-pill v-pill-${ev.status}`}>{EVENT_LABEL[ev.status] || ev.status}</span>
      {reg ? (
        <span className="v-btn-off">Terdaftar · {REG_LABEL[reg.status] || reg.status}</span>
      ) : !canJoin && (
        <span className="v-btn-off">Tidak tersedia</span>
      )}
      <Link to={`/anggota/event/${ev.id}`} className={reg || !canJoin ? "v-btn-dark v-btn-sm" : "btn-primary v-btn-sm"}>Lihat Detail</Link>
    </article>
  );
}

function OrderActions({ order }) {
  const upload = ["pending", "rejected"].includes(order.status);
  return (
    <div className="v-table-actions">
      {upload && <Link to={`/anggota/pesanan/${order.id}`} className="btn-primary v-btn-sm">{order.status === "rejected" ? "Unggah Ulang" : "Unggah Bukti"}</Link>}
      <Link to={`/anggota/pesanan/${order.id}`} className="v-btn-dark v-btn-sm">Detail</Link>
    </div>
  );
}

/* ---------- M01 Dashboard ---------- */
export function MemberDashboard() {
  const user = getSession()?.user || {};
  const orders = useFetch(myOrders);
  const regs = useFetch(myRegistrations);
  const events = useFetch(getEvents);

  const list = orders.data || [];
  const active = list.filter((o) => ["pending", "waiting_validation"].includes(o.status)).length;
  const saved = list.filter((o) => o.status === "paid").reduce((n, o) => n + o.discount_amount, 0);
  const committee = committeeRegs(regs.data).filter((r) => r.status === "approved" && r.event?.status !== "finished");
  const regOf = (id) => committeeRegs(regs.data).find((r) => r.event_id === id);
  const openEvents = (events.data || []).filter((e) => e.status === "open").slice(0, 2);

  return (
    <DashboardLayout>
      <PublicPageHero title={`Halo, ${user.name || "Anggota"}`}>
        <p className="v-hero-status"><span className="v-pill v-pill-open">Approved</span> Akun disetujui admin · harga diskon merchandise aktif</p>
      </PublicPageHero>
      <div className="container fg-page v-member">
        <div className="v-stat-grid">
          <div className="fg-card v-stat"><small>Pesanan Aktif</small><strong>{orders.loading ? "…" : active}</strong><span>Pending / Waiting Validation</span></div>
          <div className="fg-card v-stat"><small>Total Potongan Diskon</small><strong>{orders.loading ? "…" : rupiah(saved)}</strong><span>Dari pesanan Paid</span></div>
          <div className="fg-card v-stat"><small>Kepanitiaan Aktif</small><strong>{regs.loading ? "…" : committee.length}</strong><span>{committee[0]?.event?.title || "Belum ada kepanitiaan"}</span></div>
        </div>

        <div className="v-section-head"><h2>Pesanan Terbaru</h2><Link to="/anggota/pesanan" className="v-link-gold">Lihat semua →</Link></div>
        <DataState loading={orders.loading} error={orders.error}>
          <table className="v-dtable">
            <thead><tr><th>Kode</th><th>Item</th><th>Total (setelah diskon)</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {list.slice(0, 3).map((o) => (
                <tr key={o.id}>
                  <td>{o.order_code}</td><td>{itemsText(o)}</td><td>{rupiah(o.total_price)}</td>
                  <td><span className={`v-pill v-pill-${o.status}`}>{ORDER_LABEL[o.status]}</span></td>
                  <td><OrderActions order={o} /></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={5} className="fg-muted">Belum ada pesanan.</td></tr>}
            </tbody>
          </table>
        </DataState>

        <div className="v-section-head"><h2>Event Terbuka untuk Panitia</h2><Link to="/anggota/event" className="v-link-gold">Lihat semua →</Link></div>
        <div className="v-agenda">
          {openEvents.map((ev) => <EventRow key={ev.id} ev={ev} reg={regOf(ev.id)} />)}
          {!events.loading && openEvents.length === 0 && <p className="fg-muted">Tidak ada event yang membuka pendaftaran panitia.</p>}
        </div>

        <div className="v-member-actions">
          <Link to="/merchandise" className="btn-primary">Belanja Merchandise</Link>
          <Link to="/anggota/profil" className="v-btn-dark">Edit Profil</Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

/* ---------- M06 Riwayat Pesanan ---------- */
const ORDER_FILTERS = [["Semua", ""], ["Pending", "pending"], ["Waiting Validation", "waiting_validation"], ["Paid", "paid"], ["Rejected", "rejected"]];

export function MemberOrders() {
  const { data, loading, error } = useFetch(myOrders);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const rows = (data || []).filter((o) => !filter || o.status === filter);
  const pages = Math.ceil(rows.length / PER_PAGE);

  return (
    <DashboardLayout>
      <PublicPageHero title="Riwayat Pesanan" description="Semua pesanan beserta status dan harga diskon." />
      <div className="container fg-page v-member">
        <div className="fg-chips" aria-label="Filter status pesanan">
          {ORDER_FILTERS.map(([text, value]) => (
            <button key={value} type="button" className={filter === value ? "active" : ""} onClick={() => { setFilter(value); setPage(1); }}>{text}</button>
          ))}
        </div>
        <DataState loading={loading} error={error}>
          <table className="v-dtable">
            <thead><tr><th>Kode</th><th>Tanggal</th><th>Item</th><th>Total Bayar</th><th>Potongan</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              {rows.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((o) => (
                <tr key={o.id}>
                  <td>{o.order_code}</td><td>{fmtDate(o.created_at)}</td><td>{itemsText(o)}</td><td>{rupiah(o.total_price)}</td>
                  <td className="v-green">-{rupiah(o.discount_amount)}</td>
                  <td><span className={`v-pill v-pill-${o.status}`}>{ORDER_LABEL[o.status]}</span></td>
                  <td><OrderActions order={o} /></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={7} className="fg-muted">Belum ada pesanan. <Link to="/merchandise" className="v-link-gold">Belanja merchandise →</Link></td></tr>
              )}
            </tbody>
          </table>
          {pages > 1 && <Pagination page={page} totalPages={pages} onChange={setPage} />}
        </DataState>
      </div>
    </DashboardLayout>
  );
}

/* ---------- M05 Detail Pesanan ---------- */
export function MemberOrderDetail() {
  const { id } = useParams();
  const [tick, setTick] = useState(0);
  const { data, loading, error } = useFetch(myOrders, [tick]);
  const order = (data || []).find((o) => String(o.id) === id);

  return (
    <DashboardLayout>
      <PublicPageHero title="Detail Pesanan" description={order ? `Pesanan ${order.order_code} · ${fmtDate(order.created_at)}` : ""} />
      <div className="container fg-page v-member">
        <DataState loading={loading && !data} error={error || (data && !order ? "Pesanan tidak ditemukan." : "")}>
          {order && (
            <div className="v-check-layout v-detail-layout">
              <OrderSummaryCard order={order} showNormal />
              <PaymentPanel order={order} onUploaded={() => setTick((t) => t + 1)} />
            </div>
          )}
        </DataState>
      </div>
    </DashboardLayout>
  );
}

/* ---------- M07 Event & Kepanitiaan ---------- */
export function MemberEvents() {
  const events = useFetch(getEvents);
  const regs = useFetch(myRegistrations);
  const regOf = (id) => committeeRegs(regs.data).find((r) => r.event_id === id);

  return (
    <DashboardLayout>
      <PublicPageHero title="Event & Kepanitiaan" description="Anggota dapat mendaftar sebagai panitia pada event berstatus Open. Satu anggota satu kali per event." />
      <div className="container fg-page v-member">
        <DataState loading={events.loading} error={events.error}>
          <div className="v-agenda">
            {[...(events.data || [])].sort((a, b) => String(b.event_date).localeCompare(String(a.event_date))).map((ev) => <EventRow key={ev.id} ev={ev} reg={regOf(ev.id)} />)}
          </div>
        </DataState>
      </div>
    </DashboardLayout>
  );
}

/* ---------- M08 Pendaftaran Panitia ---------- */
export function MemberCommitteeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const event = useFetch(() => getEvent(id), [id]);
  const profile = useFetch(myProfile);
  const [position, setPosition] = useState("");
  const [faculty, setFaculty] = useState("");
  const [prodi, setProdi] = useState("");
  const act = useAction();
  const e = event.data;

  // Kuota panitia: total + per bagian kepanitiaan (dihitung dari panitia Approved)
  const totalFull = !!e && e.committee_quota > 0 && e.committee_count >= e.committee_quota;
  const slotOf = (p) => (e?.committee_slots || []).find((s) => s.position === p);
  const slotFull = (p) => {
    const s = slotOf(p);
    return totalFull || (!!s && s.quota > 0 && s.filled >= s.quota);
  };
  const slotText = (p) => {
    const s = slotOf(p);
    if (slotFull(p)) return "Penuh";
    if (!s || !s.quota) return "Tanpa batas";
    return `Terisi ${s.filled} / ${s.quota}`;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!position) return act.setError("Pilih bagian kepanitiaan terlebih dahulu.");
    if (slotFull(position)) return act.setError(`Kuota bagian ${position} sudah penuh.`);
    if (!faculty.trim()) return act.setError("Fakultas wajib diisi.");
    if (!prodi.trim()) return act.setError("Program studi wajib diisi.");
    const done = await act.run(() => registerCommittee(id, { position, faculty: faculty.trim(), prodi: prodi.trim() }));
    if (done) navigate("/anggota/kepanitiaan", { state: { notice: "Pendaftaran panitia terkirim, menunggu validasi admin." } });
  };

  return (
    <DashboardLayout>
      <PublicPageHero title="Pendaftaran Panitia" description={e?.title} />
      <div className="container fg-page v-member">
        <DataState loading={event.loading} error={event.error}>
          {e && (
            <>
              {act.error && <p className="v-order-alert" role="alert">{act.error}</p>}
              <div className="v-order-layout">
                <form className="fg-card v-order-card" onSubmit={submit}>
                  <h2>Pilih Bagian Kepanitiaan</h2>
                  <div className="v-choice-grid" role="radiogroup" aria-label="Bagian kepanitiaan">
                    {POSITIONS.map(([p, hint]) => (
                      <button key={p} type="button" role="radio" aria-checked={position === p} className={position === p ? "active" : ""} disabled={slotFull(p)} onClick={() => setPosition(p)}>
                        {p}<small className="v-choice-hint">{hint}</small><small className="v-choice-hint">{slotText(p)}</small>
                      </button>
                    ))}
                  </div>
                  <h2>Data Anggota</h2>
                  <div className="v-order-grid">
                    <label className="v-field"><span>Nama</span><input readOnly value={profile.data?.name || ""} /></label>
                    <label className="v-field"><span>NIM</span><input readOnly value={profile.data?.nim || ""} /></label>
                    <label className="v-field">
                      <span>Fakultas *</span>
                      <input required maxLength={100} placeholder="Contoh: Fakultas Ilmu Komputer" value={faculty} onChange={(ev) => setFaculty(ev.target.value)} />
                    </label>
                    <label className="v-field">
                      <span>Program studi *</span>
                      <input required maxLength={100} placeholder="Contoh: Sistem Informasi" value={prodi} onChange={(ev) => setProdi(ev.target.value)} />
                    </label>
                  </div>
                  <button type="submit" className="btn-primary v-cart-cta v-reg-btn" disabled={act.busy || !position || !faculty.trim() || !prodi.trim()}>{act.busy ? "Mengirim..." : "Daftar sebagai Panitia"}</button>
                </form>
                <aside className="fg-card v-order-card v-reg-event">
                  <h3>{e.title}</h3>
                  <span className={`v-pill v-pill-${e.status}`}>{EVENT_LABEL[e.status]}</span>
                  <div className="v-check-kv">
                    <p><span>Waktu</span><strong>{fmtDate(e.event_date)} · {fmtTime(e.event_date)}</strong></p>
                    <p><span>Lokasi</span><strong>{e.location}</strong></p>
                    <p><span>Batas daftar</span><strong>{fmtDate(e.registration_deadline)}</strong></p>
                    <p><span>Kuota panitia</span><strong>{e.committee_count || 0} / {e.committee_quota || "∞"} orang</strong></p>
                  </div>
                  <small className="fg-muted">Status awal Pending, divalidasi admin. Kuota panitia dihitung dari panitia yang Approved, total dan per bagian. Satu anggota satu kali per event.</small>
                </aside>
              </div>
            </>
          )}
        </DataState>
      </div>
    </DashboardLayout>
  );
}

/* ---------- M09 Riwayat Kepanitiaan ---------- */
export function MemberCommittee() {
  const { data, loading, error } = useFetch(myRegistrations);
  const notice = useLocation().state?.notice;
  const rows = committeeRegs(data);

  return (
    <DashboardLayout>
      <PublicPageHero title="Riwayat Kepanitiaan" description="Event yang sedang atau pernah Anda ikuti sebagai panitia." />
      <div className="container fg-page v-member">
        {notice && <p className="v-toast" role="status">✓ {notice}</p>}
        <DataState loading={loading} error={error}>
          <table className="v-dtable">
            <thead><tr><th>Event</th><th>Bagian</th><th>Tanggal Daftar</th><th>Status</th><th>Divalidasi</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.event?.title}</strong></td><td>{r.position}</td><td>{fmtDate(r.created_at)}</td>
                  <td><span className={`v-pill v-pill-${r.status}`}>{REG_LABEL[r.status]}</span></td>
                  <td>{r.validated_at ? `Admin VES · ${fmtDate(r.validated_at)}` : "-"}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={5} className="fg-muted">Belum ada riwayat kepanitiaan.</td></tr>}
            </tbody>
          </table>
        </DataState>
      </div>
    </DashboardLayout>
  );
}

/* ---------- M02 Profil ---------- */
export function MemberProfile() {
  const profile = useFetch(myProfile);
  const divisions = useFetch(getDivisions);
  const [form, setForm] = useState(null);
  const [photo, setPhoto] = useState(null);
  const act = useAction();

  const current = form || profile.data;
  const set = (k) => (e) => setForm({ ...(form || profile.data), [k]: e.target.value });
  const photoUrl = photo ? URL.createObjectURL(photo) : current?.photo_url;
  const roles = current?.game_role && !GAME_ROLES.includes(current.game_role) ? [current.game_role, ...GAME_ROLES] : GAME_ROLES;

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
      setPhoto(null);
      const u = getSession();
      if (u) localStorage.setItem("veshub_user", JSON.stringify({ ...u.user, name: saved.name }));
    }
  };

  return (
    <DashboardLayout>
      <PublicPageHero title="Profil Saya" description="Kelola data diri, foto, dan spesialisasi game." />
      <div className="container fg-page v-member">
        <DataState loading={profile.loading} error={profile.error}>
          {current && (
            <div className="v-profile">
              <aside className="fg-card v-profile-card">
                <div className="v-profile-avatar">{photoUrl ? <img src={photoUrl} alt="Foto profil" /> : (current.name || "A").charAt(0).toUpperCase()}</div>
                <label className="v-profile-photo">
                  Ganti Foto (JPG/PNG ≤ 2 MB)
                  <input type="file" accept="image/png,image/jpeg" onChange={(e) => setPhoto(e.target.files?.[0] || null)} />
                </label>
                <dl>
                  <dt>Nama</dt><dd>{current.name}</dd>
                  <dt>NIM</dt><dd>{current.nim}</dd>
                  <dt>Email kampus</dt><dd>{current.email}</dd>
                  <dt>Status akun</dt><dd><span className="v-pill v-pill-open">Approved</span></dd>
                  <dt>Divisi</dt><dd>{current.division || "Belum dipilih"}</dd>
                </dl>
              </aside>

              <form className="fg-card v-order-card" onSubmit={submit}>
                <h2>Data Diri &amp; Spesialisasi Game</h2>
                <div className="v-order-grid">
                  <label className="v-field"><span>Nama lengkap</span><input required value={current.name || ""} onChange={set("name")} /></label>
                  <label className="v-field"><span>Nomor telepon / WhatsApp</span><input type="tel" pattern="[0-9+ ]{8,20}" value={current.phone || ""} onChange={set("phone")} /></label>
                  <label className="v-field"><span>Role in-game</span>
                    <select value={current.game_role || ""} onChange={set("game_role")}>
                      <option value="">Pilih role</option>
                      {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </label>
                  <label className="v-field"><span>Hero pool</span><input placeholder="Contoh: Fanny, Ling, Hayabusa" value={current.hero_pool || ""} onChange={set("hero_pool")} /></label>
                  <label className="v-field v-span-2"><span>Divisi</span>
                    <select value={current.division_id || ""} onChange={set("division_id")}>
                      <option value="">Belum dipilih</option>
                      {(divisions.data || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </label>
                  <label className="v-field v-span-2"><span>Bio singkat</span><textarea rows={4} value={current.bio || ""} onChange={set("bio")} /></label>
                </div>
                <Notice error={act.error} ok={act.ok} />
                <div className="v-member-actions">
                  <button type="submit" className="btn-primary" disabled={act.busy}>{act.busy ? "Menyimpan..." : "Simpan Perubahan"}</button>
                  <button type="button" className="v-btn-dark" onClick={() => { setForm(null); setPhoto(null); }}>Batal</button>
                </div>
              </form>
            </div>
          )}
        </DataState>
      </div>
    </DashboardLayout>
  );
}
