import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MessageSquare, Clock3, CalendarDays } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getDisplayName } from "../../utils/initials";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";

function getGreeting(t: ReturnType<typeof useT>) {
  const hour = new Date().getHours();
  if (hour < 12) return t.greeting_morning;
  if (hour < 18) return t.greeting_afternoon;
  return t.greeting_evening;
}

export function DashboardHomePage() {
  const t = useT();
  const { profile, token } = useAuth();
  const displayName = getDisplayName({
    displayName: profile?.display_name,
    firstName: profile?.first_name,
    lastName: profile?.last_name,
    email: profile?.email
  });

  const firstName = displayName.split(" ")[0] ?? "User";
  const balance = Number((profile as { time_balance?: number } | null)?.time_balance ?? 5);
  const [dashStats, setDashStats] = useState({
    activeSessions: 0,
    taughtHours: 0,
    learnedHours: 0,
    upcomingSessions: [] as any[]
  });

  useEffect(() => {
    if (!token || !profile?.id) return;

    let mounted = true;

    (async () => {
      try {
        const res = await apiRequest<{ sessions: any[] }>("/sessions", { token });
        const sessions = res.sessions ?? [];
        let taughtHours = 0;
        let learnedHours = 0;
        let activeSessions = 0;
        const upcoming: any[] = [];

        for (const session of sessions) {
          const teacherId = session.teacherId?._id || session.teacherId;
          const studentId = session.studentId?._id || session.studentId;
          const isTeacher = teacherId === profile.id;
          const isParticipant = isTeacher || studentId === profile.id;
          if (!isParticipant) continue;

          const hours = Number(session.actualDuration || session.duration || 60) / 60;

          if (session.status === "active") activeSessions += 1;

          if (session.status === "completed") {
            if (isTeacher) taughtHours += hours;
            else learnedHours += hours;
          }

          if (session.status === "accepted" || session.status === "pending") {
            upcoming.push(session);
          }
        }

        if (!mounted) return;

        setDashStats({
          activeSessions,
          taughtHours: Math.round(taughtHours * 10) / 10,
          learnedHours: Math.round(learnedHours * 10) / 10,
          upcomingSessions: upcoming
            .sort(
              (a, b) =>
                new Date(a.scheduledAt || a.createdAt || 0).getTime() -
                new Date(b.scheduledAt || b.createdAt || 0).getTime()
            )
            .slice(0, 3)
        });
      } catch {
        if (!mounted) return;
        setDashStats({
          activeSessions: 0,
          taughtHours: 0,
          learnedHours: 0,
          upcomingSessions: []
        });
      }
    })();

    return () => {
      mounted = false;
    };
  }, [token, profile?.id]);

  const stats = [
    { label: t.stat_balance, value: `${balance.toFixed(1)} ${t.balance_hour}`, icon: <Clock3 className="h-6 w-6 text-[#14a800]" /> },
    { label: t.stat_active, value: String(dashStats.activeSessions), icon: <CalendarDays className="h-6 w-6 text-[#14a800]" /> },
    { label: t.stat_taught, value: `${dashStats.taughtHours} ${t.balance_hour}`, icon: <CalendarDays className="h-6 w-6 text-[#14a800]" /> },
    { label: t.stat_learned, value: `${dashStats.learnedHours} ${t.balance_hour}`, icon: <Search className="h-6 w-6 text-[#14a800]" /> }
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#001e00] to-[#14a800]/80 p-6 text-white">
        <h1 className="text-2xl font-bold">
          {getGreeting(t)}, {firstName}
        </h1>
        <p className="mt-2 text-sm text-white/80">{t.greeting_subtitle}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-white/12 px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(0,0,0,0.08)] transition hover:bg-white/18"
          >
            <Search className="h-4 w-4" />
            {t.cta_explore}
          </Link>
          <Link
            to="/dashboard/skills"
            className="rounded-lg border border-white/40 bg-transparent px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            {t.nav_add_skill}
          </Link>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.label} className="rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
            <div className="flex items-center justify-between">{stat.icon}</div>
            <p className="mt-3 text-2xl font-bold text-[#001e00]">{stat.value}</p>
            <p className="mt-1 text-sm text-[#5e6d55]">{stat.label}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link to="/explore" className="flex items-center gap-3 rounded-xl border border-[#d5e0d5] bg-white p-4 transition hover:border-[#14a800] hover:shadow-sm">
          <Search className="h-6 w-6 text-[#14a800]" />
          <div>
            <p className="font-semibold text-[#001e00]">{t.quick_search}</p>
            <p className="text-xs text-[#5e6d55]">{t.quick_search_desc}</p>
          </div>
        </Link>
        <Link to="/dashboard/messages" className="flex items-center gap-3 rounded-xl border border-[#d5e0d5] bg-white p-4 transition hover:border-[#14a800] hover:shadow-sm">
          <MessageSquare className="h-6 w-6 text-[#14a800]" />
          <div>
            <p className="font-semibold text-[#001e00]">{t.quick_messages}</p>
            <p className="text-xs text-[#5e6d55]">{t.quick_messages_desc}</p>
          </div>
        </Link>
        <Link to="/dashboard/balance" className="flex items-center gap-3 rounded-xl border border-[#d5e0d5] bg-white p-4 transition hover:border-[#14a800] hover:shadow-sm">
          <Clock3 className="h-6 w-6 text-[#14a800]" />
          <div>
            <p className="font-semibold text-[#001e00]">{t.quick_balance}</p>
            <p className="text-xs text-[#5e6d55]">
              {balance.toFixed(1)} {t.balance_hour}
            </p>
          </div>
        </Link>
      </section>

      {dashStats.upcomingSessions.length === 0 ? (
        <section className="rounded-2xl border-2 border-dashed border-[#d5e0d5] py-16 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#14a800]/5">
            <CalendarDays className="h-10 w-10 text-[#14a800]" />
          </div>
          <h3 className="mt-6 text-xl font-bold text-[#001e00]">{t.no_sessions_title}</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#5e6d55]">{t.no_sessions_desc}</p>
          <Link to="/explore" className="mt-6 inline-flex rounded-full bg-[#14a800] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]">
            {t.cta_explore}
          </Link>
        </section>
      ) : (
        <section className="space-y-4 rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#001e00]">{t.sessions_title}</h2>
              <p className="mt-1 text-sm text-[#5e6d55]">{t.sessions_desc}</p>
            </div>
            <Link to="/dashboard/sessions" className="text-sm font-semibold text-[#14a800] hover:underline">
              {t.sidebar_sessions}
            </Link>
          </div>
          <div className="space-y-3">
            {dashStats.upcomingSessions.map((session) => {
              const teacherId = session.teacherId?._id || session.teacherId;
              const isTeacher = teacherId === profile?.id;
              const partner = isTeacher ? session.studentId : session.teacherId;
              const partnerName = getDisplayName({
                displayName: partner?.display_name,
                firstName: partner?.first_name,
                lastName: partner?.last_name,
                email: partner?.email
              });

              return (
                <article key={session._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d5e0d5] p-4">
                  <div>
                    <p className="font-semibold text-[#001e00]">{session.skillTitle}</p>
                    <p className="mt-1 text-sm text-[#5e6d55]">
                      {partnerName} · {new Date(session.scheduledAt || session.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f2f7f2] px-3 py-1 text-xs font-semibold text-[#001e00]">{session.status}</span>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
