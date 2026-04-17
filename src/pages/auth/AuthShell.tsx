import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useT } from "@/context/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export function AuthShell({ children }: { children: ReactNode }) {
  const t = useT();

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-[45%] bg-gradient-to-br from-[#001e00] via-[#003300] to-[#14a800] p-12 lg:flex lg:flex-col lg:justify-between">
        <div>
          <Link to="/" className="text-3xl font-black text-white">
            SkillSwap<span className="text-[#14a800]">.</span>
          </Link>
          <h2 className="mt-12 text-4xl font-bold leading-tight text-white">
            {t.auth_brand_title || "Bacariqlarini paylas, yenilerini oyren."}
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/60">
            {t.auth_brand_desc || "Dunyanin her yerinden insanlarla bacariq mubadilesi et. Pulsuzdur, edaletlidir."}
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {[11, 23, 32, 44, 59].map((n) => (
                <img key={n} src={`https://i.pravatar.cc/40?img=${n}`} className="h-8 w-8 rounded-full border-2 border-[#001e00]" alt="" />
              ))}
            </div>
            <p className="text-sm text-white/70">
              <span className="font-bold text-white">12,500+</span> {t.trusted_users || "istifadeci"}
            </p>
          </div>
          <div className="flex gap-6 text-sm text-white/50">
            <span>⭐ 4.9 {t.trusted_rating || "reytinq"}</span>
            <span>📚 8,400+ {t.trusted_skills || "bacariq"}</span>
            <span>⏱ 45,000+ {t.trusted_hours || "saat"}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between px-6 py-4 lg:px-12">
          <Link to="/" className="text-2xl font-black text-[#001e00] lg:hidden">
            SkillSwap<span className="text-[#14a800]">.</span>
          </Link>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-[480px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
