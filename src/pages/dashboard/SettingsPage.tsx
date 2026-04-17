import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { splitDisplayName } from "../../utils/initials";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";

export function SettingsPage() {
  const t = useT();
  const navigate = useNavigate();
  const { profile, token, logout, updateProfile } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [showPhotoField, setShowPhotoField] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const split = splitDisplayName(profile?.display_name);
    setFirstName(profile?.first_name ?? split.firstName);
    setLastName(profile?.last_name ?? split.lastName);
    setLocation(profile?.location ?? "");
    setBio(profile?.bio ?? "");
    setPhotoUrl(profile?.photo_url ?? "");
    setShowPhotoField(Boolean(profile?.photo_url));
  }, [profile]);

  const previewName = `${firstName} ${lastName}`.trim() || profile?.display_name || "User";
  const previewPhoto =
    photoUrl.trim() || profile?.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(previewName)}&background=14a800&color=fff&size=112`;

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      await updateProfile({
        first_name: firstName,
        last_name: lastName,
        location,
        bio,
        photo_url: photoUrl.trim()
      });
      setMsg(t.settings_saved);
    } catch {
      setMsg(t.settings_error);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <h2 className="text-lg font-bold text-[#001e00]">{t.settings_profile_title}</h2>
        <p className="mt-1 text-sm text-[#5e6d55]">{t.settings_profile_desc}</p>
        <form className="mt-6 border-t border-[#d5e0d5] pt-6" onSubmit={onSave}>
          <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-[#d5e0d5] bg-[#f8fbf7] p-4 sm:flex-row sm:items-center">
            <img src={previewPhoto} alt={previewName} className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm" />
            <div className="space-y-3">
              <div>
                <p className="text-sm font-semibold text-[#001e00]">{t.settings_photo}</p>
                <p className="text-xs text-[#5e6d55]">{previewName}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowPhotoField((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#14a800]/20 bg-white px-4 py-2 text-sm font-semibold text-[#14a800] transition hover:bg-[#f2f7f2]"
              >
                <Camera className="h-4 w-4" />
                {t.settings_photo_add}
              </button>
            </div>
          </div>

          {showPhotoField && (
            <label className="mb-4 block text-sm font-semibold text-[#001e00]">
              {t.settings_photo}
              <input
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder={t.settings_photo_placeholder}
                className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20"
              />
            </label>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#001e00]">
              {t.settings_first_name}
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20" />
            </label>
            <label className="text-sm font-semibold text-[#001e00]">
              {t.settings_last_name}
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20" />
            </label>
          </div>

          <label className="mt-4 block text-sm font-semibold text-[#001e00]">
            {t.settings_city}
            <input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20" />
          </label>

          <label className="mt-4 block text-sm font-semibold text-[#001e00]">
            {t.settings_bio}
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} className="mt-1.5 w-full rounded-xl border border-[#d5e0d5] px-4 py-3 outline-none focus:border-[#14a800] focus:ring-2 focus:ring-[#14a800]/20" />
          </label>

          {msg && <p className="mt-4 text-sm text-[#5e6d55]">{msg}</p>}
          <button className="mt-4 rounded-xl bg-[#14a800] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]">{t.settings_save}</button>
        </form>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <h2 className="text-lg font-bold text-[#001e00]">{t.settings_skills_title}</h2>
        <p className="mt-1 text-sm text-[#5e6d55]">{t.settings_skills_desc}</p>
        <Link to="/dashboard/skills" className="mt-4 inline-block rounded-xl bg-[#14a800] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]">
          {t.skills_my} →
        </Link>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <h2 className="text-lg font-bold text-[#001e00]">{t.settings_password_title}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder={t.settings_current_password}
            className="rounded-xl border border-[#d5e0d5] px-4 py-3 text-sm outline-none focus:border-[#14a800]"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t.settings_new_password}
            className="rounded-xl border border-[#d5e0d5] px-4 py-3 text-sm outline-none focus:border-[#14a800]"
          />
        </div>
        <button
          type="button"
          onClick={async () => {
            setMsg("");
            try {
              if (!token) throw new Error("Not authenticated");
              await apiRequest("/me/password", {
                method: "PUT",
                token,
                body: { currentPassword, newPassword }
              });
              setCurrentPassword("");
              setNewPassword("");
              setMsg(t.settings_saved);
            } catch (err) {
              setMsg(err instanceof Error ? err.message : (t.settings_error || t.settings_saved));
            }
          }}
          className="mt-4 rounded-xl bg-[#14a800] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]"
        >
          {t.settings_change_password}
        </button>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
        <h2 className="text-lg font-bold text-[#001e00]">{t.settings_notifications_title}</h2>
        <div className="mt-4 space-y-3 text-sm text-[#5e6d55]">
          <label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> {t.settings_notif_email}</label>
          <label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> {t.settings_notif_push}</label>
          <label className="flex items-center gap-2"><input type="checkbox" /> {t.settings_notif_sms}</label>
        </div>
      </section>

      <section className="rounded-2xl border-2 border-red-200 bg-white p-6">
        <h2 className="text-lg font-bold text-red-600">{t.settings_delete_title}</h2>
        <p className="mt-1 text-sm text-[#5e6d55]">{t.settings_delete_desc}</p>
        <button
          type="button"
          onClick={async () => {
            const confirmText = t.settings_delete_confirm || "Əminsiniz?";
            if (!confirm(confirmText)) return;
            if (!token) return;
            await apiRequest("/me", { method: "DELETE", token });
            logout();
            navigate("/");
          }}
          className="mt-4 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          {t.settings_delete_btn}
        </button>
      </section>
    </div>
  );
}
