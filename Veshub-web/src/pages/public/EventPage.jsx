import { useState } from "react";
import { Link } from "react-router-dom";
import PublicPageHero from "../../components/common/PublicPageHero";
import Pagination from "../../components/common/Pagination";
import DataState from "../../components/common/DataState";
import Pill from "../../components/common/Pill";
import useFetch from "../../hooks/useFetch";
import { fmtDate, fmtTime, getEvents, parseDT } from "../../services/veshub";

const PAGE_SIZE = 4;
const FILTERS = [["Semua", "all"], ["Open", "open"], ["Closed", "closed"], ["Finished", "finished"]];
const TONE = { open: "success", closed: "warning", finished: "neutral" };
const LABEL = { open: "Open", closed: "Closed", finished: "Finished" };

export default function EventPage() {
  const { data, loading, error } = useFetch(getEvents);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  const list = (data || [])
    .filter((e) => filter === "all" || e.status === filter)
    .sort((a, b) => b.event_date.localeCompare(a.event_date));
  const totalPages = Math.ceil(list.length / PAGE_SIZE);

  return (
    <>
      <PublicPageHero title="Agenda & Event" description="Turnamen dan kegiatan UKM VES. Pengunjung mendaftar sebagai peserta tanpa akun." />
      <main className="container fg-page">
        <div className="fg-chips" aria-label="Filter status agenda">
          {FILTERS.map(([text, value]) => (
            <button key={value} type="button" className={filter === value ? "active" : ""} onClick={() => { setFilter(value); setPage(1); }}>
              {text}
            </button>
          ))}
        </div>

        <DataState loading={loading} error={error}>
          <div className="fg-list">
            {list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((e) => {
              const d = parseDT(e.event_date);
              return (
                <article className="fg-row" key={e.id}>
                  <div className="fg-date-tile"><strong>{d?.d}</strong><span>{d?.month}</span></div>
                  <div className="fg-row-main">
                    <h2>{e.title}</h2>
                    <p className="fg-muted">{e.location} · {fmtDate(e.event_date)} · {fmtTime(e.event_date)} · Batas daftar: {fmtDate(e.registration_deadline)}</p>
                  </div>
                  <Pill tone={TONE[e.status]}>{LABEL[e.status]}</Pill>
                  <strong className="fg-small">Peserta {e.participants_count}/{e.quota}</strong>
                  <Link to={`/agenda/${e.id}`} className="fg-btn fg-btn-ghost">Detail</Link>
                </article>
              );
            })}
            {list.length === 0 && <p className="data-state">Belum ada agenda untuk status ini.</p>}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </DataState>
      </main>
    </>
  );
}