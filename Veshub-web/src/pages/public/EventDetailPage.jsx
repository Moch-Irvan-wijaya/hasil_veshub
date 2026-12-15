import { Link, useLocation, useParams } from "react-router-dom";
import DataState from "../../components/common/DataState";
import logo from "../../pages/public/images/logo-veshub.png";
import useFetch from "../../hooks/useFetch";
import { getSession } from "../../services/auth";
import { myRegistrations } from "../../services/dashboard";
import { fmtDate, fmtTime, getEvent, isPast } from "../../services/veshub";

const LABEL = { open: "Open", closed: "Closed", finished: "Finished" };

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

/** Kuota panitia: total + per bagian kepanitiaan (dihitung dari panitia Approved). Dipakai di tampilan anggota. */
function CommitteeQuota({ e }) {
  const total = e.committee_quota || 0;
  const count = e.committee_count || 0;
  const fill = total ? Math.min(100, (count / total) * 100) : 0;

  return (
    <>
      <h2>Pendaftaran Panitia</h2>
      <small>Kuota terisi (panitia Approved)</small>
      <div className="v-event-bar"><span style={{ width: `${fill}%` }} /></div>
      <strong className="v-event-count">{count} / {total || "∞"} orang</strong>
      <small>Status: {LABEL[e.status]} · Batas {fmtDate(e.registration_deadline)}</small>
      <div className="v-slot-list">
        <small>Kuota per bagian kepanitiaan</small>
        {(e.committee_slots || []).map((s) => {
          const full = s.quota > 0 && s.filled >= s.quota;
          return (
            <div className="v-slot-row" key={s.position}>
              <div className="v-slot-top">
                <span>{s.position}</span>
                <strong className={full ? "full" : ""}>{s.filled} / {s.quota || "∞"}{full ? " · Penuh" : ""}</strong>
              </div>
              <div className="v-event-bar"><span style={{ width: `${s.quota ? Math.min(100, (s.filled / s.quota) * 100) : 0}%` }} /></div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function EventDetailPage() {
  const { id } = useParams();
  const { data: e, loading, error, status } = useFetch(() => getEvent(id), [id]);
  const { pathname } = useLocation();
  const role = getSession()?.user?.role;
  const isAdmin = role === "admin";
  // Admin di /anggota/event/:id melihat tampilan anggota, tanpa tombol daftar.
  const isMember = role === "member" || (isAdmin && pathname.startsWith("/anggota"));
  // Halaman ini juga dipakai anggota (/anggota/event/:id) untuk melihat panitia sebelum mendaftar.
  const regs = useFetch(() => (isMember ? myRegistrations() : Promise.resolve([])), [isMember]);
  const myReg = (regs.data || []).find((r) => r.registration_type === "committee" && String(r.event_id) === String(id));

  const canRegister =
    e && e.status === "open" && !isPast(e.registration_deadline) && (e.quota === 0 || e.participants_count < e.quota);
  const committeeFull = !!e && e.committee_quota > 0 && e.committee_count >= e.committee_quota;
  const committeeOpen = !!e && e.status === "open" && !isPast(e.registration_deadline);
  const canJoinCommittee = committeeOpen && !committeeFull;
  const desc = splitDescription(e?.description);
  const fill = e?.quota ? Math.min(100, (e.participants_count / e.quota) * 100) : 0;

  return (
    <main className="container fg-page v-article-page">
      <DataState loading={loading} error={status === 404 ? "Event tidak ditemukan." : error}>
        {e && (
          <>
            <div className="v-article-crumb">
              {isMember
                ? <><Link to="/anggota/dashboard">Dashboard</Link> / <Link to="/anggota/event">Event Panitia</Link></>
                : <><Link to="/">Beranda</Link> / <Link to="/agenda">Agenda</Link></>} / <span>{e.title}</span>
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
                  {isMember ? (
                    <p><span>Kuota panitia</span><strong>{e.committee_quota ? `${e.committee_quota} orang` : "Tanpa batas"}</strong></p>
                  ) : (
                    <p><span>Kuota peserta</span><strong>{e.quota ? `${e.quota} tim` : "Tanpa batas"}</strong></p>
                  )}
                </div>

                {isMember ? null : (
                  <>
                    <h3 className="v-event-h">Daftar Peserta (disetujui admin)</h3>
                    {e.participants.length === 0 ? (
                      <p className="v-event-note">Belum ada peserta yang disetujui.</p>
                    ) : (
                      <>
                        <ApprovedTable head={["No", "Nama Tim", "Perwakilan"]} rows={e.participants.map((p, i) => [i + 1, p.team_name, p.name])} />
                        <p className="v-event-note">Total {e.participants.length} tim disetujui.</p>
                      </>
                    )}
                  </>
                )}

                {isMember && (
                  <>
                    <h3 className="v-event-h">Daftar Panitia (disetujui admin)</h3>
                    {e.committee.length === 0 ? (
                      <p className="v-event-note">Belum ada panitia yang disetujui.</p>
                    ) : (
                      <ApprovedTable head={["Nama Panitia", "Bagian"]} rows={e.committee.map((c) => [c.name, c.position])} />
                    )}
                  </>
                )}
              </div>

              <aside className="v-event-side">
                {isMember ? (
                  <CommitteeQuota e={e} />
                ) : (
                  <>
                    <h2>Pendaftaran Peserta</h2>
                    <small>Kuota terisi (peserta Approved)</small>
                    <div className="v-event-bar"><span style={{ width: `${fill}%` }} /></div>
                    <strong className="v-event-count">{e.participants_count} / {e.quota || "∞"} tim</strong>
                    <small>Status: {LABEL[e.status]} · Batas {fmtDate(e.registration_deadline)}</small>
                    {isAdmin ? (
                      <span className="v-event-cta v-event-cta-off">Admin tidak dapat mendaftar</span>
                    ) : canRegister ? (
                      <Link to={`/pendaftaran-peserta?event=${e.id}`} className="btn-primary v-event-cta">Daftar sebagai Peserta</Link>
                    ) : (
                      <span className="v-event-cta v-event-cta-off">Pendaftaran Ditutup</span>
                    )}
                  </>
                )}
                <hr />
                {isMember ? (
                  myReg ? (
                    <>
                      <small>Kamu sudah mendaftar sebagai panitia ({myReg.position}).</small>
                      <span className={`v-pill v-pill-${myReg.status}`}>{{ pending: "Pending", approved: "Approved", rejected: "Rejected" }[myReg.status]}</span>
                    </>
                  ) : isAdmin ? (
                    <span className="v-event-cta v-event-cta-off">Admin tidak dapat mendaftar panitia</span>
                  ) : canJoinCommittee ? (
                    <>
                      <small>Lihat panitia yang sudah disetujui, lalu daftar sebagai panitia.</small>
                      <Link to={`/anggota/event/${e.id}/daftar`} className="btn-outline v-event-cta">Daftar sebagai Panitia</Link>
                    </>
                  ) : committeeOpen ? (
                    <span className="v-event-cta v-event-cta-off">Kuota Panitia Penuh</span>
                  ) : (
                    <span className="v-event-cta v-event-cta-off">Pendaftaran Panitia Ditutup</span>
                  )
                ) : isAdmin ? null : (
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