import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { getDisplayName } from "@/utils/initials";

type ReviewItem = {
  id: string;
  skillTitle: string;
  rating: number;
  text: string;
  reviewer: string;
  date: string;
  type: "received" | "given";
};

export function ReviewsPage() {
  const t = useT();
  const { token, profile } = useAuth();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"received" | "given">("received");

  useEffect(() => {
    if (!token) {
      setReviews([]);
      setLoading(false);
      return;
    }

    let active = true;

    (async () => {
      try {
        const res = await apiRequest<{ sessions: any[] }>("/sessions?status=completed", { token });
        const sessions = res.sessions ?? [];
        const userId = profile?.id;
        const list: ReviewItem[] = [];

        for (const session of sessions) {
          const teacherId = session.teacherId?._id || session.teacherId;
          const isTeacher = teacherId === userId;
          const teacherName = getDisplayName({
            displayName: session.teacherId?.display_name,
            firstName: session.teacherId?.first_name,
            lastName: session.teacherId?.last_name
          });
          const studentName = getDisplayName({
            displayName: session.studentId?.display_name,
            firstName: session.studentId?.first_name,
            lastName: session.studentId?.last_name
          });

          if (isTeacher && session.studentReview?.rating) {
            list.push({
              id: `${session._id}-received-student`,
              skillTitle: session.skillTitle,
              rating: session.studentReview.rating,
              text: session.studentReview.text || "",
              reviewer: studentName,
              date: session.studentReview.createdAt || session.completedAt || "",
              type: "received"
            });
          }

          if (!isTeacher && session.teacherReview?.rating) {
            list.push({
              id: `${session._id}-received-teacher`,
              skillTitle: session.skillTitle,
              rating: session.teacherReview.rating,
              text: session.teacherReview.text || "",
              reviewer: teacherName,
              date: session.teacherReview.createdAt || session.completedAt || "",
              type: "received"
            });
          }

          if (isTeacher && session.teacherReview?.rating) {
            list.push({
              id: `${session._id}-given-teacher`,
              skillTitle: session.skillTitle,
              rating: session.teacherReview.rating,
              text: session.teacherReview.text || "",
              reviewer: studentName,
              date: session.teacherReview.createdAt || session.completedAt || "",
              type: "given"
            });
          }

          if (!isTeacher && session.studentReview?.rating) {
            list.push({
              id: `${session._id}-given-student`,
              skillTitle: session.skillTitle,
              rating: session.studentReview.rating,
              text: session.studentReview.text || "",
              reviewer: teacherName,
              date: session.studentReview.createdAt || session.completedAt || "",
              type: "given"
            });
          }
        }

        if (active) setReviews(list);
      } catch {
        if (active) setReviews([]);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [token, profile?.id]);

  const filtered = useMemo(() => reviews.filter((review) => review.type === tab), [reviews, tab]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#001e00]">{t.profile_reviews}</h1>

      <div className="flex gap-2">
        {(["received", "given"] as const).map((key) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={
              tab === key
                ? "rounded-full bg-[#14a800] px-4 py-2 text-sm font-semibold text-white"
                : "rounded-full border border-[#d5e0d5] px-4 py-2 text-sm font-semibold text-[#001e00] hover:border-[#14a800]"
            }
          >
            {key === "received" ? t.reviews_tab_received : t.reviews_tab_given} ({reviews.filter((review) => review.type === key).length})
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-[#9aaa97]">{t.messages_loading}</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#d5e0d5] py-12 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#14a800]/5">
            <Star className="h-10 w-10 text-[#14a800]" />
          </div>
          <h3 className="mt-4 text-xl font-bold text-[#001e00]">{t.reviews_empty_title}</h3>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((review) => (
            <article key={review.id} className="rounded-2xl border border-[#d5e0d5] bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#001e00]">{review.reviewer}</p>
                  <p className="text-xs text-[#9aaa97]">
                    {review.skillTitle}
                    {review.date ? ` · ${new Date(review.date).toLocaleDateString()}` : ""}
                  </p>
                </div>
                <span className="flex text-sm text-[#14a800]">
                  {Array.from({ length: review.rating }, (_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </span>
              </div>
              {review.text && <p className="mt-3 text-sm text-[#5e6d55]">{review.text}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
