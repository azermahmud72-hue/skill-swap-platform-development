import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthShell } from "./auth/AuthShell";
import { ForgotPasswordModal } from "../components/ForgotPasswordModal";
import { useT } from "@/context/LanguageContext";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        d="M21.35 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h5.23a4.47 4.47 0 0 1-1.94 2.93v2.43h3.14c1.84-1.7 2.92-4.2 2.92-7.39Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.64 0 4.85-.87 6.47-2.34l-3.14-2.43c-.87.58-1.98.92-3.33.92-2.56 0-4.73-1.73-5.5-4.06H3.25v2.55A9.98 9.98 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.5 14.1a5.99 5.99 0 0 1 0-3.82V7.73H3.25a10 10 0 0 0 0 8.92L6.5 14.1Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.85c1.43 0 2.7.49 3.7 1.45l2.78-2.78A9.93 9.93 0 0 0 12 2a10 10 0 0 0-8.75 5.73L6.5 10.28c.77-2.33 2.94-4.43 5.5-4.43Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function LoginPage() {
  const t = useT();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError(t.login_email_error);
      return;
    }
    if (password.length < 6) {
      setError(t.login_password_error);
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.login_error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthShell>
        <h1 className="text-center text-2xl font-bold text-[#001e00]">{t.login_title}</h1>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            disabled
            title={t.coming_soon}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#d5e0d5] bg-white py-3 text-sm font-semibold text-[#001e00] opacity-50 cursor-not-allowed"
          >
            <GoogleIcon /> {t.login_google}
            <span className="ml-auto rounded-full bg-[#f2f7f2] px-2 py-0.5 text-[10px] font-bold text-[#9aaa97]">{t.coming_soon}</span>
          </button>
        </div>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-[#d5e0d5]" />
          <span className="text-xs text-[#9aaa97]">{t.login_or}</span>
          <span className="h-px flex-1 bg-[#d5e0d5]" />
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <label className="mb-1.5 block text-sm font-semibold text-[#001e00]">
            {t.login_email}
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] bg-white px-4 py-3 text-sm text-[#001e00] outline-none transition placeholder:text-[#9aaa97] focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20"
              placeholder="name@email.com"
              type="email"
              required
            />
          </label>

          <label className="mb-1.5 block text-sm font-semibold text-[#001e00]">
            {t.login_password}
            <div className="relative mt-1.5">
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#d5e0d5] bg-white px-4 py-3 pr-16 text-sm text-[#001e00] outline-none transition placeholder:text-[#9aaa97] focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20"
                placeholder={t.login_password}
                type={showPassword ? "text" : "password"}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#14a800]"
              >
                {showPassword ? t.login_hide : t.login_show}
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between text-sm">
            <label className="inline-flex items-center gap-2 text-[#5e6d55]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#d5e0d5] text-[#14a800] focus:ring-[#14a800]"
              />
              {t.login_remember}
            </label>
            <button type="button" onClick={() => setIsForgotOpen(true)} className="font-medium text-[#14a800] hover:underline">
              {t.login_forgot}
            </button>
          </div>

          {error && <p className="text-sm text-[#d32f2f]">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#14a800] py-3.5 text-sm font-semibold text-white transition hover:bg-[#108a00] active:scale-[0.98] disabled:opacity-60"
          >
             {loading ? t.login_loading : t.login_submit}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#5e6d55]">
          {t.login_no_account}{" "}
          <Link className="font-semibold text-[#14a800] hover:underline" to="/register">
            {t.login_register_link}
          </Link>
        </p>

        <ForgotPasswordModal isOpen={isForgotOpen} onClose={() => setIsForgotOpen(false)} />
      </AuthShell>
    </>
  );
}
