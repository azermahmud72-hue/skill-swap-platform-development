import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useT } from "@/context/LanguageContext";
import { API_URL } from "@/api/client";
import { SessionRequestModal } from "@/components/SessionRequestModal";
import { useAuth } from "@/context/AuthContext";

type SkillItem = {
  _id: string;
  title: string;
  description?: string;
  category: string;
  duration?: number;
  rating?: number;
  total_sessions?: number;
  userId?: {
    _id: string;
    display_name?: string;
    first_name?: string;
    last_name?: string;
    photo_url?: string;
    location?: string;
  };
};

export function ExplorePage() {
  const t = useT();
  const { profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const selectedCategory = params.get("cat") ?? t.cat_all;

  const categories = [
    t.cat_all,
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

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      try {
        const q = params.get("q") || "";
        const cat = params.get("cat") || "";
        const url = `${API_URL}/skills?q=${encodeURIComponent(q)}&cat=${encodeURIComponent(cat)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (!active) return;
        setSkills(Array.isArray(data?.skills) ? data.skills : []);
      } catch (error) {
        console.error("Explore load error:", error);
        if (active) setSkills([]);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [params]);

  const filtered = useMemo(() => {
    const q = (params.get("q") ?? "").toLowerCase();
    return skills.filter((item) => {
      const byCat = selectedCategory === t.cat_all || item.category.toLowerCase() === selectedCategory.toLowerCase();
      const teacherName = (
        item.userId?.display_name || `${item.userId?.first_name ?? ""} ${item.userId?.last_name ?? ""}`.trim()
      ).toLowerCase();
      const bySearch = !q || item.title.toLowerCase().includes(q) || teacherName.includes(q);
      return byCat && bySearch;
    });
  }, [params, selectedCategory, skills, t.cat_all]);

  const openSessionModal = (skill: SkillItem) => {
    setSelectedSkill(skill);
  };

  return (
    <>
      <div className="min-h-screen bg-[#f2f7f2] py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
            <div className="flex items-center rounded-xl border border-[#d5e0d5] bg-[#f2f7f2] px-4 focus-within:border-[#14a800] focus-within:ring-2 focus-within:ring-[#14a800]/20">
              <svg className="h-5 w-5 text-[#9aaa97]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                className="flex-1 bg-transparent py-3 pl-3 text-sm outline-none placeholder:text-[#9aaa97]"
                placeholder={t.explore_search_placeholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                onClick={() => {
                  const next = new URLSearchParams(params);
                  if (search.trim()) next.set("q", search.trim());
                  else next.delete("q");
                  setParams(next);
                }}
                className="rounded-lg bg-[#14a800] px-5 py-2 text-sm font-semibold text-white hover:bg-[#108a00]"
              >
                {t.explore_search_btn}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    const next = new URLSearchParams(params);
                    if (cat === t.cat_all) next.delete("cat");
                    else next.set("cat", cat);
                    setParams(next);
                  }}
                  className={cat === selectedCategory ? "rounded-full bg-[#14a800] px-4 py-1.5 text-sm font-semibold text-white" : "rounded-full border border-[#d5e0d5] px-4 py-1.5 text-sm font-semibold text-[#001e00] transition hover:border-[#14a800]"}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-[#5e6d55]">
              <span className="font-semibold text-[#001e00]">{filtered.length}</span> {t.explore_results_found || "bacariq tapildi"}
            </p>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              <div className="col-span-full grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="animate-pulse rounded-2xl border border-[#d5e0d5] bg-white">
                    <div className="h-36 rounded-t-2xl bg-[#f2f7f2]" />
                    <div className="space-y-3 p-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-[#d5e0d5]" />
                        <div className="space-y-1.5">
                          <div className="h-3 w-24 rounded bg-[#d5e0d5]" />
                          <div className="h-2 w-16 rounded bg-[#d5e0d5]" />
                        </div>
                      </div>
                      <div className="h-4 w-40 rounded bg-[#d5e0d5]" />
                      <div className="h-3 w-24 rounded bg-[#d5e0d5]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="col-span-full rounded-2xl border-2 border-dashed border-[#d5e0d5] py-16 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#14a800]/5">
                  <span className="text-4xl">🔍</span>
                </div>
                <h3 className="mt-6 text-xl font-bold text-[#001e00]">{t.explore_empty}</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm text-[#5e6d55]">{t.explore_empty_desc}</p>
              </div>
            ) : (
              filtered.map((skill) => {
                const teacherId = skill.userId?._id ?? "";
                const teacherName = skill.userId?.display_name || `${skill.userId?.first_name ?? ""} ${skill.userId?.last_name ?? ""}`.trim() || "Istifadeci";
                const isOwnSkill = teacherId === profile?.id;

                return (
                  <Link key={skill._id} to={`/profile/${teacherId}`} className="group overflow-hidden rounded-2xl border border-[#d5e0d5] bg-white transition-all duration-300 hover:scale-[1.015] hover:border-[#14a800] hover:shadow-[0_8px_30px_rgba(20,168,0,0.12)]">
                    <div className="relative flex h-36 items-center justify-center bg-gradient-to-br from-[#14a800]/15 to-[#001e00]/5">
                      <span className="text-6xl opacity-20">📚</span>
                      <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold">{skill.category}</span>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-3">
                        <img
                          className="h-10 w-10 rounded-full border-2 border-[#14a800]/20"
                          src={skill.userId?.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(skill.userId?.display_name || "U")}&background=e8f5e3&color=001e00`}
                          alt={skill.userId?.display_name || "User"}
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#001e00]">{teacherName}</p>
                          <p className="text-xs text-[#9aaa97]">{skill.userId?.location || "-"}</p>
                        </div>
                      </div>
                      <h3 className="mt-3 line-clamp-2 font-bold text-[#001e00] group-hover:text-[#14a800]">{skill.title}</h3>
                      <div className="mt-3 flex items-center gap-2 text-sm">
                        <span className="font-bold text-[#001e00]">⭐ {(skill.rating ?? 0).toFixed(1)}</span>
                        <span className="text-[#9aaa97]">({skill.total_sessions ?? 0} {t.explore_sessions})</span>
                      </div>
                      <div className="mt-4 flex justify-between border-t border-[#d5e0d5] pt-3 text-xs">
                        <span className="text-[#5e6d55]">{t.explore_duration}</span>
                        <span className="font-bold text-[#001e00]">{skill.duration ?? 1} {t.balance_hour}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          if (!isOwnSkill) openSessionModal(skill);
                        }}
                        disabled={isOwnSkill}
                        className="mt-3 w-full rounded-xl bg-[#14a800] py-2.5 text-sm font-semibold text-white transition hover:bg-[#108a00] disabled:cursor-not-allowed disabled:bg-[#d5e0d5] disabled:text-[#5e6d55]"
                      >
                        📅 {isOwnSkill ? t.nav_add_skill : (t.profile_request_session || "Sessiya Teleb Et")}
                      </button>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>

      <SessionRequestModal
        isOpen={Boolean(selectedSkill)}
        onClose={() => setSelectedSkill(null)}
        teacherId={selectedSkill?.userId?._id ?? ""}
        teacherName={selectedSkill?.userId?.display_name || `${selectedSkill?.userId?.first_name ?? ""} ${selectedSkill?.userId?.last_name ?? ""}`.trim()}
        skillId={selectedSkill?._id ?? ""}
        skillTitle={selectedSkill?.title ?? ""}
      />
    </>
  );
}
