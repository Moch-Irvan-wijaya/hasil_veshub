export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="page-pagination" aria-label="Navigasi halaman">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Sebelumnya">‹</button>
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
        <button
          type="button"
          key={pageNumber}
          className={page === pageNumber ? "active" : ""}
          aria-current={page === pageNumber ? "page" : undefined}
          onClick={() => onChange(pageNumber)}
        >
          {pageNumber}
        </button>
      ))}
      <button type="button" disabled={page === totalPages} onClick={() => onChange(page + 1)} aria-label="Berikutnya">›</button>
    </nav>
  );
}
