import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";

type TxItem = {
  id: string;
  type: "earn" | "spend";
  amount: number;
  description: string;
  date: string;
};

export function BalancePage() {
  const t = useT();
  const { profile, token } = useAuth();
  const balance = Number((profile as any)?.time_balance ?? 5);
  const [transactions, setTransactions] = useState<TxItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    (async () => {
      try {
        const res = await apiRequest<{ sessions: any[] }>("/sessions?status=completed", { token });
        const sessions = res.sessions ?? [];
        const userId = profile?.id;

        const txList: TxItem[] = sessions.map((s) => {
          const isTeacher = (s.teacherId?._id || s.teacherId) === userId;
          const actualHours = Math.max(0.5, (s.actualDuration || s.duration || 60) / 60);
          const partnerName = isTeacher
            ? s.studentId?.display_name || `${s.studentId?.first_name ?? ""} ${s.studentId?.last_name ?? ""}`.trim() || "İstifadəçi"
            : s.teacherId?.display_name || `${s.teacherId?.first_name ?? ""} ${s.teacherId?.last_name ?? ""}`.trim() || "İstifadəçi";

          return {
            id: s._id,
            type: isTeacher ? "earn" as const : "spend" as const,
            amount: Math.round(actualHours * 10) / 10,
            description: `${s.skillTitle} — ${partnerName}`,
            date: s.completedAt
              ? new Date(s.completedAt).toLocaleDateString()
              : new Date(s.createdAt).toLocaleDateString()
          };
        });

        setTransactions(txList);
      } catch {
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [token, profile?.id]);

  const earned = transactions.filter((t) => t.type === "earn").reduce((sum, t) => sum + t.amount, 0);
  const spent = transactions.filter((t) => t.type === "spend").reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-[#001e00] to-[#14a800] p-8 text-white">
        <p className="text-sm text-white/60">{t.balance_current}</p>
        <p className="mt-2 text-5xl font-black">{balance.toFixed(1)} {t.balance_hour}</p>
        <p className="mt-2 text-sm text-white/60">≈ {balance.toFixed(1)} {t.balance_approx}</p>

        <div className="mt-6 flex gap-6">
          <div className="rounded-xl bg-white/10 px-4 py-3">
            <p className="text-xs text-white/60">{t.balance_earned}</p>
            <p className="text-lg font-bold">+{earned.toFixed(1)} {t.balance_hour}</p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3">
            <p className="text-xs text-white/60">{t.balance_spent}</p>
            <p className="text-lg font-bold">-{spent.toFixed(1)} {t.balance_hour}</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <h2 className="text-lg font-bold text-[#001e00]">{t.balance_history}</h2>
        <div className="mt-4">
          {loading ? (
            <p className="py-8 text-center text-sm text-[#9aaa97]">Yüklənir...</p>
          ) : transactions.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-[#d5e0d5] py-8 text-center">
              <p className="text-3xl">💰</p>
              <p className="mt-2 text-sm font-semibold text-[#001e00]">Hələ transaksiya yoxdur</p>
              <p className="mt-1 text-xs text-[#9aaa97]">İlk sessiyanızdan sonra burada görünəcək.</p>
            </div>
          ) : (
            transactions.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b border-[#d5e0d5] py-4 last:border-0">
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold ${
                      item.type === "earn" ? "bg-[#14a800]/10 text-[#14a800]" : "bg-red-50 text-red-500"
                    }`}
                  >
                    {item.type === "earn" ? "↑" : "↓"}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#001e00]">{item.description}</p>
                    <p className="text-xs text-[#9aaa97]">{item.date}</p>
                  </div>
                </div>
                <span className={`text-sm font-bold ${item.type === "earn" ? "text-[#14a800]" : "text-red-500"}`}>
                  {item.type === "earn" ? "+" : "-"}
                  {item.amount} {t.balance_hour}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
