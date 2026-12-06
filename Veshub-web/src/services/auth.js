import api from "./api";

// Sesuai routes/api.php backend: POST /login dan POST /register
const LOGIN_PATH = import.meta.env.VITE_AUTH_LOGIN_PATH || "/login";
const REGISTER_PATH = import.meta.env.VITE_AUTH_REGISTER_PATH || "/register";

export function getSession() {
  const token = localStorage.getItem("veshub_token");
  const userJson = localStorage.getItem("veshub_user");
  if (!token || !userJson) return null;

  try {
    const user = JSON.parse(userJson);
    if (!user || !["member", "admin"].includes(user.role)) return null;
    return { token, user };
  } catch {
    localStorage.removeItem("veshub_user");
    localStorage.removeItem("veshub_token");
    return null;
  }
}

export async function login(credentials) {
  const response = await api.post(LOGIN_PATH, credentials);
  const payload = response.data?.data || response.data;
  const token = payload?.token;
  const user = payload?.user;

  if (!token || !user || !["member", "admin"].includes(user.role)) {
    throw new Error("Respons login tidak memiliki token atau role pengguna yang valid.");
  }

  localStorage.setItem("veshub_token", token);
  localStorage.setItem("veshub_user", JSON.stringify(user));
  return user;
}

export async function register(details) {
  return api.post(REGISTER_PATH, details);
}

export function logout() {
  // beri tahu server (abaikan jika gagal), lalu bersihkan data lokal
  api.post("/logout").catch(() => {});
  localStorage.removeItem("veshub_user");
  localStorage.removeItem("veshub_token");
  sessionStorage.removeItem("veshub_cart");
  window.dispatchEvent(new Event("veshub-cart-reset"));
}

export function getRequestErrorMessage(error) {
  const data = error.response?.data;
  if (data?.errors) {
    const first = Object.values(data.errors).flat()[0];
    if (first) return first;
  }
  if (data?.message) return data.message;
  if (error.request) return "Tidak dapat menghubungi server. Pastikan backend berjalan.";
  return error.message || "Terjadi kesalahan. Silakan coba lagi.";
}