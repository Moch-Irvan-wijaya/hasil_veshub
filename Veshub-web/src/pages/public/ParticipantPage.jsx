
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicPageHero from "../../components/common/PublicPageHero";
import { events } from "../../data/dummyData";

export default function ParticipantPage() {
  const [searchParams] = useSearchParams();
  const eventId = Number(searchParams.get("event"));

  const selectedEvent = events.find(
    (item) => item.id === eventId
  );

  const availableEvents = events.filter(
    (item) =>
      item.status === "Open" &&
      item.participants < item.capacity
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    identity: "",
    notes: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const [selectedId, setSelectedId] = useState(
    selectedEvent &&
    selectedEvent.status === "Open" &&
    selectedEvent.participants < selectedEvent.capacity
      ? selectedEvent.id
      : ""
  );

  const activeEvent = availableEvents.find(
    (item) => item.id === Number(selectedId)
  );

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!activeEvent) return;

    setSubmitted(true);
  };

  return (
    <>
      <PublicPageHero
        title="Pendaftaran Peserta"
        description="Daftarkan dirimu dan ikuti kegiatan UKM Veteran Esport."
      />

      <main className="container public-content">
        <section className="participant-page">
          {submitted ? (
            <div className="participant-success">
              <div className="participant-success-icon">✓</div>
              <h2>Pendaftaran Berhasil!</h2>
              <p>
                Terima kasih, {form.name}. Kamu telah mengisi
                pendaftaran untuk:
              </p>
              <strong>{activeEvent.title}</strong>
              <p className="participant-demo-note">
                Ini merupakan konfirmasi simulasi frontend.
                Data belum dikirim atau disimpan ke server.
              </p>
              <Link to="/agenda" className="btn-primary">
                Kembali ke Agenda
              </Link>
            </div>
          ) : (
            <form
              className="participant-form-card"
              onSubmit={handleSubmit}
            >
              <h2>Formulir Pendaftaran</h2>
              <p>
                Lengkapi informasi berikut untuk mendaftar
                sebagai peserta event VES.
              </p>

              <div className="participant-form-group">
                <label htmlFor="participant-event">
                  Pilih Event
                </label>
                <select
                  id="participant-event"
                  value={selectedId}
                  onChange={(event) =>
                    setSelectedId(event.target.value)
                  }
                  required
                >
                  <option value="">Pilih event</option>
                  {availableEvents.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>

              {activeEvent && (
                <div className="participant-event-info">
                  <strong>{activeEvent.title}</strong>
                  <span>
                    {activeEvent.date} · {activeEvent.time}
                  </span>
                  <span>{activeEvent.location}</span>
                  <span>
                    Kuota tersisa:{" "}
                    {activeEvent.capacity - activeEvent.participants}
                  </span>
                </div>
              )}

              <div className="participant-form-group">
                <label htmlFor="participant-name">
                  Nama Lengkap
                </label>
                <input
                  id="participant-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  required
                />
              </div>

              <div className="participant-form-group">
                <label htmlFor="participant-email">
                  Email
                </label>
                <input
                  id="participant-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  required
                />
              </div>

              <div className="participant-form-group">
                <label htmlFor="participant-phone">
                  Nomor WhatsApp
                </label>
                <input
                  id="participant-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Contoh: 081234567890"
                  required
                />
              </div>

              <div className="participant-form-group">
                <label htmlFor="participant-identity">
                  Nickname / ID Game (opsional)
                </label>
                <input
                  id="participant-identity"
                  name="identity"
                  value={form.identity}
                  onChange={handleChange}
                  placeholder="Masukkan nickname atau ID game"
                />
              </div>

              <div className="participant-form-group">
                <label htmlFor="participant-notes">
                  Catatan Tambahan (opsional)
                </label>
                <textarea
                  id="participant-notes"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Tulis catatan jika ada"
                  rows="3"
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={!activeEvent}
              >
                Daftar Sekarang
              </button>

              <Link to="/agenda" className="text-link">
                ← Kembali ke Agenda
              </Link>
            </form>
          )}
        </section>
      </main>
    </>
  );
}
