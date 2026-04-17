import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../api/client";
import { VideoRoom } from "../../components/VideoRoom";
import { useT } from "@/context/LanguageContext";
import { getDisplayName } from "@/utils/initials";

export function VideoRoomPage() {
  const t = useT();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token, profile } = useAuth();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        if (!id) {
          if (mounted) setError(t.video_error);
          return;
        }

        const res = await apiRequest<{ session: any }>(`/sessions/${id}`, { token });
        if (!mounted) return;

        let nextSession = res.session;

        if (nextSession.status === "accepted") {
          const started = await apiRequest<{ session: any }>(`/sessions/${id}/start`, {
            method: "PUT",
            token
          });
          if (!mounted) return;
          nextSession = started.session;
        }

        if (nextSession.status !== "active") {
          setError(t.video_error);
          return;
        }

        setSession(nextSession);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : t.video_error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, [id, token, t.video_error]);

  const handleLeave = useCallback(async () => {
    try {
      if (id) {
        await apiRequest(`/sessions/${id}/end`, { method: "PUT", token });
      }
    } catch {
      // We still navigate back to the sessions list.
    }

    navigate("/dashboard/sessions");
  }, [id, token, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f2f7f2]">
        <p className="text-lg font-semibold text-[#5e6d55]">{t.video_loading}</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f2f7f2]">
        <p className="text-5xl">!</p>
        <p className="mt-4 text-lg font-bold text-[#001e00]">{error || t.video_error}</p>
        <button
          onClick={() => navigate("/dashboard/sessions")}
          className="mt-4 rounded-xl bg-[#14a800] px-6 py-3 text-sm font-semibold text-white hover:bg-[#108a00]"
        >
          {t.video_go_back}
        </button>
      </div>
    );
  }

  const displayName = getDisplayName({
    displayName: profile?.display_name,
    firstName: profile?.first_name,
    lastName: profile?.last_name,
    email: profile?.email
  });
  const teacherId = session.teacherId?._id || session.teacherId;
  const isTeacher = teacherId === profile?.id;
  const partner = isTeacher ? session.studentId : session.teacherId;
  const partnerName = getDisplayName({
    displayName: partner?.display_name,
    firstName: partner?.first_name,
    lastName: partner?.last_name,
    email: partner?.email
  });

  return (
    <div className="flex h-screen flex-col bg-[#001e00]">
      <div className="flex items-center justify-between border-b border-[#d5e0d5] bg-white px-6 py-2">
        <div className="flex items-center gap-4">
          <img
            src={
              partner?.photo_url ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(partnerName || "U")}&background=14a800&color=fff`
            }
            alt=""
            className="h-8 w-8 rounded-full border-2 border-[#14a800]/20"
          />
          <div>
            <p className="text-sm font-semibold text-[#001e00]">
              {partnerName} {" | "} {session.skillTitle}
            </p>
            <p className="text-xs text-[#9aaa97]">
              {isTeacher ? t.video_you_teach : t.video_you_learn} {" | "} {session.duration} {t.sessions_minutes}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1">
        <VideoRoom roomName={session.roomName} displayName={displayName} onLeave={handleLeave} />
      </div>
    </div>
  );
}
