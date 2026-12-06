export default function PublicPageHero({ title, description }) {
  return (
    <section className="public-page-hero">
      <div className="container">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </section>
  );
}
