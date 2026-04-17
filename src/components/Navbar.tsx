import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bell, Clock3, MessageSquare, Settings, LayoutDashboard, UserRound, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getDisplayName, getInitials } from "../utils/initials";
import { LanguageSwitcher, localeLabels } from "./LanguageSwitcher";
import { useLanguage, useT } from "@/context/LanguageContext";
import type { Locale } from "@/i18n";

export function Navbar() {
  const { profile, isAuthenticated, logout } = useAuth();
  const { locale, setLocale } = useLanguage();
  const t = useT();
  const [q, setQ] = useState("");
  const [isMegaOpen, setIsMegaOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const displayName = getDisplayName({
    displayName: profile?.display_name,
    firstName: profile?.first_name,
    lastName: profile?.last_name,
    email: profile?.email
  });

  const initials = useMemo(() => getInitials(displayName), [displayName]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!userMenuRef.current?.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  useEffect(() => {
    setIsUserMenuOpen(false);
    setIsMegaOpen(false);
  }, [location.pathname]);

  const handleSearch = () => {
    const value = q.trim();
    navigate(value ? `/explore?q=${encodeURIComponent(value)}` : "/explore");
    setQ("");
  };

  const categories = [
    t.cat_programming,
    t.cat_design,
    t.cat_music,
    t.cat_languages,
    t.cat_business,
    t.cat_fitness,
    t.cat_photo_video,
    t.cat_culinary,
    t.cat_math,
    t.cat_marketing
  ];

  const mobileLinks = [
    { to: "/explore", label: t.nav_explore },
    { to: "/how-it-works", label: t.nav_how_it_works }
  ];

  const mobileAuthLinks = isAuthenticated
    ? [
        { to: "/dashboard", label: t.nav_dashboard },
        { to: "/profile", label: t.nav_profile },
        { to: "/dashboard/messages", label: t.nav_messages },
        { to: "/dashboard/balance", label: t.nav_balance }
      ]
    : [
        { to: "/login", label: t.nav_login },
        { to: "/register", label: t.nav_register }
      ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#d5e0d5] bg-white">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="text-2xl font-black text-[#001e00]">
          SkillSwap<span className="text-[#14a800]">.</span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          <button
            type="button"
            onMouseEnter={() => setIsMegaOpen(true)}
            onClick={() => setIsMegaOpen((prev) => !prev)}
            className="text-sm font-medium text-[#001e00] underline-offset-4 hover:text-[#14a800] hover:underline"
          >
            {t.nav_explore} <span className="ml-1 text-xs">▾</span>
          </button>
          <Link to="/how-it-works" className="text-sm font-medium text-[#001e00] underline-offset-4 hover:text-[#14a800] hover:underline">
            {t.nav_how_it_works}
          </Link>
        </nav>

        <div className="hidden flex-1 lg:flex" />

        <div className="hidden items-center lg:flex">
          <div className="hidden items-center rounded-full border border-[#d5e0d5] bg-[#f2f7f2] px-3 lg:flex lg:min-w-[320px] xl:min-w-[400px] focus-within:border-[#14a800] focus-within:ring-2 focus-within:ring-[#14a800]/20">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#9aaa97]" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearch();
              }}
              placeholder={t.nav_search_placeholder}
              className="ml-2 w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-[#9aaa97]"
            />
          </div>
        </div>

        <div className="ml-4 hidden items-center gap-3 lg:flex">
          <LanguageSwitcher />
          <div className="h-5 w-px bg-[#e4e5e7]" />
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="text-sm font-semibold text-[#14a800] hover:underline">
                {t.nav_login}
              </Link>
              <Link to="/register" className="rounded-full bg-[#14a800] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#108a00]">
                {t.nav_register}
              </Link>
            </>
          ) : (
            <>
              <Link to="/dashboard/notifications" className="relative rounded-full p-2 text-[#001e00] transition hover:bg-[#f2f7f2] hover:text-[#14a800]">
                <Bell className="h-5 w-5" />
              </Link>
              <Link to="/dashboard/messages" className="relative rounded-full p-2 text-[#001e00] transition hover:bg-[#f2f7f2] hover:text-[#14a800]">
                <MessageSquare className="h-5 w-5" />
              </Link>
              <Link to="/dashboard/balance" className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#14a800]/10 to-[#14a800]/5 px-4 py-2 text-xs font-bold text-[#14a800] ring-1 ring-[#14a800]/20 transition hover:ring-[#14a800]/40">
                <Clock3 className="h-3.5 w-3.5" />
                {Number((profile as { time_balance?: number } | null)?.time_balance ?? 5).toFixed(1)} {t.balance_hour}
              </Link>
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((prev) => !prev)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#14a800] bg-white text-xs font-bold text-[#14a800] transition hover:bg-[#14a800] hover:text-white"
                >
                  {initials}
                </button>
                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[#d5e0d5] bg-white py-2 shadow-xl">
                    <div className="border-b border-[#d5e0d5] px-4 py-3">
                      <p className="text-sm font-semibold text-[#001e00]">{displayName}</p>
                      <p className="text-xs text-[#9aaa97]">{profile?.email}</p>
                    </div>
                    <Link to="/profile" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#001e00] hover:bg-[#f2f7f2]">
                      <UserRound className="h-4 w-4" />
                      {t.nav_profile}
                    </Link>
                    <Link to="/dashboard" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#001e00] hover:bg-[#f2f7f2]">
                      <LayoutDashboard className="h-4 w-4" />
                      {t.nav_dashboard}
                    </Link>
                    <Link to="/dashboard/settings" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#001e00] hover:bg-[#f2f7f2]">
                      <Settings className="h-4 w-4" />
                      {t.sidebar_settings}
                    </Link>
                    <div className="mt-1 border-t border-[#d5e0d5] pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          navigate("/");
                          setIsUserMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        {t.nav_logout}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#d5e0d5] text-[#001e00] lg:hidden"
          aria-label="Menu"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      {isMegaOpen && (
        <div className="border-t border-[#d5e0d5] bg-white" onMouseLeave={() => setIsMegaOpen(false)}>
          <div className="mx-auto grid max-w-7xl grid-cols-5 gap-4 px-4 py-4 sm:px-6 lg:px-8">
            {categories.map((cat) => (
              <Link key={cat} to={`/explore?cat=${encodeURIComponent(cat)}`} className="rounded-xl p-2 text-sm text-[#5e6d55] hover:bg-[#f2f7f2] hover:text-[#14a800]">
                {cat}
              </Link>
            ))}
          </div>
        </div>
      )}

      {location.pathname === "/" && (
        <div className="border-t border-[#d5e0d5] bg-white">
          <div className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 py-3 text-sm sm:px-6 lg:px-8">
            {categories.map((cat) => (
              <Link key={cat} to={`/explore?cat=${encodeURIComponent(cat)}`} className="whitespace-nowrap text-[#5e6d55] transition hover:text-[#14a800]">
                {cat}
              </Link>
            ))}
          </div>
        </div>
      )}

      {isMobileOpen && (
        <>
          <button
            type="button"
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
            aria-label="Close"
          />
          <aside className="fixed right-0 top-0 z-50 h-full w-[320px] max-w-[92vw] overflow-y-auto border-l border-[#d5e0d5] bg-white p-5 lg:hidden">
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold text-[#001e00]">{t.nav_menu}</p>
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                className="rounded-lg p-2 text-[#62646a] hover:bg-[#f2f7f2]"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-1">
              {mobileLinks.map((item) => (
                <Link key={item.to} to={item.to} onClick={() => setIsMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#001e00] hover:bg-[#f2f7f2]">
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-3 space-y-1 border-t border-[#e4e5e7] pt-3">
              {mobileAuthLinks.map((item) => (
                <Link key={item.to} to={item.to} onClick={() => setIsMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#001e00] hover:bg-[#f2f7f2]">
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="mt-4 border-t border-[#d5e0d5] pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#95979d]">Dil / Language</p>
              <div className="grid grid-cols-2 gap-2">
                {(["az", "tr", "ru", "en"] as Locale[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      setLocale(lang);
                      setIsMobileOpen(false);
                    }}
                    className={[
                      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                      locale === lang
                        ? "border border-[#14a800]/20 bg-[#14a800]/10 font-semibold text-[#14a800]"
                        : "border border-[#e4e5e7] text-[#62646a] hover:border-[#14a800]/30"
                    ].join(" ")}
                  >
                    <span className="text-xs font-bold">{localeLabels[lang].code}</span>
                    <span>{localeLabels[lang].native}</span>
                  </button>
                ))}
              </div>
            </div>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setIsMobileOpen(false);
                  navigate("/");
                }}
                className="mt-4 w-full rounded-lg border border-[#f0c9c9] px-3 py-2.5 text-sm font-semibold text-[#b42318] hover:bg-[#fff1f1]"
              >
                {t.nav_logout}
              </button>
            )}
          </aside>
        </>
      )}
    </header>
  );
}
