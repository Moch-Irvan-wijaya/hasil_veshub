import { Routes, Route, Navigate, Link } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";

import HomePage from "./pages/public/HomePage";
import AboutPage from "./pages/public/AboutPage";
import DivisionPage from "./pages/public/DivisionPage";
import NewsPage from "./pages/public/NewsPage";
import NewsDetailPage from "./pages/public/NewsDetailPage";
import EventPage from "./pages/public/EventPage";
import EventDetailPage from "./pages/public/EventDetailPage";
import EventRegistrationPage from "./pages/public/EventRegistrationPage";
import MerchandisePage from "./pages/public/MerchandisePage";
import ProductDetailPage from "./pages/public/ProductDetailPage";
import CartPage from "./pages/public/CartPage";
import OrderPage from "./pages/public/OrderPage";
import OrderCheckPage from "./pages/public/OrderCheckPage";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import logo from "./pages/public/images/logo-veshub.png";
import Navbar from "./components/common/Navbar";
import { getSession } from "./services/auth";
import { MemberDashboard, MemberOrders, MemberOrderDetail, MemberEvents, MemberCommitteeForm, MemberCommittee, MemberProfile } from "./pages/dashboard/MemberPages";
import { AdminDashboard, AdminOrders, AdminEvents, AdminMembership, AdminProducts, AdminNews, AdminOrganization, AdminEventValidation, AdminDivisions, AdminTransactions, AdminAccounts } from "./pages/dashboard/AdminPages";

function ForbiddenPage() {
  return (
    <div className="auth-page forbidden-page">
      <Navbar />
      <main className="forbidden-content">
        <img src={logo} alt="Logo VES Hub" className="forbidden-logo" />
        <div className="forbidden-code">403</div>
        <h1>Akses ditolak</h1>
        <p>Akun ini tidak memiliki izin untuk mengakses halaman tersebut.</p>
        <Link to="/" className="auth-submit forbidden-button">Kembali ke Beranda</Link>
      </main>
    </div>
  );
}

function RoleGuard({ children, role }) {
  const session = getSession();
  if (!session) return <Navigate to="/login" replace />;
  if (session.user.role !== role) return <ForbiddenPage />;
  return children;
}

const pub = (element) => <PublicLayout>{element}</PublicLayout>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={pub(<HomePage />)} />
      <Route path="/tentang" element={pub(<AboutPage />)} />
      <Route path="/divisi" element={pub(<DivisionPage />)} />
      <Route path="/berita" element={pub(<NewsPage />)} />
      <Route path="/berita/:id" element={pub(<NewsDetailPage />)} />
      <Route path="/agenda" element={pub(<EventPage />)} />
      <Route path="/agenda/:id" element={pub(<EventDetailPage />)} />
      <Route path="/pendaftaran-peserta" element={pub(<EventRegistrationPage />)} />
      <Route path="/merchandise" element={pub(<MerchandisePage />)} />
      <Route path="/merchandise/:id" element={pub(<ProductDetailPage />)} />
      <Route path="/keranjang" element={pub(<CartPage />)} />
      <Route path="/pesanan" element={pub(<OrderPage />)} />
      <Route path="/cek-pesanan" element={pub(<OrderCheckPage />)} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/403" element={<ForbiddenPage />} />

      <Route path="/anggota/dashboard" element={<RoleGuard role="member"><MemberDashboard /></RoleGuard>} />
      <Route path="/anggota/pesanan" element={<RoleGuard role="member"><MemberOrders /></RoleGuard>} />
      <Route path="/anggota/pesanan/:id" element={<RoleGuard role="member"><MemberOrderDetail /></RoleGuard>} />
      <Route path="/anggota/event" element={<RoleGuard role="member"><MemberEvents /></RoleGuard>} />
      <Route path="/anggota/event/:id" element={<RoleGuard role="member">{pub(<EventDetailPage />)}</RoleGuard>} />
      <Route path="/anggota/event/:id/daftar" element={<RoleGuard role="member"><MemberCommitteeForm /></RoleGuard>} />
      <Route path="/anggota/kepanitiaan" element={<RoleGuard role="member"><MemberCommittee /></RoleGuard>} />
      <Route path="/anggota/profil" element={<RoleGuard role="member"><MemberProfile /></RoleGuard>} />
      <Route path="/admin/dashboard" element={<RoleGuard role="admin"><AdminDashboard /></RoleGuard>} />
      <Route path="/admin/pesanan" element={<RoleGuard role="admin"><AdminOrders /></RoleGuard>} />
      <Route path="/admin/event" element={<RoleGuard role="admin"><AdminEvents /></RoleGuard>} />
      <Route path="/admin/validasi-event" element={<RoleGuard role="admin"><AdminEventValidation /></RoleGuard>} />
      <Route path="/admin/divisi" element={<RoleGuard role="admin"><AdminDivisions /></RoleGuard>} />
      <Route path="/admin/keanggotaan" element={<RoleGuard role="admin"><AdminMembership /></RoleGuard>} />
      <Route path="/admin/produk" element={<RoleGuard role="admin"><AdminProducts /></RoleGuard>} />
      <Route path="/admin/berita" element={<RoleGuard role="admin"><AdminNews /></RoleGuard>} />
      <Route path="/admin/transaksi" element={<RoleGuard role="admin"><AdminTransactions /></RoleGuard>} />
      <Route path="/admin/akun" element={<RoleGuard role="admin"><AdminAccounts /></RoleGuard>} />
      <Route path="/admin/organisasi" element={<RoleGuard role="admin"><AdminOrganization /></RoleGuard>} />

      <Route path="*" element={pub(<h1 className="container fg-page">404 - Halaman tidak ditemukan</h1>)} />
    </Routes>
  );
}