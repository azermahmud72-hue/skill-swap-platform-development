import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthShell } from "./auth/AuthShell";
import { useT } from "@/context/LanguageContext";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path d="M21.35 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h5.23a4.47 4.47 0 0 1-1.94 2.93v2.43h3.14c1.84-1.7 2.92-4.2 2.92-7.39Z" fill="#4285F4" />
      <path d="M12 22c2.64 0 4.85-.87 6.47-2.34l-3.14-2.43c-.87.58-1.98.92-3.33.92-2.56 0-4.73-1.73-5.5-4.06H3.25v2.55A9.98 9.98 0 0 0 12 22Z" fill="#34A853" />
      <path d="M6.5 14.1a5.99 5.99 0 0 1 0-3.82V7.73H3.25a10 10 0 0 0 0 8.92L6.5 14.1Z" fill="#FBBC05" />
      <path d="M12 5.85c1.43 0 2.7.49 3.7 1.45l2.78-2.78A9.93 9.93 0 0 0 12 2a10 10 0 0 0-8.75 5.73L6.5 10.28c.77-2.33 2.94-4.43 5.5-4.43Z" fill="#EA4335" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.51-3.23 0-1.44.64-2.2.46-3.06-.4C3.79 16.17 4.36 9.53 8.89 9.26c1.25.07 2.12.73 2.86.78.94-.19 1.84-.89 3.13-.8 1.06.07 2.03.54 2.68 1.4-2.78 1.64-2.12 5.36.63 6.41-.52 1.45-1.2 2.86-2.14 4.23ZM12.03 9.22c-.15-2.2 1.62-4.03 3.77-4.22.29 2.47-2.22 4.35-3.77 4.22Z" />
    </svg>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ simvol", passed: password.length >= 8 },
    { label: "Boyuk herf", passed: /[A-Z]/.test(password) },
    { label: "Kicik herf", passed: /[a-z]/.test(password) },
    { label: "Reqem", passed: /\d/.test(password) }
  ];
  const score = checks.filter((c) => c.passed).length;

  return (
    <div className="mt-3">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${
              i <= score ? (score <= 1 ? "bg-red-400" : score <= 2 ? "bg-yellow-400" : score <= 3 ? "bg-blue-400" : "bg-[#14a800]") : "bg-[#d5e0d5]"
            }`}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {checks.map((c) => (
          <span key={c.label} className={`text-xs ${c.passed ? "text-[#14a800]" : "text-[#9aaa97]"}`}>
            {c.passed ? "✓" : "○"} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function RegisterPage() {
  const t = useT();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const totalSteps = 3;
  const completion = Math.round((step / totalSteps) * 100);

  const canProceed = () => {
    if (step === 1) return firstName.trim().length > 0 && lastName.trim().length > 0;
    if (step === 2) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (step === 3) return password.length >= 8 && termsAccepted;
    return false;
  };

  const onSubmit = async () => {
    if (step < totalSteps) {
      setError("");
      setStep((s) => s + 1);
      return;
    }

    setError("");
    setLoading(true);
    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : t.register_error);
    } finally {
      setLoading(false);
    }
  };

  const stepInfo = [
    { icon: "👤", title: t.register_step1_title || "Ozunuzu tanidin", desc: t.register_step1_desc || "Ad ve soyadinizi daxil edin" },
    { icon: "📧", title: t.register_step2_title || "E-poct unvaniniz", desc: t.register_step2_desc || "Giris ucun istifade edeceyiniz e-poct" },
    { icon: "🔒", title: t.register_step3_title || "Hesabinizi qoruyun", desc: t.register_step3_desc || "Guclu bir sifre secin" }
  ];

  return (
    <AuthShell>
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs text-[#9aaa97]">
          <span>{t.register_step || "Addim"} {step}/{totalSteps}</span>
          <span>{completion}%</span>
        </div>
        <div className="mt-2 flex gap-1.5">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i < step ? "bg-[#14a800]" : "bg-[#d5e0d5]"}`} />
          ))}
        </div>
      </div>

      <div className="mb-6 text-center">
        <span className="text-4xl">{stepInfo[step - 1].icon}</span>
        <h1 className="mt-3 text-2xl font-bold text-[#001e00]">{stepInfo[step - 1].title}</h1>
        <p className="mt-2 text-sm text-[#5e6d55]">{stepInfo[step - 1].desc}</p>
      </div>

      {step === 1 && (
        <>
          <div className="space-y-3">
            <button type="button" disabled className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl border border-[#d5e0d5] bg-white py-3.5 text-sm font-semibold text-[#001e00] opacity-50">
              <GoogleIcon /> Google ile davam et
              <span className="ml-auto rounded-full bg-[#f2f7f2] px-2 py-0.5 text-[10px] font-bold text-[#9aaa97]">{t.coming_soon}</span>
            </button>
            <button type="button" disabled className="flex w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl border border-[#d5e0d5] bg-white py-3.5 text-sm font-semibold text-[#001e00] opacity-50">
              <AppleIcon /> Apple ile davam et
              <span className="ml-auto rounded-full bg-[#f2f7f2] px-2 py-0.5 text-[10px] font-bold text-[#9aaa97]">{t.coming_soon}</span>
            </button>
          </div>
          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#d5e0d5]" />
            <span className="text-xs text-[#9aaa97]">{t.login_or || "ve ya"}</span>
            <span className="h-px flex-1 bg-[#d5e0d5]" />
          </div>
        </>
      )}

      <div className="space-y-4">
        {step === 1 && (
          <div className="grid grid-cols-2 gap-4">
            <label className="text-sm font-semibold text-[#001e00]">
              {t.register_first_name}
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Adiniz"
                autoFocus
                className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] bg-white px-4 py-3.5 text-sm text-[#001e00] outline-none transition placeholder:text-[#9aaa97] focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20"
              />
            </label>
            <label className="text-sm font-semibold text-[#001e00]">
              {t.register_last_name}
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Soyadiniz"
                className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] bg-white px-4 py-3.5 text-sm text-[#001e00] outline-none transition placeholder:text-[#9aaa97] focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20"
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <label className="text-sm font-semibold text-[#001e00]">
            {t.register_email}
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoFocus
              placeholder="name@email.com"
              className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] bg-white px-4 py-3.5 text-sm text-[#001e00] outline-none transition placeholder:text-[#9aaa97] focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20"
            />
          </label>
        )}

        {step === 3 && (
          <>
            <label className="text-sm font-semibold text-[#001e00]">
              {t.register_password}
              <div className="relative mt-1.5">
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPassword ? "text" : "password"}
                  autoFocus
                  placeholder="Minimum 8 simvol"
                  className="w-full rounded-xl border border-[#d5e0d5] bg-white px-4 py-3.5 pr-16 text-sm text-[#001e00] outline-none transition placeholder:text-[#9aaa97] focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#14a800]">
                  {showPassword ? t.login_hide || "Gizle" : t.login_show || "Goster"}
                </button>
              </div>
            </label>
            <PasswordStrength password={password} />
            <label className="mt-4 flex items-start gap-3 text-sm text-[#5e6d55]">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#d5e0d5] text-[#14a800] focus:ring-[#14a800]"
              />
              <span>{t.register_terms || "Istifade Sertlerini ve Gizlilik Siyasetini qebul edirem"}</span>
            </label>
          </>
        )}
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      <div className="mt-8 flex gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => {
              setError("");
              setStep((s) => s - 1);
            }}
            className="rounded-xl border border-[#d5e0d5] px-6 py-3.5 text-sm font-semibold text-[#001e00] transition hover:bg-[#f2f7f2]"
          >
            ←
          </button>
        )}
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canProceed() || loading}
          className="flex-1 rounded-xl bg-[#14a800] py-3.5 text-sm font-semibold text-white transition hover:bg-[#108a00] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (t.register_finishing || "Tamamlanir...") : step < totalSteps ? `${t.register_next || "Davam et"} →` : (t.register_finish || "Hesab Yarat")}
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-[#5e6d55]">
        {t.register_has_account || "Hesabiniz var?"}{" "}
        <Link className="font-semibold text-[#14a800] hover:underline" to="/login">
          {t.register_login_link || "Daxil olun"}
        </Link>
      </p>
    </AuthShell>
  );
}
