import api from "./api";

const d = (r) => r.data.data;
/** Respons bisa berupa array biasa atau paginasi Laravel ({ data: [...] }) */
export const listOf = (res) => (Array.isArray(res) ? res : res?.data ?? []);

/* ---------- Anggota ---------- */
export const myOrders = () => api.get("/member/orders").then(d);
export const myProfile = () => api.get("/member/profile").then(d);
export const saveProfile = (form) => api.post("/member/profile", form).then(d);
export const myRegistrations = () => api.get("/member/my-registrations").then(d);
export const registerCommittee = (eventId, position) =>
  api.post(`/member/events/${eventId}/register-committee`, { position }).then(d);
export const uploadMemberProof = (orderId, file) => {
  const form = new FormData();
  form.append("proof", file);
  return api.post(`/member/orders/${orderId}/payment`, form).then(d);
};

/* ---------- Admin ---------- */
export const adminGet = (url, params) => api.get(url, { params }).then(d);
export const adminPost = (url, body) => api.post(url, body).then(d);
export const adminPut = (url, body) => api.put(url, body).then(d);
export const adminDelete = (url) => api.delete(url).then(d);
/** Unggah gambar berita/produk; mengembalikan URL publiknya. */
export const adminUpload = (file) => {
  const form = new FormData();
  form.append("image", file);
  return api.post("/admin/uploads/image", form).then(d).then((x) => x.url);
};
