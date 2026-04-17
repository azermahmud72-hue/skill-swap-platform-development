import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/api/client";
import { useT } from "@/context/LanguageContext";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  teacherId: string;
  teacherName: string;
  skillId: string;
  skillTitle: string;
};

export function SessionRequestModal({ isOpen, onClose, teacherId, teacherName, skillId, skillTitle }: Props) {
  const t = useT();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [duration, setDuration] = useState(60);
  const [scheduledAt, setScheduledAt] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    setScheduledAt(d.toISOString().slice(0, 16));
    setDuration(60);
    setNotes("");
    setLoading(false);
    setSuccess(false);
    setError("");
  }, [isOpen, skillId, teacherId]);

  if (!isOpen) return null;

  const onSubmit = async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      await apiRequest("/sessions", {
        method: "POST",
        token,
        body: {
          teacherId,
          skillId,
          skillTitle,
          scheduledAt,
          duration,
          format: "online",
          notes
        }
      });
      await apiRequest(`/messages/${teacherId}`, {
        method: "POST",
        token,
        body: {
          text: notes.trim()
            ? `Salam! "${skillTitle}" ucun sessiya telebi gonderdim. Qeyd: ${notes.trim()}`
            : `Salam! "${skillTitle}" ucun sessiya telebi gonderdim. Uygun oldugunuzda yazin, zehmet olmasa.`
        }
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xeta bas verdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        {success ? (
          <div className="py-8 text-center">
            <p className="text-5xl">✅</p>
            <h3 className="mt-4 text-xl font-bold text-[#001e00]">{t.session_request_success || "Teleb gonderildi!"}</h3>
            <p className="mt-2 text-sm text-[#5e6d55]">
              {teacherName} telebinizi qebul etdikden sonra derse baslaya bilersiniz.
            </p>
            <button onClick={onClose} className="mt-6 rounded-xl bg-[#14a800] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]">
              Tamam
            </button>
            <button
              onClick={() => {
                onClose();
                navigate(`/dashboard/messages?user=${teacherId}`);
              }}
              className="mt-3 rounded-xl border border-[#d5e0d5] px-6 py-2.5 text-sm font-semibold text-[#001e00] hover:bg-[#f2f7f2]"
            >
              Mesajlara kec
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold text-[#001e00]">📅 {t.session_request_title || "Sessiya Teleb Et"}</h2>
            <p className="mt-1 text-sm text-[#5e6d55]">
              {teacherName} - {skillTitle}
            </p>

            <div className="mt-6 space-y-4">
              <label className="text-sm font-semibold text-[#001e00]">
                {t.session_request_date || "Tarix ve saat"}
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800]"
                />
              </label>

              <label className="text-sm font-semibold text-[#001e00]">
                {t.session_request_duration || "Muddet"}
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800]"
                >
                  <option value={30}>30 deqiqe</option>
                  <option value={45}>45 deqiqe</option>
                  <option value={60}>60 deqiqe (1 saat)</option>
                  <option value={90}>90 deqiqe</option>
                  <option value={120}>120 deqiqe (2 saat)</option>
                </select>
              </label>

              <label className="text-sm font-semibold text-[#001e00]">
                {t.session_request_notes || "Qeyd"}
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="Ne oyrenmek istediyinizi yazin..."
                  className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800]"
                />
              </label>
            </div>

            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

            <div className="mt-6 flex gap-3">
              <button onClick={onClose} className="flex-1 rounded-xl border border-[#d5e0d5] py-3 text-sm font-semibold text-[#001e00] hover:bg-[#f2f7f2]">
                Legv et
              </button>
              <button
                onClick={onSubmit}
                disabled={loading}
                className="flex-1 rounded-xl bg-[#14a800] py-3 text-sm font-semibold text-white hover:bg-[#108a00] disabled:opacity-50"
              >
                {loading ? "Gonderilir..." : (t.session_request_send || "Teleb Gonder")}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
