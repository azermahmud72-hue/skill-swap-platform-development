import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useT } from "@/context/LanguageContext";

const teachers = [
  { id: "featured-1", name: "Aysel Karimova", skill: "UI/UX Design", rating: 4.9, sessions: 124, avatar: "https://i.pravatar.cc/120?img=23" },
  { id: "featured-2", name: "Rauf Aliyev", skill: "React and TypeScript", rating: 4.8, sessions: 156, avatar: "https://i.pravatar.cc/120?img=15" },
  { id: "featured-3", name: "Leyla Mammadli", skill: "English Language", rating: 5, sessions: 98, avatar: "https://i.pravatar.cc/120?img=32" },
  { id: "featured-4", name: "Kamran Huseynov", skill: "Guitar Lessons", rating: 4.9, sessions: 112, avatar: "https://i.pravatar.cc/120?img=59" }
];

const testimonials = [
  { text: "Bir ayda React oyrenib evezinde Alman dili dersleri aldim.", name: "Narmin Qurbanli", role: "Frontend Developer" },
  { text: "Vaxt balansi sistemi cox edaletlidir ve motivasiya verir.", name: "Fuad Mammadov", role: "Product Manager" },
  { text: "Hem mentor tapdim, hem de oz bacariqlarimi paylasdim.", name: "Aynur Abbasova", role: "Designer" }
];

