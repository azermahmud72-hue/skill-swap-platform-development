import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin, Pencil, Star, BookOpen } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getDisplayName } from "../utils/initials";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";

type ReviewItem = {
  id: string;
  text: string;
  rating: number;
  reviewer: string;
  date: string;
};

type ViewedProfile = {
  id: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  display_name?: string;
  photo_url?: string;
  location?: string;
  bio?: string;
  skills?: string[];
};

type ProfileActivity = {
  stats: {
    totalSessions: number;
    avgRating: number;
    hoursTaught: number;
    successRate: number;
  };
  reviews: ReviewItem[];
};

export function ProfilePage() {
  const { profile, token } = useAuth();
  const { uid } = useParams();
  const t = useT();
  const [viewedProfile, setViewedProfile] = useState<ViewedProfile | null>(profile);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [stats, setStats] = useState({ totalSessions: 0, avgRating: 0, hoursTaught: 0, successRate: 0 });
  const [skills, setSkills] = useState<string[]>([]);

  const isOwnProfile = !uid || uid === profile?.id;

  useEffect(() => {
    if (isOwnProfile) setViewedProfile(profile);
  }, [isOwnProfile, profile]);

  useEffect(() => {
    if (!token) return;

    let active = true;

    (async () => {
      try {
        if (isOwnProfile) {
          const [activityRes] = await Promise.all([
            apiRequest<ProfileActivity>("/users/me/activity", { token }).catch(async () => {
              if (!profile?.id) return { stats: { totalSessions: 0, avgRating: 0, hoursTaught: 0, successRate: 0 }, reviews: [] };
              return apiRequest<ProfileActivity>(`/users/${profile.id}/activity`, { token });
            })
          ]);

          if (!active) return;
          setStats(activityRes.stats);
          setReviews(activityRes.reviews);
          setSkills((profile as { skills?: string[] } | null)?.skills ?? []);
          return;
        }

        if (!uid) return;

        const [userRes, skillsRes, activityRes] = await Promise.all([
          apiRequest<{ user: ViewedProfile }>(`/users/${uid}`, { token }),
          apiRequest<{ skills: Array<{ title?: string }> }>(`/skills/user/${uid}`, { token }),
          apiRequest<ProfileActivity>(`/users/${uid}/activity`, { token })
        ]);

        if (!active) return;

        setViewedProfile(userRes.user);
        setSkills(
          Array.from(
            new Set(
              (userRes.user.skills ?? []).concat(
                (skillsRes.skills ?? []).map((item) => item.title).filter((item): item is string => Boolean(item))
              )
            )
          )
        );
        setStats(activityRes.stats);
        setReviews(activityRes.reviews);
      } catch {
        if (!active) return;
        setStats({ totalSessions: 0, avgRating: 0, hoursTaught: 0, successRate: 0 });
        setReviews([]);
        setSkills((isOwnProfile ? (profile as { skills?: string[] } | null)?.skills : []) ?? []);
      }
    })();

    return () => {
      active = false;
    };
  }, [isOwnProfile, profile, token, uid]);

  const displayName = useMemo(
    () =>
      getDisplayName({
        displayName: viewedProfile?.display_name,
        firstName: viewedProfile?.first_name,
        lastName: viewedProfile?.last_name,
        email: viewedProfile?.email
      }),
    [viewedProfile]
  );

  const hasActivity = stats.totalSessions > 0;

  return (
    <div className="min-h-screen bg-[#f2f7f2] px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="h-48 rounded-t-2xl bg-gradient-to-r from-[#14a800]/30 via-[#001e00]/5 to-[#14a800]/20" />

        <div className="relative rounded-b-2xl bg-white px-8 pb-8 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
          <img
            src={viewedProfile?.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=14a800&color=fff&size=112`}
            alt={displayName}
            className="absolute -top-14 left-8 h-28 w-28 rounded-full border-4 border-white object-cover shadow-md"
          />

          <div className="flex flex-wrap items-start justify-between gap-4 pt-20">
            <div>
              <h1 className="text-2xl font-bold text-[#001e00]">{displayName}</h1>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-[#5e6d55]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {viewedProfile?.location || t.profile_location_missing}
                </span>
                <span className="text-[#14a800]">● {t.nav_active}</span>
              </p>
            </div>
            {isOwnProfile ? (
              <Link to="/dashboard/settings" className="inline-flex items-center gap-2 rounded-xl border border-[#d5e0d5] px-5 py-2.5 text-sm font-semibold text-[#001e00] hover:bg-[#f2f7f2]">
                <Pencil className="h-4 w-4" />
                {t.profile_edit}
              </Link>
            ) : (
              <Link to="/dashboard/messages" className="rounded-xl bg-[#14a800] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]">
                {t.profile_request_session}
              </Link>
            )}
          </div>

          {hasActivity ? (
            <div className="mt-6 flex flex-wrap gap-4 border-t border-[#d5e0d5] pt-6 sm:gap-8">
              <div className="text-center">
                <p className="text-xl font-bold text-[#001e00]">{stats.hoursTaught.toFixed(1)}</p>
                <p className="text-xs text-[#5e6d55]">{t.profile_hours_taught}</p>
              </div>
              <div className="h-10 w-px bg-[#d5e0d5]" />
              <div className="text-center">
                <p className="inline-flex items-center gap-1 text-xl font-bold text-[#001e00]">
                  <Star className="h-5 w-5 fill-current text-[#14a800]" />
                  {stats.avgRating.toFixed(1)}
                </p>
                <p className="text-xs text-[#5e6d55]">{t.profile_rating}</p>
              </div>
              <div className="h-10 w-px bg-[#d5e0d5]" />
              <div className="text-center">
                <p className="text-xl font-bold text-[#001e00]">{stats.totalSessions}</p>
                <p className="text-xs text-[#5e6d55]">{t.profile_sessions}</p>
              </div>
              <div className="h-10 w-px bg-[#d5e0d5]" />
              <div className="text-center">
                <p className="text-xl font-bold text-[#14a800]">%{stats.successRate}</p>
                <p className="text-xs text-[#5e6d55]">{t.profile_success}</p>
              </div>
            </div>
          ) : (
            <div className="mt-6 border-t border-[#d5e0d5] pt-6">
              <p className="text-sm text-[#9aaa97]">{t.profile_no_stats}</p>
            </div>
          )}
        </div>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
          <h2 className="text-lg font-bold text-[#001e00]">{t.profile_about}</h2>
          <p className="mt-3 leading-relaxed text-[#5e6d55]">{viewedProfile?.bio || t.profile_about_empty}</p>
        </div>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
          <h2 className="text-lg font-bold text-[#001e00]">{t.profile_skills_title}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.length > 0 ? (
              skills.map((item) => (
                <span key={item} className="rounded-full bg-[#14a800]/10 px-4 py-1.5 text-sm font-medium text-[#14a800]">
                  {item}
                </span>
              ))
            ) : (
              <div className="w-full rounded-xl border-2 border-dashed border-[#d5e0d5] p-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#14a800]/5">
                  <BookOpen className="h-8 w-8 text-[#14a800]" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#001e00]">{t.profile_no_skills_title}</p>
                {isOwnProfile && (
                  <Link to="/dashboard/skills" className="mt-3 inline-block text-sm font-medium text-[#14a800] hover:underline">
                    {t.profile_no_skills_cta}
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
          <h2 className="text-lg font-bold text-[#001e00]">{t.profile_reviews}</h2>
          <div className="mt-4 space-y-4">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <article key={review.id} className="border-b border-[#d5e0d5] pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#001e00]">{review.reviewer}</span>
                      <span className="text-xs text-[#9aaa97]">{review.date}</span>
                    </div>
                    <span className="flex text-sm text-[#14a800]">
                      {Array.from({ length: review.rating }, (_, index) => (
                        <Star key={index} className="h-4 w-4 fill-current" />
                      ))}
                    </span>
                  </div>
                  {review.text && <p className="mt-2 text-[#5e6d55]">{review.text}</p>}
                </article>
              ))
            ) : (
              <div className="rounded-xl border-2 border-dashed border-[#d5e0d5] p-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#14a800]/5">
                  <Star className="h-8 w-8 fill-current text-[#14a800]" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#001e00]">{t.profile_no_reviews_title}</p>
                <p className="mt-1 text-xs text-[#9aaa97]">{t.profile_no_reviews_desc}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
