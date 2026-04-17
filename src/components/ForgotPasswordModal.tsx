import { useState } from "react";
import { useT } from "@/context/LanguageContext";

type ForgotPasswordModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const t = useT();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError(t.forgot_email_error);
      return;
    }

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSuccess(true);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.16)]">
        <h2 className="text-xl font-bold text-[#001e00]">{t.forgot_title}</h2>
        <p className="mt-2 text-sm text-[#5e6d55]">{t.forgot_desc}</p>

        {!success ? (
          <form onSubmit={onSubmit} className="mt-4 space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@email.com"
              className="w-full rounded-xl border border-[#d5e0d5] bg-white px-4 py-3 text-sm text-[#001e00] outline-none transition placeholder:text-[#9aaa97] focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20"
            />
            {error && <p className="text-sm text-[#d32f2f]">{error}</p>}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#d5e0d5] px-4 py-2.5 text-sm font-semibold text-[#001e00] hover:bg-[#f2f7f2]"
              >
                 {t.forgot_cancel}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#14a800] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#108a00] disabled:opacity-60"
              >
                {loading ? t.forgot_loading : t.forgot_submit}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 rounded-xl border border-[#d5e0d5] bg-[#f2f7f2] p-4">
            <p className="text-sm font-semibold text-[#001e00]">{t.forgot_success}</p>
            <p className="mt-1 text-sm text-[#5e6d55]">{t.forgot_check_email}</p>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#14a800] px-4 py-2 text-sm font-semibold text-white hover:bg-[#108a00]"
              >
                {t.forgot_close}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
