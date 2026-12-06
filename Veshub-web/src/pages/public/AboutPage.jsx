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
                <article className="fg-card v-org-card">
                  <h2>Visi</h2>
                  <p className="v-org-vision">{o.vision}</p>
                </article>
                <article className="fg-card v-org-card">
                  <h2>Misi</h2>
                  <ol className="v-org-mission">
                    {lines(o.mission).map((m, i) => <li key={i}>{m.replace(/^\d+\.\s*/, "")}</li>)}
                  </ol>
                </article>
              </div>

              <article className="fg-card v-org-card">
                <h2>Sejarah Singkat</h2>
                <p className="v-org-history">{o.history}</p>
              </article>

              <section>
                <h2 className="v-org-title">Pencapaian</h2>
                <div className="fg-grid-3">
                  {lines(o.achievements).map((a, i) => {
                    const [title, desc] = a.split("|");
                    return (
                      <article className="fg-card v-org-card v-org-ach" key={i}>
                        <span className="v-org-trophy" aria-hidden="true">🏆</span>
                        <h3>{title}</h3>
                        <p>{desc}</p>
                      </article>
                    );
                  })}
                </div>
              </section>

              <article className="fg-card v-org-card">
                <h2>Kontak Resmi</h2>
                <p className="v-org-contact">
                  {/* tebalkan bagian setelah label, mis. "Instagram: @veteran_esport" */}
                  {lines(o.contact).map((c, i) => {
                    const [label, ...rest] = c.split(":");
                    return <span key={i}>{rest.length ? <>{label}: <b>{rest.join(":").trim()}</b></> : c}</span>;
                  })}
                </p>
              </article>
            </>
          )}
        </DataState>
      </main>
    </>
  );
}