export function LandingPage() {
  const t = useT();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"teach" | "learn">("teach");
  const [searchTerm, setSearchTerm] = useState("");
  const [howTab, setHowTab] = useState<"teach" | "learn">("teach");

  const heading = activeTab === "teach" ? t.hero_title_teach : t.hero_title_learn;
  const searchPlaceholder = activeTab === "teach" ? t.hero_search_teach : t.hero_search_learn;
  const trends = useMemo(
    () => ["React", "Python", t.cat_music === "Music" ? "Guitar" : "Gitara", "UI/UX", t.cat_languages === "Languages" ? "English" : "Ingilis dili"],
    [t]
  );

  const localizedCategories = useMemo(
    () => [
      { slug: "programming", icon: "💻", name: t.cat_programming },
      { slug: "design", icon: "🎨", name: t.cat_design },
      { slug: "music", icon: "🎵", name: t.cat_music },
      { slug: "languages", icon: "🌍", name: t.cat_languages },
      { slug: "business", icon: "📊", name: t.cat_business },
      { slug: "fitness", icon: "💪", name: t.cat_fitness },
      { slug: "photo-video", icon: "📸", name: t.cat_photo_video },
      { slug: "culinary", icon: "🍳", name: t.cat_culinary },
      { slug: "math", icon: "📐", name: t.cat_math },
      { slug: "marketing", icon: "📢", name: t.cat_marketing }
    ],
    [t]
  );

  const steps =
    howTab === "teach"
      ? [
          { title: t.step_teach1_title, desc: t.step_teach1_desc },
          { title: t.step_teach2_title, desc: t.step_teach2_desc },
          { title: t.step_teach3_title, desc: t.step_teach3_desc }
        ]
      : [
          { title: t.step_learn1_title, desc: t.step_learn1_desc },
          { title: t.step_learn2_title, desc: t.step_learn2_desc },
          { title: t.step_learn3_title, desc: t.step_learn3_desc }
        ];

  return (
    <div className="bg-white">
      <section className="bg-[#f2f7f2] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h1 className="text-3xl font-extrabold leading-[1.05] tracking-tight text-[#001e00] sm:text-5xl lg:text-7xl">{heading}</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-[#5e6d55]">{t.hero_subtitle}</p>

          <div className="mt-8 inline-flex rounded-full border border-[#d5e0d5] bg-white p-1">
            <button
              onClick={() => setActiveTab("teach")}
              className={activeTab === "teach" ? "rounded-full bg-[#001e00] px-6 py-2.5 text-sm font-semibold text-white" : "rounded-full px-6 py-2.5 text-sm font-semibold text-[#5e6d55] hover:text-[#001e00]"}
            >
              {t.hero_tab_teach}
            </button>
            <button
              onClick={() => setActiveTab("learn")}
              className={activeTab === "learn" ? "rounded-full bg-[#001e00] px-6 py-2.5 text-sm font-semibold text-white" : "rounded-full px-6 py-2.5 text-sm font-semibold text-[#5e6d55] hover:text-[#001e00]"}
            >
              {t.hero_tab_learn}
            </button>
          </div>

          <div className="mx-auto mt-8 flex max-w-2xl items-center overflow-hidden rounded-full border-2 border-[#d5e0d5] bg-white pl-5 focus-within:border-[#14a800]">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#9aaa97]" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 border-none bg-transparent py-4 pl-3 text-base outline-none placeholder:text-[#9aaa97]"
              placeholder={searchPlaceholder}
            />
            <button
              onClick={() => {
                const q = searchTerm.trim();
                navigate(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
              }}
              className="rounded-r-full bg-[#14a800] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#108a00]"
            >
              {t.hero_search_button}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <span className="text-sm text-[#5e6d55]">{t.hero_trending}:</span>
            {trends.map((tag) => (
              <button
                key={tag}
                onClick={() => navigate(`/explore?q=${encodeURIComponent(tag)}`)}
                className="text-sm font-medium text-[#001e00] underline decoration-[#d5e0d5] underline-offset-4 hover:text-[#14a800] hover:decoration-[#14a800]"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-[#d5e0d5] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9aaa97]">{t.trusted_by}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-12">
            <div className="text-center"><p className="text-3xl font-bold text-[#001e00]">12,500+</p><p className="text-xs text-[#5e6d55]">{t.trusted_users}</p></div>
            <div className="h-8 w-px bg-[#d5e0d5]" />
            <div className="text-center"><p className="text-3xl font-bold text-[#001e00]">8,400+</p><p className="text-xs text-[#5e6d55]">{t.trusted_skills}</p></div>
            <div className="h-8 w-px bg-[#d5e0d5]" />
            <div className="text-center"><p className="text-3xl font-bold text-[#001e00]">45,000+</p><p className="text-xs text-[#5e6d55]">{t.trusted_hours}</p></div>
            <div className="h-8 w-px bg-[#d5e0d5]" />
            <div className="text-center"><p className="text-3xl font-bold text-[#001e00]">4.9</p><p className="text-xs text-[#5e6d55]">{t.trusted_rating}</p></div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-center text-3xl font-bold text-[#001e00] lg:text-4xl">{t.section_categories_title}</h2>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {localizedCategories.map((cat) => (
              <Link key={cat.slug} to={`/explore?cat=${cat.slug}`} className="group rounded-2xl border border-[#d5e0d5] bg-white p-8 text-center transition hover:border-[#14a800] hover:shadow-[0_2px_12px_rgba(20,168,0,0.08)]">
                <div className="mb-4 text-4xl text-[#14a800]">{cat.icon}</div>
                <p className="text-sm font-semibold text-[#001e00] group-hover:text-[#14a800]">{cat.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f2f7f2] py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-[#001e00] lg:text-4xl">{t.section_how_title}</h2>
            <p className="mt-4 text-lg text-[#5e6d55]">{t.section_how_subtitle}</p>
          </div>
          <div className="mt-8 flex justify-center">
            <div className="inline-flex rounded-full border border-[#d5e0d5] bg-white p-1">
              <button onClick={() => setHowTab("teach")} className={howTab === "teach" ? "rounded-full bg-[#001e00] px-6 py-2.5 text-sm font-semibold text-white" : "rounded-full px-6 py-2.5 text-sm font-semibold text-[#5e6d55] hover:text-[#001e00]"}>{t.section_how_tab_teach}</button>
              <button onClick={() => setHowTab("learn")} className={howTab === "learn" ? "rounded-full bg-[#001e00] px-6 py-2.5 text-sm font-semibold text-white" : "rounded-full px-6 py-2.5 text-sm font-semibold text-[#5e6d55] hover:text-[#001e00]"}>{t.section_how_tab_learn}</button>
            </div>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title} className="relative rounded-2xl bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                <span className="text-6xl font-black text-[#14a800]/10">{`0${index + 1}`}</span>
                <h3 className="mt-4 text-xl font-bold text-[#001e00]">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-[#5e6d55]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-bold text-[#001e00]">{t.section_teachers_title}</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {teachers.map((teacher) => (
              <div key={teacher.id} className="rounded-2xl border border-[#d5e0d5] bg-white p-6 transition hover:border-[#14a800] hover:shadow-md">
                <div className="flex items-center gap-4">
                  <img
                    src={teacher.avatar}
                    className="h-14 w-14 rounded-full border-2 border-[#14a800]/20 object-cover"
                    alt={teacher.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=e8f5e3&color=001e00`;
                    }}
                  />
                  <div>
                    <p className="font-semibold text-[#001e00]">{teacher.name}</p>
                    <p className="text-sm text-[#5e6d55]">{teacher.skill}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1">
                  <span className="font-bold text-[#14a800]">⭐ {teacher.rating.toFixed(1)}</span>
                  <span className="text-xs text-[#9aaa97]">({teacher.sessions} {t.teacher_sessions})</span>
                </div>
                <Link to={`/explore?q=${encodeURIComponent(teacher.skill)}`} className="mt-4 block w-full rounded-full border border-[#14a800] py-2 text-center text-sm font-semibold text-[#14a800] transition hover:bg-[#14a800] hover:text-white">
                  {t.teacher_view_profile}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f2f7f2] py-20">
        <h2 className="text-center text-3xl font-bold text-[#001e00]">{t.section_testimonials_title}</h2>
        <div className="mx-auto mt-12 grid max-w-7xl gap-6 px-4 lg:grid-cols-3">
          {testimonials.map((item, index) => (
            <div key={item.name} className="rounded-2xl bg-white p-8 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
              <div className="flex gap-1 text-[#14a800]">⭐⭐⭐⭐⭐</div>
              <p className="mt-4 italic leading-relaxed text-[#001e00]">"{item.text}"</p>
              <div className="mt-6 flex items-center gap-3">
                <img src={`https://i.pravatar.cc/80?img=${index + 40}`} className="h-10 w-10 rounded-full object-cover" alt={item.name} />
                <div>
                  <p className="font-semibold text-[#001e00]">{item.name}</p>
                  <p className="text-sm text-[#5e6d55]">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#001e00] py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-4xl font-bold text-white">{t.cta_title}</h2>
          <p className="mt-4 text-lg text-white/70">{t.cta_subtitle}</p>
          <div className="mt-8 flex justify-center gap-4">
            <Link to="/register" className="rounded-full bg-[#14a800] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#108a00]">{t.cta_button}</Link>
            <Link to="/explore" className="rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-[#001e00] transition hover:bg-[#f2f7f2]">{t.cta_explore || t.nav_explore || "Explore"}</Link>
          </div>
          <div className="mt-6 flex justify-center gap-6 text-sm text-white/50">
            <span>✓ {t.cta_free}</span>
            <span>✓ 12,500+ {t.trusted_users}</span>
            <span>✓ 4.9 {t.trusted_rating}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
