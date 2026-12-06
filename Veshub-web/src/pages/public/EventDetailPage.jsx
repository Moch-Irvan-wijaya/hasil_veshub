import { Link, useParams } from "react-router-dom";
import DataState from "../../components/common/DataState";
import logo from "../../pages/public/images/logo-veshub.png";
import useFetch from "../../hooks/useFetch";
import { getSession } from "../../services/auth";
import { fmtDate, fmtTime, getEvent, isPast } from "../../services/veshub";

const LABEL = { open: "Open", closed: "Closed", finished: "Finished" };
const SHOWN = 5; // Figma P07: tabel peserta menampilkan 5 tim teratas

/** Deskripsi: paragraf biasa; baris yang diawali "-" atau "•" menjadi daftar aturan. */
function splitDescription(text = "") {
  const lines = String(text).split("\n").map((l) => l.trim()).filter(Boolean);
  const isRule = (l) => /^[-•*]\s*/.test(l);
  return {
    paras: lines.filter((l) => !isRule(l)),
    rules: lines.filter(isRule).map((l) => l.replace(/^[-•*]\s*/, "")),
  };
}

function ApprovedTable({ head, rows }) {
  return (
    <table className="v-table">
      <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}<th>Status</th></tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}<td><span className="v-pill v-pill-open">Approved</span></td></tr>
        ))}
      </tbody>
    </table>
  );
}

export default function EventDetailPage() {
  const { id } = useParams();
  const { data: e, loading, error, status } = useFetch(() => getEvent(id), [id]);
  const session = getSession();

  const canRegister =
    e && e.status === "open" && !isPast(e.registration_deadline) && (e.quota === 0 || e.participants_count < e.quota);
  const desc = splitDescription(e?.description);
  const fill = e?.quota ? Math.min(100, (e.participants_count / e.quota) * 100) : 0;

  return (
    <main className="container fg-page v-article-page">
      <DataState loading={loading} error={status === 404 ? "Event tidak ditemukan." : error}>
        {e && (
          <>
            <div className="v-article-crumb">
              <Link to="/">Beranda</Link> / <Link to="/agenda">Agenda</Link> / <span>{e.title}</span>
            </div>
            <h1 className="v-article-title v-event-title">
              {e.title} <span className={`v-pill v-pill-${e.status}`}>{LABEL[e.status]}</span>
            </h1>

            <div className="v-article-layout v-event-layout">
              <div className="v-event-main">
                <div className="v-event-hero">
                  <div>
                    <h2>{e.title}</h2>
                    <p>{e.location} · {fmtDate(e.event_date)} · {fmtTime(e.event_date)}</p>
                  </div>
                  <img src={logo} alt="" />
                </div>

                <h3 className="v-event-h">Deskripsi &amp; Aturan</h3>
                {desc.paras.map((p, i) => <p className="v-event-text" key={i}>{p}</p>)}
                {desc.rules.length > 0 && (
                  <ul className="v-event-rules">{desc.rules.map((r, i) => <li key={i}>{r}</li>)}</ul>
                )}

                <div className="v-event-facts">
                  <p><span>Lokasi</span><strong>{e.location}</strong></p>
                  <p><span>Waktu pelaksanaan</span><strong>{fmtDate(e.event_date)} · {fmtTime(e.event_date)}</strong></p>
                  <p><span>Batas pendaftaran</span><strong>{fmtDate(e.registration_deadline)}</strong></p>
                  <p><span>Kuota peserta</span><strong>{e.quota ? `${e.quota} tim` : "Tanpa batas"}</strong></p>
                </div>

                <h3 className="v-event-h">Daftar Peserta (disetujui admin)</h3>
                {e.participants.length === 0 ? (
                  <p className="v-event-note">Belum ada peserta yang disetujui.</p>
                ) : (
                  <>
                    <ApprovedTable head={["Nama Tim", "Perwakilan"]} rows={e.participants.slice(0, SHOWN).map((p) => [p.team_name, p.name])} />
                    {e.participants.length > SHOWN && (
                      <p className="v-event-note">Menampilkan {SHOWN} dari {e.participants.length} tim yang disetujui.</p>
                    )}
                  </>
                )}

                <h3 className="v-event-h">Daftar Panitia (disetujui admin)</h3>
                {e.committee.length === 0 ? (
                  <p className="v-event-note">Belum ada panitia yang disetujui.</p>
                ) : (
                  <ApprovedTable head={["Nama Panitia", "Bagian"]} rows={e.committee.map((c) => [c.name, c.position])} />
                )}
              </div>

              <aside className="v-event-side">
                <h2>Pendaftaran Peserta</h2>
                <small>Kuota terisi (peserta Approved)</small>
                <div className="v-event-bar"><span style={{ width: `${fill}%` }} /></div>
                <strong className="v-event-count">{e.participants_count} / {e.quota || "∞"} tim</strong>
                <small>Status: {LABEL[e.status]} · Batas {fmtDate(e.registration_deadline)}</small>
                {canRegister ? (
                  <Link to={`/pendaftaran-peserta?event=${e.id}`} className="btn-primary v-event-cta">Daftar sebagai Peserta</Link>
                ) : (
                  <span className="v-event-cta v-event-cta-off">Pendaftaran Ditutup</span>
                )}
                <hr />
                {session?.user?.role === "member" ? (
                  <>
                    <small>Kamu masuk sebagai anggota. Daftar panitia dari dashboard.</small>
                    <Link to="/anggota/event" className="btn-outline v-event-cta">Daftar Panitia</Link>
                  </>
                ) : (
                  <>
                    <small>Anggota? Masuk terlebih dahulu untuk mendaftar sebagai panitia.</small>
                    <Link to="/login" className="btn-outline v-event-cta">Masuk untuk Daftar Panitia</Link>
                  </>
                )}
              </aside>
            </div>
          </>
        )}
      </DataState>
    </main>
  );
}
