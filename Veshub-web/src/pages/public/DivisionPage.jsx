import PublicPageHero from "../../components/common/PublicPageHero";
import DataState from "../../components/common/DataState";
import useFetch from "../../hooks/useFetch";
import { getDivisions } from "../../services/veshub";

export default function DivisionPage() {
  const { data, loading, error } = useFetch(getDivisions);

  return (
    <>
      <PublicPageHero title="Struktur Divisi" description="Divisi yang ada di dalam UKM Veteran Esport." />
      <main className="container fg-page">
        <DataState loading={loading} error={error}>
          <div className="fg-grid-3">
            {(data || []).map((d, i) => (
              <article className="fg-card v-div-card" key={d.id}>
                <div className="fg-division-title">
                  <span className="fg-num">{i + 1}</span>
                  <h2>{d.name}</h2>
                </div>
                <p className="fg-muted">{d.description}</p>
                <small className="fg-gold">{d.members_count} anggota</small>
              </article>
            ))}
          </div>
        </DataState>
      </main>
    </>
  );
}