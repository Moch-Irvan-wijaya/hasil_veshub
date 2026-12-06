import { useState } from "react";
import PublicPageHero from "../../components/common/PublicPageHero";
import Pagination from "../../components/common/Pagination";
import DataState from "../../components/common/DataState";
import NewsCard from "../../components/public/NewsCard";
import useFetch from "../../hooks/useFetch";
import { getNews } from "../../services/veshub";

const PAGE_SIZE = 6;

export default function NewsPage() {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch(getNews);
  const list = data || [];
  const totalPages = Math.ceil(list.length / PAGE_SIZE);

  return (
    <>
      <PublicPageHero title="Berita" description="Berita dan pembaruan terbaru dari UKM VES." />
      <main className="container fg-page">
        <DataState loading={loading} error={error}>
          {list.length === 0 && <p className="data-state">Belum ada berita.</p>}
          <div className="fg-grid-3">
            {list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((item) => <NewsCard key={item.id} item={item} />)}
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </DataState>
      </main>
    </>
  );
}