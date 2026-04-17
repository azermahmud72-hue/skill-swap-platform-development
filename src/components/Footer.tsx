import { Link } from "react-router-dom";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useT } from "@/context/LanguageContext";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.5 8H16V5h-2.5C10.9 5 9 6.9 9 9.5V12H7v3h2v4h3v-4h2.4l.6-3H12V9.8c0-1 .5-1.8 1.5-1.8Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M6.5 9H4v10h2.5V9Zm-1.2-4A1.8 1.8 0 1 0 5.3 8.6 1.8 1.8 0 0 0 5.3 5ZM20 13.5c0-3-1.6-4.7-4.1-4.7a3.6 3.6 0 0 0-3.2 1.8V9H10v10h2.7v-5.6c0-1.5.8-2.4 2.1-2.4 1.2 0 1.9.8 1.9 2.4V19H20v-5.5Z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M4 4h3.6l4 5.7L16.7 4H20l-6.8 7.6L20 20h-3.6l-4.3-6.1L7 20H4l7-7.8L4 4Z" />
    </svg>
  );
}

const socialItems = [
  { Icon: FacebookIcon, href: "#", ariaLabel: "Facebook" },
  { Icon: InstagramIcon, href: "#", ariaLabel: "Instagram" },
  { Icon: LinkedinIcon, href: "#", ariaLabel: "LinkedIn" },
  { Icon: XIcon, href: "#", ariaLabel: "X" }
];

export function Footer() {
  const t = useT();
  return (
    <footer className="bg-[#001e00] pb-8 pt-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="text-2xl font-black text-white">
              SkillSwap<span className="text-[#14a800]">.</span>
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">{t.footer_desc}</p>
            <div className="mt-6 flex gap-3">
              {socialItems.map((s) => (
                <a
                  key={s.ariaLabel}
                  href={s.href}
                  aria-label={s.ariaLabel}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-xs font-bold text-white/60 transition hover:scale-110 hover:border-white/40 hover:text-white"
                >
                  <s.Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">{t.footer_platform}</p>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li><Link to="/explore" className="transition hover:text-white">{t.nav_explore}</Link></li>
              <li><Link to="/how-it-works" className="transition hover:text-white">{t.nav_how_it_works}</Link></li>
              <li><Link to="/explore" className="transition hover:text-white">{t.cat_all}</Link></li>
              <li><Link to="/explore" className="transition hover:text-white">{t.skills_title}</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">{t.footer_company}</p>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li><a href="#" className="transition hover:text-white">{t.footer_about}</a></li>
              <li><a href="#" className="transition hover:text-white">{t.footer_blog}</a></li>
              <li><a href="#" className="transition hover:text-white">{t.footer_careers}</a></li>
              <li><a href="mailto:info@skillswap.az" className="transition hover:text-white">{t.footer_contact}</a></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">{t.footer_legal}</p>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li><a href="#" className="transition hover:text-white">{t.footer_terms}</a></li>
              <li><a href="#" className="transition hover:text-white">{t.footer_privacy}</a></li>
              <li><a href="#" className="transition hover:text-white">{t.footer_cookies}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-white/60">© {new Date().getFullYear()} SkillSwap. {t.footer_rights}</p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-white/40">{t.footer_language}:</span>
              <LanguageSwitcher variant="footer" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
