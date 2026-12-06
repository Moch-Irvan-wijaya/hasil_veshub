/** Tampilan sementara saat data dari API sedang dimuat / gagal dimuat */
export default function DataState({ loading, error, children }) {
  if (loading) return <p className="data-state">Memuat data...</p>;
  if (error) return <p className="data-state data-state-error" role="alert">{error}</p>;
  return children;
}