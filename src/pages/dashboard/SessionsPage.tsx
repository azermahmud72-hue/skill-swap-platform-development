import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

type SessionStatus = "pending" | "accepted" | "active" | "completed" | "cancelled";

type SessionItem = {
  _id: string;
  teacherId: { _id: string; display_name?: string; first_name?: string; last_name?: string; photo_url?: string };
  studentId: { _id: string; display_name?: string; first_name?: string; last_name?: string; photo_url?: string };
  skillTitle: string;
  scheduledAt: string;
  createdAt: string;
  duration: number;
  format: "online" | "in_person";
  status: SessionStatus;
};

function formatRelativeTime(iso: string, t: ReturnType<typeof useT>) {
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return t.sessions_now;
  if (hours < 24) return `${hours} ${t.sessions_hours_ago}`;
  return `${Math.floor(hours / 24)} ${t.sessions_days_ago}`;
}

export function SessionsPage() {
  const t = useT();
  const navigate = useNavigate();
  const { token, profile } = useAuth();
  const tabs: Array<{ key: SessionStatus; label: string }> = [
    { key: "pending", label: t.sessions_tab_pending },
    { key: "accepted", label: t.sessions_tab_upcoming },
    { key: "active", label: t.sessions_tab_active },
    { key: "completed", label: t.sessions_tab_completed },
    { key: "cancelled", label: t.sessions_tab_cancelled }
  ];
  const [active, setActive] = useState<SessionStatus>("pending");
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshSessions = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiRequest<{ sessions: SessionItem[] }>(`/sessions${active ? `?status=${active}` : ""}`, { token });
      setSessions(res.sessions ?? []);
    } catch (error) {
      console.error("Sessions load error:", error);
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [active, token]);

  useEffect(() => {
    void refreshSessions();
  }, [refreshSessions]);

  const filtered = useMemo(() => sessions.filter((s) => s.status === active), [sessions, active]);

  const getName = (u?: { display_name?: string; first_name?: string; last_name?: string }) =>
    u?.display_name || `${u?.first_name ?? ""} ${u?.last_name ?? ""}`.trim() || "Istifadeci";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#001e00]">{t.sessions_title}</h1>
        <p className="mt-1 text-sm text-[#5e6d55]">{t.sessions_desc}</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className={
              active === tab.key
                ? "rounded-full bg-[#14a800] px-4 py-2 text-sm font-semibold text-white shadow-sm"
                : "rounded-full border border-[#d5e0d5] px-4 py-2 text-sm font-semibold text-[#001e00] transition hover:border-[#14a800]"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-[#d5e0d5] bg-white p-6">
              <div className="h-4 w-24 rounded bg-[#d5e0d5]" />
              <div className="mt-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-[#d5e0d5]" />
                <div className="space-y-2">
                  <div className="h-4 w-32 rounded bg-[#d5e0d5]" />
                  <div className="h-3 w-20 rounded bg-[#d5e0d5]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#d5e0d5] py-16 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#14a800]/5">
            <span className="text-4xl">📅</span>
          </div>
          <h3 className="mt-6 text-xl font-bold text-[#001e00]">{t.sessions_empty}</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#5e6d55]">{t.sessions_empty_desc}</p>
          <Link to="/explore" className="mt-6 inline-flex rounded-full bg-[#14a800] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]">
            {t.cta_explore}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((session) => {
            const isTeacher = session.teacherId?._id === profile?.id;
            const partner = isTeacher ? session.studentId : session.teacherId;
            const partnerName = getName(partner);

            return (
              <article key={session._id} className="rounded-2xl border border-[#d5e0d5] bg-white p-6 transition hover:border-[#14a800] hover:shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-[#14a800]/30 bg-[#14a800]/10 px-3 py-1 text-xs font-semibold text-[#14a800]">
                    {tabs.find((x) => x.key === session.status)?.label}
                  </span>
                  <span className="text-xs text-[#9aaa97]">{formatRelativeTime(session.createdAt, t)}</span>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <img
                    src={partner?.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(partnerName)}&background=e8f5e3&color=001e00`}
                    alt={partnerName}
                    className="h-12 w-12 rounded-full border-2 border-[#14a800]/20"
                  />
                  <div>
                    <p className="font-semibold text-[#001e00]">{partnerName}</p>
                    <p className="text-sm font-medium text-[#14a800]">{session.skillTitle}</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#d5e0d5] pt-4 text-sm text-[#5e6d55]">
                  <span className="flex items-center gap-1">📅 {new Date(session.scheduledAt).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1">⏱ {session.duration} {t.sessions_minutes}</span>
                  <span className="flex items-center gap-1">{session.format === "online" ? `🖥 ${t.sessions_online}` : `📍 ${t.sessions_in_person}`}</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/dashboard/messages?user=${partner?._id ?? ""}`}
                    className="rounded-xl border border-[#d5e0d5] px-4 py-2 text-sm font-semibold text-[#001e00] transition hover:border-[#14a800] hover:bg-[#f2f7f2]"
                  >
                    💬 {t.nav_messages}
                  </Link>

                  {session.status === "pending" && isTeacher && (
                    <>
                      <button
                        onClick={async () => {
                          await apiRequest(`/sessions/${session._id}/accept`, { method: "PUT", token });
                          await refreshSessions();
                        }}
                        className="rounded-xl bg-[#14a800] px-4 py-2 text-sm font-semibold text-white hover:bg-[#108a00]"
                      >
                        ✓ {t.sessions_accept}
                      </button>
                      <button
                        onClick={async () => {
                          await apiRequest(`/sessions/${session._id}/reject`, { method: "PUT", token, body: { reason: "Rejected" } });
                          await refreshSessions();
                        }}
                        className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        ✕ {t.sessions_reject}
                      </button>
                    </>
                  )}

                  {session.status === "accepted" && (
                    <button
                      onClick={async () => {
                        await apiRequest(`/sessions/${session._id}/start`, { method: "PUT", token });
                        navigate(`/dashboard/session/${session._id}/room`);
                      }}
                      className="rounded-xl bg-[#14a800] px-4 py-2 text-sm font-semibold text-white hover:bg-[#108a00]"
                    >
                      🎥 {t.sessions_join}
                    </button>
                  )}

                  {session.status === "active" && (
                    <Link to={`/dashboard/session/${session._id}/room`} className="rounded-xl bg-[#14a800] px-4 py-2 text-sm font-semibold text-white hover:bg-[#108a00]">
                      🎥 {t.sessions_rejoin}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
