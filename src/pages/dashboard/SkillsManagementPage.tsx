import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BookOpen, Pencil, Trash2 } from "lucide-react";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

type SkillItem = {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  duration: number;
  format: string;
  is_active: boolean;
};

const LEVELS = ["beginner", "intermediate", "advanced", "expert"] as const;

export function SkillsManagementPage() {
  const t = useT();
  const { token } = useAuth();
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
  const levelLabels: Record<(typeof LEVELS)[number], string> = {
    beginner: t.level_beginner,
    intermediate: t.level_intermediate,
    advanced: t.level_advanced,
    expert: t.level_expert
  };

  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("intermediate");
  const [duration, setDuration] = useState(1);
  const [format, setFormat] = useState("online");

  const loadSkills = useCallback(async () => {
    if (!token) {
      setSkills([]);
      setLoading(false);
      return;
    }

    try {
      const res = await apiRequest<{ skills: SkillItem[] }>("/skills/my", { token });
      setSkills(res.skills ?? []);
    } catch {
      setSkills([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadSkills();
  }, [loadSkills]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory(categories[0]);
    setLevel("intermediate");
    setDuration(1);
    setFormat("online");
    setEditId(null);
    setShowForm(false);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token || !title.trim()) return;

    const body = {
      title: title.trim(),
      description,
      category,
      level,
      duration,
      format
    };

    if (editId) {
      await apiRequest(`/skills/${editId}`, { method: "PUT", token, body });
    } else {
      await apiRequest("/skills", { method: "POST", token, body });
    }

    resetForm();
    setLoading(true);
    await loadSkills();
  };

  const onEdit = (skill: SkillItem) => {
    setTitle(skill.title);
    setDescription(skill.description);
    setCategory(skill.category);
    setLevel((LEVELS.includes(skill.level as (typeof LEVELS)[number]) ? skill.level : "intermediate") as (typeof LEVELS)[number]);
    setDuration(skill.duration);
    setFormat(skill.format);
    setEditId(skill._id);
    setShowForm(true);
  };

  const onDelete = async (id: string) => {
    if (!token || !confirm(t.skills_delete_confirm)) return;
    await apiRequest(`/skills/${id}`, { method: "DELETE", token });
    setLoading(true);
    await loadSkills();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#001e00]">{t.skills_title}</h1>
          <p className="mt-1 text-sm text-[#5e6d55]">{t.settings_skills_desc}</p>
        </div>
        <button
          onClick={() => {
            if (showForm) resetForm();
            else {
              setEditId(null);
              setShowForm(true);
            }
          }}
          className="rounded-xl bg-[#14a800] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#108a00] focus:outline-none focus:ring-2 focus:ring-[#14a800]/30"
        >
          + {t.skills_add_title}
        </button>
      </div>

      {showForm && (
        <form onSubmit={onSubmit} className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
          <h2 className="text-lg font-bold text-[#001e00]">{editId ? t.skills_edit : t.skills_add_title}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#001e00]">
              {t.skills_form_title_label} *
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800]"
              />
            </label>
            <label className="text-sm font-semibold text-[#001e00]">
              {t.skills_form_category_label}
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800]"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold text-[#001e00]">
              {t.skills_form_level_label}
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as (typeof LEVELS)[number])}
                className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800]"
              >
                {LEVELS.map((item) => (
                  <option key={item} value={item}>
                    {levelLabels[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold text-[#001e00]">
              {t.skills_form_duration_label} ({t.balance_hour})
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800]"
              />
            </label>
            <label className="sm:col-span-2 text-sm font-semibold text-[#001e00]">
              {t.skills_form_description_label}
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800]"
              />
            </label>
          </div>
          <div className="mt-4 flex gap-3">
            <button type="submit" className="rounded-xl bg-[#14a800] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]">
              {editId ? t.settings_save : t.skills_add_title}
            </button>
            <button type="button" onClick={resetForm} className="rounded-xl border border-[#d5e0d5] px-5 py-2.5 text-sm font-semibold text-[#001e00] hover:bg-[#f2f7f2]">
              {t.skills_form_cancel}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-[#9aaa97]">{t.messages_loading}</p>
      ) : skills.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#d5e0d5] py-12 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#14a800]/5">
            <BookOpen className="h-10 w-10 text-[#14a800]" />
          </div>
          <h3 className="mt-4 text-xl font-bold text-[#001e00]">{t.skills_empty_title}</h3>
          <p className="mt-2 text-sm text-[#5e6d55]">{t.skills_empty_desc}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {skills.map((skill) => (
            <article key={skill._id} className="rounded-2xl border border-[#d5e0d5] bg-white p-6 transition hover:border-[#14a800]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-[#001e00]">{skill.title}</h3>
                  <p className="mt-1 text-xs text-[#9aaa97]">
                    {skill.category} · {levelLabels[(LEVELS.includes(skill.level as (typeof LEVELS)[number]) ? skill.level : "intermediate") as (typeof LEVELS)[number]]} · {skill.duration} {t.balance_hour}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    skill.is_active ? "bg-[#14a800]/10 text-[#14a800]" : "bg-red-50 text-red-500"
                  }`}
                >
                  {skill.is_active ? t.nav_active : t.skills_status_inactive}
                </span>
              </div>
              {skill.description && <p className="mt-3 text-sm text-[#5e6d55]">{skill.description}</p>}
              <div className="mt-4 flex gap-2">
                <button onClick={() => onEdit(skill)} className="inline-flex items-center gap-1 rounded-lg border border-[#d5e0d5] px-3 py-1.5 text-xs font-semibold text-[#001e00] hover:bg-[#f2f7f2]">
                  <Pencil className="h-3.5 w-3.5" /> {t.skills_edit}
                </button>
                <button onClick={() => onDelete(skill._id)} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" /> {t.skills_delete}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
