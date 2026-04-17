import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

type NotificationItem = {
  _id: string;
  type: string;
  title: string;
  body?: string;
  isRead: boolean;
  createdAt: string;
};

export function NotificationsPage() {
  const t = useT();
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    let active = true;

    (async () => {
      try {
        const res = await apiRequest<{ notifications: NotificationItem[] }>("/notifications", { token });
        if (active) setNotifications(res.notifications ?? []);
      } catch {
        if (active) setNotifications([]);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [token]);

  const markAllRead = async () => {
    if (!token) return;
    await apiRequest("/notifications/read-all", { method: "PUT", token });
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#001e00]">{t.notifications_title}</h1>
          <p className="mt-1 text-sm text-[#5e6d55]">
            {unreadCount} {t.notifications_unread}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="rounded-xl border border-[#d5e0d5] px-4 py-2 text-sm font-semibold text-[#001e00] hover:bg-[#f2f7f2]"
          >
            {t.notifications_mark_all}
          </button>
        )}
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-[#9aaa97]">{t.messages_loading}</p>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#d5e0d5] py-12 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#14a800]/5">
            <Bell className="h-10 w-10 text-[#14a800]" />
          </div>
          <h3 className="mt-4 text-xl font-bold text-[#001e00]">{t.notifications_empty}</h3>
          <p className="mt-2 text-sm text-[#5e6d55]">{t.notifications_empty_desc}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((item) => (
            <article
              key={item._id}
              className={`rounded-xl border p-4 transition ${
                item.isRead ? "border-[#d5e0d5] bg-white" : "border-[#14a800]/30 bg-[#14a800]/5"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#001e00]">{item.title}</p>
                  {item.body && <p className="mt-1 text-xs text-[#5e6d55]">{item.body}</p>}
                </div>
                <span className="shrink-0 text-xs text-[#9aaa97]">{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
