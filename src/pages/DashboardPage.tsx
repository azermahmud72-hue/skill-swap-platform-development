import { useAuth } from "../context/AuthContext";
import { getDisplayName } from "../utils/initials";
import { useT } from "@/context/LanguageContext";

function getGreeting(t: ReturnType<typeof useT>) {
  const hour = new Date().getHours();
  if (hour < 12) return t.greeting_morning;
  if (hour < 18) return t.greeting_afternoon;
  return t.greeting_evening;
}

export function DashboardPage() {
  const t = useT();
  const { profile } = useAuth();
  const displayName = getDisplayName({
    displayName: profile?.display_name,
    firstName: profile?.first_name,
    lastName: profile?.last_name,
    email: profile?.email
  });

  return (
    <section className="rounded-2xl border border-[#d5e0d5] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <h1 className="text-2xl font-bold text-[#001e00]">
        {getGreeting(t)}, {displayName}
      </h1>
      <p className="mt-2 text-[#5e6d55]">{t.greeting_subtitle}</p>
    </section>
  );
}
