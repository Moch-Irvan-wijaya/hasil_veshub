import api from "./api";
import { getSession } from "./auth";

/* ---------- Gambar produk: nama file dari database -> file di src/pages/public/images ---------- */
const images = import.meta.glob("../pages/public/images/*.{png,jpg,jpeg}", {
  eager: true,
  import: "default",
});

export function resolveImage(name) {
  if (!name) return null;
  if (/^https?:\/\//.test(name)) return name;
  const key = Object.keys(images).find((k) => k.toLowerCase().endsWith("/" + String(name).toLowerCase()));
  return key ? images[key] : null;
}

/* ---------- Format ---------- */
export const rupiah = (n) => "Rp" + Number(n || 0).toLocaleString("id-ID");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// API mengirim waktu UTC ("...Z"); ubah ke WIB (zona waktu app Laravel) -> "YYYY-MM-DD HH:MM:SS".
export const toWIB = (value) =>
  /(Z|[+-]\d{2}:?\d{2})$/.test(value || "")
    ? new Date(value).toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" })
    : value || "";

export function parseDT(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(toWIB(value));
  if (!m) return null;
  return { y: +m[1], mo: +m[2], d: +m[3], h: m[4], mi: m[5], month: MONTHS[+m[2] - 1] };
}
export const fmtDate = (v) => {
  const p = parseDT(v);
  return p ? `${p.d} ${p.month} ${p.y}` : "-";
};
export const fmtTime = (v) => {
  const p = parseDT(v);
  return p ? `${p.h}.${p.mi}` : "-";
};
export const isPast = (v) => {
  const p = parseDT(v);
  if (!p) return false;
  return new Date() > new Date(p.y, p.mo - 1, p.d, +p.h, +p.mi);
};

/* ---------- Produk ---------- */
export const isApparel = (p) => p.has_sizes;
export const memberPrice = (p) => Math.round(p.price * (1 - (p.member_discount_percent || 0) / 100));
export const sizeRange = (p) =>
  p.sizes?.length ? `Ukuran ${p.sizes[0].size}–${p.sizes[p.sizes.length - 1].size}` : "Tanpa ukuran";

/* ---------- Endpoint ---------- */
const data = (r) => r.data.data;

export const getStats = () => api.get("/stats").then(data);
export const getOrganization = () => api.get("/organization").then(data);
export const getDivisions = () => api.get("/divisions").then(data);
export const getProducts = () => api.get("/products").then(data);
export const getProduct = (id) => api.get(`/products/${id}`).then(data);
export const getNews = () => api.get("/news").then(data);
export const getNewsItem = (id) => api.get(`/news/${id}`).then(data);
export const getEvents = () => api.get("/events").then(data);
export const getEvent = (id) => api.get(`/events/${id}`).then(data);
export const registerParticipant = (id, payload) =>
  api.post(`/events/${id}/register-participant`, payload).then(data);

export const createOrder = (payload, asMember) =>
  api.post(asMember ? "/member/orders" : "/orders", payload).then(data);
export const getOrderByCode = (code) => api.get(`/orders/${encodeURIComponent(code.trim())}`).then(data);
export async function uploadProof(order, file) {
  const form = new FormData();
  form.append("proof", file);
  try {
    // pesanan pengunjung: pakai kode pesanan
    return (await api.post(`/orders/${encodeURIComponent(order.order_code)}/payment`, form)).data.data;
  } catch (e) {
    // pesanan milik anggota yang sedang login: endpoint anggota
    if (e.response?.status === 404 && getSession()?.user?.role === "member") {
      return (await api.post(`/member/orders/${order.id}/payment`, form)).data.data;
    }
    throw e;
  }
}