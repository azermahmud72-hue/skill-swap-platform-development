import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDisplayName, getInitials } from "../utils/initials";
import { useT } from "@/context/LanguageContext";
import {
  LayoutDashboard,
  BookOpen,
  Calendar,
  MessageSquare,
  Clock,
  Bell,
  Star,
  User,
  Settings,
  LogOut,
  type LucideIcon
} from "lucide-react";

export function DashboardLayout() {
  const t = useT();
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const displayName = getDisplayName({
    displayName: profile?.display_name,
    firstName: profile?.first_name,
    lastName: profile?.last_name,
    email: profile?.email
  });

  const balance = Number((profile as { time_balance?: number } | null)?.time_balance ?? 5);
  const avatar = profile?.photo_url ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=14a800&color=fff`;
  const initials = getInitials(displayName);

  const sidebarLinks: {
    to: string;
    label: string;
    icon: LucideIcon;
    end?: boolean;
  }[] = [
    { to: "/dashboard", icon: LayoutDashboard, label: t.sidebar_overview, end: true },
    { to: "/dashboard/skills", icon: BookOpen, label: t.sidebar_skills },
    { to: "/dashboard/sessions", icon: Calendar, label: t.sidebar_sessions },
    { to: "/dashboard/messages", icon: MessageSquare, label: t.sidebar_messages },
    { to: "/dashboard/balance", icon: Clock, label: t.sidebar_balance },
    { to: "/dashboard/notifications", icon: Bell, label: t.sidebar_notifications },
    { to: "/dashboard/reviews", icon: Star, label: t.sidebar_reviews },
    { to: "/profile", icon: User, label: t.sidebar_profile },
    { to: "/dashboard/settings", icon: Settings, label: t.sidebar_settings }
  ];

  const topTabs = [
    { to: "/explore", label: t.dashboard_tab_find, end: true },
    { to: "/dashboard/sessions", label: t.dashboard_tab_sessions },
    { to: "/dashboard/balance", label: t.dashboard_tab_finance }
  ];

  return (
    <div className="min-h-screen bg-[#f2f7f2] p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-t-2xl border-b border-[#d5e0d5] bg-white px-4">
          <div className="flex items-center gap-1">
            {topTabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  [
                    "relative rounded-t-xl px-4 py-3 text-sm font-semibold transition after:absolute after:bottom-0 after:left-3 after:h-0.5 after:w-[calc(100%-24px)] after:rounded-full after:transition",
                    isActive
                      ? "bg-[#eef9e8] text-[#0d3a0d] after:bg-[#14a800]"
                      : "text-[#5e6d55] hover:bg-[#f5faf2] hover:text-[#14a800] after:bg-transparent hover:after:bg-[#9ad88f]"
                  ].join(" ")
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="sticky top-20 hidden h-[calc(100vh-96px)] w-[260px] overflow-y-auto rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.06)] lg:block">
            <Link to="/profile" className="mb-4 flex items-center gap-3 rounded-xl bg-[#f2f7f2] p-3">
              {profile?.photo_url ? (
                <img src={avatar} alt={displayName} className="h-11 w-11 rounded-full border-2 border-[#14a800]/30 object-cover" />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#14a800]/30 bg-[#14a800] text-sm font-bold text-white">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#001e00]">{displayName}</p>
                <p className="text-xs font-medium text-[#14a800]">● {t.nav_active}</p>
              </div>
            </Link>

            <div className="mb-4 rounded-xl bg-gradient-to-r from-[#14a800] to-[#108a00] p-4 text-white">
              <p className="text-xs text-white/70">{t.nav_balance_label}</p>
              <p className="mt-1 text-2xl font-black">{balance.toFixed(1)} {t.balance_hour}</p>
              <Link to="/dashboard/balance" className="mt-2 inline-block text-xs text-white/80 underline hover:text-white">
                {t.nav_balance_history}
              </Link>
            </div>

            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#9aaa97]">{t.nav_user_panel}</p>
            <nav className="mt-2 space-y-1">
              {sidebarLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    [
                      "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                      isActive ? "border-l-[3px] border-[#14a800] bg-[#14a800]/10 pl-[9px] font-semibold text-[#14a800]" : "text-[#001e00] hover:bg-[#f2f7f2]"
                    ].join(" ")
                  }
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 rounded-xl border border-[#d5e0d5] bg-[#f2f7f2] p-4">
              <p className="text-sm font-bold text-[#001e00]">✨ {t.nav_expand_title}</p>
              <p className="mt-1 text-xs text-[#5e6d55]">{t.nav_expand_desc}</p>
              <Link to="/dashboard/skills" className="mt-3 inline-block rounded-lg bg-[#14a800] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#108a00]">
                {t.nav_add_skill}
              </Link>
            </div>

            <div className="mt-4 border-t border-[#d5e0d5] pt-3">
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                {t.nav_logout}
              </button>
            </div>
          </aside>

          <main className="min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
