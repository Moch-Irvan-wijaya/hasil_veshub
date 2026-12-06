import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicPageHero from "../../components/common/PublicPageHero";
import DataState from "../../components/common/DataState";
import useFetch from "../../hooks/useFetch";
import { getRequestErrorMessage } from "../../services/auth";
import { fmtDate, fmtTime, getEvent, registerParticipant } from "../../services/veshub";

export default function EventRegistrationPage() {
  const [params] = useSearchParams();
  const eventId = params.get("event");
  const { data: e, loading, error } = useFetch(() => getEvent(eventId), [eventId]);

  const [form, setForm] = useState({ guest_name: "", guest_phone: "", guest_email: "", team_name: "" });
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

  return (
    <>
      <PublicPageHero title="Pendaftaran Peserta Event" description="Tanpa akun. Pendaftaran divalidasi admin." />
      <main className="container fg-page">
        <DataState loading={loading} error={eventId ? error : "Pilih event dari halaman agenda terlebih dahulu."}>
          {e && (
            <section className="fg-card fg-narrow">
              <h2 className="fg-gold">{e.title}</h2>
              <p className="fg-muted">{fmtDate(e.event_date)} · {fmtTime(e.event_date)} · {e.location}</p>

              {done ? (
                <div className="fg-success">
                  <div className="fg-check" aria-hidden="true">✓</div>
                  <h2>Pendaftaran terkirim</h2>
                  <p className="fg-muted">Pendaftaranmu menunggu validasi admin. Pantau status di halaman event.</p>
                  <Link to={`/agenda/${e.id}`} className="fg-btn fg-btn-inline">Kembali ke Detail Event</Link>
                </div>
              ) : (
                <form onSubmit={submit} className="fg-form">
                  <label className="fg-field">
                    <span>Nama lengkap *</span>
                    <input required maxLength={100} value={form.guest_name} onChange={set("guest_name")} />
                  </label>
                  <label className="fg-field">
                    <span>Nomor HP / WhatsApp *</span>
                    <input required type="tel" pattern="[0-9+ ]{8,20}" title="8–20 digit angka" placeholder="08xxxxxxxxxx" value={form.guest_phone} onChange={set("guest_phone")} />
                  </label>
                  <label className="fg-field">
                    <span>Email *</span>
                    <input required type="email" placeholder="nama@email.com" value={form.guest_email} onChange={set("guest_email")} />
                  </label>
                  <label className="fg-field">
                    <span>Nama tim *</span>
                    <input required maxLength={100} value={form.team_name} onChange={set("team_name")} />
                  </label>
                  {formError && <p className="fg-alert" role="alert">{formError}</p>}
                  <button type="submit" className="fg-btn" disabled={submitting}>{submitting ? "Mengirim..." : "Kirim Pendaftaran"}</button>
                  <Link to={`/agenda/${e.id}`} className="fg-link">← Kembali ke detail event</Link>
                </form>
              )}
            </section>
          )}
        </DataState>
      </main>
    </>
  );
}