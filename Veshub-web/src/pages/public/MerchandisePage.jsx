import { useMemo, useState } from "react";
import PublicPageHero from "../../components/common/PublicPageHero";
import { getSession } from "../../services/auth";
import Pagination from "../../components/common/Pagination";
import DataState from "../../components/common/DataState";
import ProductCard from "../../components/public/ProductCard";
import useFetch from "../../hooks/useFetch";
import { getProducts } from "../../services/veshub";

const PAGE_SIZE = 9;
const EMPTY = { search: "", group: "all", type: "all", availability: "all", sort: "default" };

export default function MerchandisePage() {
  const { data, loading, error } = useFetch(getProducts);
  const [draft, setDraft] = useState(EMPTY);
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);

  const list = useMemo(() => {
    const result = (data || []).filter((p) => {
      const inStock = p.total_stock > 0 && p.status !== "sold_out";
      return (
        p.name.toLowerCase().includes(filters.search.trim().toLowerCase()) &&
        (filters.group === "all" || (filters.group === "apparel" ? p.has_sizes : !p.has_sizes)) &&
        (filters.type === "all" || p.type === filters.type) &&
        (filters.availability === "all" || (filters.availability === "available" ? inStock : !inStock))
      );
    });
    if (filters.sort === "default") result.sort((a, b) => a.id - b.id);
    if (filters.sort === "newest") result.sort((a, b) => b.id - a.id);
    if (filters.sort === "price-asc") result.sort((a, b) => a.price - b.price);
    if (filters.sort === "price-desc") result.sort((a, b) => b.price - a.price);
    if (filters.sort === "name") result.sort((a, b) => a.name.localeCompare(b.name, "id"));
    return result;
  }, [data, filters]);

  const totalPages = Math.ceil(list.length / PAGE_SIZE);
  const set = (key) => (e) => setDraft((d) => ({ ...d, [key]: e.target.value }));

  const member = getSession()?.user?.role === "member";

  return (
    <>
      <PublicPageHero
        title="Merchandise VES"
        description={member ? "Harga diskon anggota dihitung otomatis dari persentase diskon tiap produk." : "Harga normal untuk pengunjung. Anggota Approved mendapat harga diskon setelah login."}
      />
      <main className="container fg-page">
        {member && <p className="v-callout v-callout-green v-merch-note">Kamu login sebagai anggota Approved. Harga coret = harga normal, harga emas = harga diskon anggota.</p>}
        <form
          className="fg-filters v-merch-filters"
          onSubmit={(e) => {
            e.preventDefault();
            setFilters(draft);
            setPage(1);
          }}
        >
          <label className="fg-field fg-grow">
            <span>Cari produk</span>
            <input type="search" placeholder="Cari nama produk..." value={draft.search} onChange={set("search")} />
          </label>
          <label className="fg-field">
            <span>Kategori</span>
            <select value={draft.group} onChange={set("group")}>
              <option value="all">Semua kategori</option>
              <option value="apparel">Apparel (berukuran)</option>
              <option value="accessories">Aksesoris</option>
            </select>
          </label>
          <label className="fg-field">
            <span>Jenis</span>
            <select value={draft.type} onChange={set("type")}>
              <option value="all">Semua jenis</option>
              <option value="batch">Batch (PO)</option>
              <option value="fixed">Stok tetap</option>
            </select>
          </label>
          <label className="fg-field">
            <span>Status</span>
            <select value={draft.availability} onChange={set("availability")}>
              <option value="all">Semua status</option>
              <option value="available">Tersedia</option>
              <option value="soldout">Habis</option>
            </select>
          </label>
          <label className="fg-field">
            <span>Urutkan</span>
            <select value={draft.sort} onChange={set("sort")}>
              <option value="default">Rekomendasi</option>
              <option value="newest">Terbaru</option>
              <option value="price-asc">Harga terendah</option>
              <option value="price-desc">Harga tertinggi</option>
              <option value="name">Nama A-Z</option>
            </select>
          </label>
          <button type="submit" className="fg-btn fg-btn-inline">Terapkan</button>
        </form>

        <DataState loading={loading} error={error}>
          {list.length ? (
            <div className="fg-grid-3">
              {list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((p) => <ProductCard key={p.id} product={p} member={member} />)}
            </div>
          ) : (
            <p className="data-state">Produk tidak ditemukan. Coba ubah kata kunci atau filter.</p>
          )}
          {/* Figma P08: katalog tanpa pagination bila produk muat satu halaman */}
          {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onChange={setPage} />}
        </DataState>
      </main>
    </>
  );
}