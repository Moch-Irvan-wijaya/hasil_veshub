import { Link, useParams } from "react-router-dom";
import DataState from "../../components/common/DataState";
import Pill from "../../components/common/Pill";
import useFetch from "../../hooks/useFetch";
import { fmtDate, fmtTime, getEvent, isPast } from "../../services/veshub";

const TONE = { open: "success", closed: "warning", finished: "neutral" };
const LABEL = { open: "Open", closed: "Closed", finished: "Finished" };

export default function EventDetailPage() {
  const { id } = useParams();
  const { data: e, loading, error, status } = useFetch(() => getEvent(id), [id]);

  const canRegister =
    e && e.status === "open" && !isPast(e.registration_deadline) && (e.quota === 0 || e.participants_count < e.quota);

  return (
    <main className="container fg-page">
      <DataState loading={loading} error={status === 404 ? "Event tidak ditemukan." : error}>
        {e && (
          <>
            <div className="fg-breadcrumb">
              <Link to="/">Beranda</Link><span>/</span><Link to="/agenda">Agenda</Link><span>/</span><span>{e.title}</span>
            </div>

            <article className="fg-card">
              <Pill tone={TONE[e.status]}>{LABEL[e.status]}</Pill>
              <h1 className="fg-title">{e.title}</h1>
              <div className="fg-facts">
                <p><span>Tanggal</span><strong>{fmtDate(e.event_date)}</strong></p>
                <p><span>Waktu</span><strong>{fmtTime(e.event_date)}</strong></p>
                <p><span>Lokasi</span><strong>{e.location}</strong></p>
                <p><span>Batas pendaftaran</span><strong>{fmtDate(e.registration_deadline)}</strong></p>
                <p><span>Peserta</span><strong>{e.participants_count}/{e.quota}</strong></p>
              </div>
              <p className="fg-muted">{e.description}</p>

              {canRegister ? (
                <Link to={`/pendaftaran-peserta?event=${e.id}`} className="fg-btn fg-btn-inline">Daftar Peserta</Link>
              ) : (
                <p className="fg-notice">Pendaftaran peserta untuk event ini tidak dibuka (ditutup, kuota penuh, atau melewati batas pendaftaran).</p>
              )}
            </article>

            <div className="fg-grid-2">
              <section className="fg-card">
                <h2 className="fg-gold fg-section-title">Peserta Terdaftar</h2>
                {e.participants.length === 0 && <p className="fg-muted">Belum ada peserta yang disetujui.</p>}
                {e.participants.map((p, i) => <p className="fg-sum" key={i}><span>{p.team_name}</span><small className="fg-muted">{p.name}</small></p>)}
              </section>
              <section className="fg-card">
                <h2 className="fg-gold fg-section-title">Panitia</h2>
                {e.committee.length === 0 && <p className="fg-muted">Belum ada panitia yang disetujui.</p>}
                {e.committee.map((c, i) => <p className="fg-sum" key={i}><span>{c.name}</span><small className="fg-muted">{c.position}</small></p>)}
              </section>
            </div>

            <Link to="/agenda" className="fg-link">← Kembali ke agenda</Link>
          </>
        )}
      </DataState>
    </main>
  );
}