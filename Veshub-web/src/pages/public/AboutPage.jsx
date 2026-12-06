import PublicPageHero from "../../components/common/PublicPageHero";
import DataState from "../../components/common/DataState";
import useFetch from "../../hooks/useFetch";
import { getOrganization } from "../../services/veshub";

const lines = (text) => String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);

export default function AboutPage() {
  const { data: o, loading, error } = useFetch(getOrganization);

  return (
    <>
      <PublicPageHero title="Profil Organisasi" description="Visi, misi, sejarah, pencapaian, dan kontak resmi UKM VES." />
      <main className="container fg-page">
        <DataState loading={loading} error={error}>
          {o && (
            <>
              <div className="fg-grid-2">
                <article className="fg-card">
                  <h2 className="fg-gold">Visi</h2>
                  <p className="fg-muted">{o.vision}</p>
                </article>
                <article className="fg-card">
                  <h2 className="fg-gold">Misi</h2>
                  <ol className="fg-muted fg-list-plain">
                    {lines(o.mission).map((m, i) => <li key={i}>{m.replace(/^\d+\.\s*/, "")}</li>)}
                  </ol>
                </article>
              </div>

              <article className="fg-card">
                <h2 className="fg-gold">Sejarah Singkat</h2>
                <p className="fg-muted">{o.history}</p>
              </article>

              <section>
                <h2 className="fg-section-title">Pencapaian</h2>
                <div className="fg-grid-3">
                  {lines(o.achievements).map((a, i) => {
                    const [title, desc] = a.split("|");
                    return (
                      <article className="fg-card" key={i}>
                        <h3 className="fg-gold">{title}</h3>
                        <p className="fg-muted">{desc}</p>
                      </article>
                    );
                  })}
                </div>
              </section>

              <article className="fg-card">
                <h2 className="fg-gold">Kontak Resmi</h2>
                <p className="fg-muted">{o.contact}</p>
              </article>
            </>
          )}
        </DataState>
      </main>
    </>
  );
}