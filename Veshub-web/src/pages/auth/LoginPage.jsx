import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import Navbar from "../../components/common/Navbar";
import { AuthFooter } from "../../components/common/Footer";
import FormField from "../../components/common/FormField";
import logo from "../public/images/logo-veshub.png";
import { getRequestErrorMessage, login } from "../../services/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const status = searchParams.get("status");

  const handleLogin = async (event) => {
    event.preventDefault();
    setRequestError("");
    setSubmitting(true);

    try {
      const user = await login({ email, password });
      navigate(user.role === "admin" ? "/admin/dashboard" : "/anggota/dashboard");
    } catch (error) {
      const accountStatus = error.response?.data?.status;
      if (accountStatus === "pending" || accountStatus === "rejected") {
        setRequestError("");
        navigate(`/login?status=${accountStatus}`);
      } else {
        setRequestError(getRequestErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <Navbar />
      <main className="auth-wrapper auth-login-wrapper">
        <div className="auth-card auth-login-card">
          <img src={logo} alt="Logo VES Hub" className="auth-logo-image" />
          <h1>Masuk ke VES Hub</h1>
          <p className="auth-subtitle">Untuk Anggota dan Admin</p>
          {status === "pending" && (
            <div className="auth-alert auth-alert-warning">
              Akun Anda masih menunggu persetujuan admin. Anda belum dapat login.
            </div>
          )}
          {status === "rejected" && (
            <div className="auth-alert auth-alert-danger">
              Pendaftaran akun ditolak admin. Hubungi pengurus VES.
            </div>
          )}
          {requestError && <div className="auth-alert auth-alert-danger" role="alert">{requestError}</div>}

          <form onSubmit={handleLogin}>
            <FormField
              id="login-email"
              label="Email"
              type="email"
              placeholder="nama@student.upnjatim.ac.id"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
            <FormField
              id="login-password"
              label="Kata sandi"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              trailing={
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              }
            />
            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Memproses..." : "Masuk"}
            </button>
          </form>

          <div className="auth-switch">
            <strong><Link to="/register">Belum punya akun? Daftar sebagai anggota</Link></strong>
          </div>
          <p className="auth-help">Setelah login: Anggota diarahkan ke Dashboard Anggota, Admin ke Dashboard Admin. Akun admin dibuat lewat seeder (tanpa registrasi).</p>
        </div>
      </main>
      <AuthFooter />
    </div>
  );
}
