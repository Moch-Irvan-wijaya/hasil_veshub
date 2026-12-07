import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import Navbar from "../../components/common/Navbar";
import { AuthFooter } from "../../components/common/Footer";
import FormField from "../../components/common/FormField";
import { getRequestErrorMessage, register } from "../../services/auth";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nim, setNim] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();
    setEmailError("");
    setPasswordError("");
    setRequestError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@student\.upnjatim\.ac\.id$/.test(normalizedEmail)) {
      setEmailError("Gunakan email resmi kampus dengan domain @student.upnjatim.ac.id.");
      return;
    }
    if (password.length < 8) {
      setPasswordError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError("Konfirmasi kata sandi tidak sama.");
      return;
    }

    setSubmitting(true);
    try {
     await register({
      name,
      email: normalizedEmail,
      nim,
      phone,
      password,
    });
      setRegistrationComplete(true);
    } catch (error) {
      setRequestError(getRequestErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (registrationComplete) {
    return (
      <div className="auth-page">
        <Navbar />
        <main className="auth-wrapper auth-success-wrapper">
          <div className="auth-card auth-status-card">
            <div className="status-icon" aria-hidden="true">...</div>
            <h1>Menunggu persetujuan admin</h1>
            <span className="status-badge status-pending">Pending</span>
            <p>Akun baru dapat login setelah disetujui admin.</p>
            <p>Admin akan memeriksa data dan keabsahan email kampus.</p>
            <Link to="/" className="auth-submit auth-status-button">Kembali ke Beranda</Link>
          </div>
        </main>
        <AuthFooter />
      </div>
    );
  }

  return (
    <div className="auth-page">
      <Navbar />
      <main className="auth-wrapper auth-register-wrapper">
        <div className="auth-card auth-register-card">
          <h1>Daftar Akun Anggota</h1>
          <p className="auth-register-subtitle">Khusus mahasiswa kampus. Akun menunggu persetujuan admin.</p>

          {requestError && <div className="auth-alert auth-alert-danger" role="alert">{requestError}</div>}

          <form onSubmit={handleRegister}>
            <FormField
              id="register-name"
              label="Nama lengkap"
              placeholder="Nama lengkap"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
            />
            <FormField
              id="register-email"
              label="Email kampus"
              type="email"
              placeholder="nama@student.upnjatim.ac.id"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setEmailError("");
              }}
              error={emailError}
              autoComplete="email"
            />
            {!emailError && <p className="auth-hint">Gunakan email resmi mahasiswa dengan domain kampus.</p>}
            <FormField
              id="register-nim"
              label="NIM"
              placeholder="Nomor induk mahasiswa"
              value={nim}
              onChange={(event) => setNim(event.target.value)}
              autoComplete="off"
            />
            <FormField
              id="register-phone"
              label="Nomor HP"
              type="tel"
              placeholder="08xxxxxxxxxx"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
            />
            <FormField
              id="register-password"
              label="Kata sandi"
              type={showPassword ? "text" : "password"}
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setPasswordError("");
              }}
              error={passwordError}
              autoComplete="new-password"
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
            <FormField
              id="register-confirm-password"
              label="Konfirmasi kata sandi"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Ulangi kata sandi"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setPasswordError("");
              }}
              error={passwordError && password !== confirmPassword ? passwordError : ""}
              autoComplete="new-password"
              trailing={
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showConfirmPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  onClick={() => setShowConfirmPassword((visible) => !visible)}
                >
                  {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              }
            />
            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Memproses..." : "Daftar"}
            </button>
          </form>
          <div className="v-callout v-callout-blue">Pengunjung dari luar kampus tidak dapat mendaftar sebagai anggota.</div>

          <div className="auth-switch">
            <strong><Link to="/login">Sudah punya akun? Masuk</Link></strong>
          </div>
        </div>
      </main>
      <AuthFooter />
    </div>
  );
}

