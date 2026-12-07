import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicPageHero from "../../components/common/PublicPageHero";
import DataState from "../../components/common/DataState";
import useFetch from "../../hooks/useFetch";
import { getRequestErrorMessage } from "../../services/auth";
import { fmtDate, fmtTime, getEvent, isPast, registerParticipant } from "../../services/veshub";

const LABEL = { open: "Open", closed: "Closed", finished: "Finished" };

export default function EventRegistrationPage() {
  const [params] = useSearchParams();
  const eventId = params.get("event");
  const { data: e, loading, error } = useFetch(() => getEvent(eventId), [eventId]);

  const [form, setForm] = useState({ guest_name: "", guest_phone: "", guest_email: "", guest_npm: "", guest_prodi: "", guest_faculty: "", game_nick: "", game_id: "", team_name: "" });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const set = (key) => (ev) => setForm((f) => ({ ...f, [key]: ev.target.value }));

  const submit = async (ev) => {
    ev.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await registerParticipant(eventId, form);
      setDone(true);
    } catch (err) {
      setFormError(getRequestErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- Pendaftaran terkirim (Figma P14) ---------- */
  if (done && e) {
    return (
      <main className="container fg-page v-done-page">
        <section className="fg-card v-done">
          <div className="v-done-check" aria-hidden="true">✓</div>
          <h1>Pendaftaran terkirim</h1>
          <span className="v-pill v-pill-pending">Pending</span>
          <p className="v-done-lead">Tim "{form.team_name}" menunggu validasi admin.</p>
          <p className="fg-muted v-done-sub">Jika disetujui, tim tampil di daftar peserta event {e.title}.</p>
          <div className="v-done-actions">
            <Link to={`/agenda/${e.id}`} className="btn-primary">Lihat Detail Event</Link>
            <Link to="/" className="v-btn-dark">Kembali ke Beranda</Link>
          </div>
        </section>
      </main>
    );
  }

  const full = e && e.quota > 0 && e.participants_count >= e.quota;
  const closed = e && (e.status !== "open" || isPast(e.registration_deadline));
  const banner = formError
    || (closed && `Pendaftaran ditutup: event berstatus ${LABEL[e.status] || e.status} atau melewati batas pendaftaran.`)
    || (full && "Pendaftaran ditutup: kuota peserta sudah penuh.");

  return (
    <>
      <PublicPageHero title="Pendaftaran Peserta Event" description="Tanpa akun. Pendaftaran divalidasi admin. Tidak ada pembayaran di dalam sistem." />
      <main className="container fg-page">
        <DataState loading={loading} error={eventId ? error : "Pilih event dari halaman agenda terlebih dahulu."}>
          {e && (
            <>
              {banner && <p className="v-order-alert" role="alert">{banner}</p>}
              <div className="v-order-layout">
                <form onSubmit={submit} className="fg-card v-order-card">
                  <h2>Data Peserta</h2>
                  <div className="v-order-grid">
                    <label className="v-field">
                      <span>Nama *</span>
                      <input required maxLength={100} placeholder="Nama perwakilan" value={form.guest_name} onChange={set("guest_name")} />
                    </label>
                    <label className="v-field">
                      <span>Nomor HP *</span>
                      <input required type="tel" pattern="[0-9+ ]{8,20}" title="8–20 digit angka" placeholder="08xxxxxxxxxx" value={form.guest_phone} onChange={set("guest_phone")} />
                    </label>
                    <label className="v-field v-span-2">
                      <span>Email *</span>
                      <input required type="email" placeholder="nama@email.com" value={form.guest_email} onChange={set("guest_email")} />
                    </label>
                    <label className="v-field">
                      <span>NPM *</span>
                      <input required maxLength={20} placeholder="Nomor pokok mahasiswa" value={form.guest_npm} onChange={set("guest_npm")} />
                    </label>
                    <label className="v-field">
                      <span>Program studi *</span>
                      <input required maxLength={100} placeholder="Contoh: Informatika" value={form.guest_prodi} onChange={set("guest_prodi")} />
                    </label>
                    <label className="v-field v-span-2">
                      <span>Fakultas *</span>
                      <input required maxLength={100} placeholder="Contoh: Fakultas Ilmu Komputer" value={form.guest_faculty} onChange={set("guest_faculty")} />
                    </label>
                    <label className="v-field">
                      <span>Nick game *</span>
                      <input required maxLength={50} placeholder="Nickname di game" value={form.game_nick} onChange={set("game_nick")} />
                    </label>
                    <label className="v-field">
                      <span>ID game *</span>
                      <input required maxLength={50} placeholder="Contoh: 12345678 (1234)" value={form.game_id} onChange={set("game_id")} />
                    </label>
                    <label className="v-field v-span-2">
                      <span>Nama tim *</span>
                      <input required maxLength={100} placeholder="Nama tim peserta" value={form.team_name} onChange={set("team_name")} />
                    </label>
                  </div>
                  <button type="submit" className="btn-primary v-cart-cta v-reg-btn" disabled={submitting || closed || full}>
                    {submitting ? "Mengirim..." : "Daftar sebagai Peserta"}
                  </button>
                </form>

                <aside className="fg-card v-order-card v-reg-event">
                  <h3>{e.title}</h3>
                  <span className={`v-pill v-pill-${e.status}`}>{LABEL[e.status] || e.status}</span>
                  <div className="v-check-kv">
                    <p><span>Waktu</span><strong>{fmtDate(e.event_date)} · {fmtTime(e.event_date)}</strong></p>
                    <p><span>Lokasi</span><strong>{e.location}</strong></p>
                    <p><span>Batas daftar</span><strong>{fmtDate(e.registration_deadline)}</strong></p>
                    <p><span>Kuota (Approved)</span><strong>{e.participants_count} / {e.quota || "∞"} tim</strong></p>
                  </div>
                  <small className="fg-muted">Status awal pendaftaran: Pending. Anggota mendaftar sebagai panitia, bukan peserta.</small>
                </aside>
              </div>
            </>
          )}
        </DataState>
      </main>
    </>
  );
}
