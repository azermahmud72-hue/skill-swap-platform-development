import { useEffect, useState, useRef } from "react";
import { useT } from "@/context/LanguageContext";

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

type Props = {
  roomName: string;
  displayName: string;
  onLeave: () => void;
  onDurationUpdate?: (seconds: number) => void;
};

export function VideoRoom({ roomName, displayName, onLeave, onDurationUpdate }: Props) {
  const t = useT();
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<any>(null);
  const [elapsed, setElapsed] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [sdkReady, setSdkReady] = useState(Boolean(window.JitsiMeetExternalAPI));
  const [meetingError, setMeetingError] = useState("");

  useEffect(() => {
    if (!isReady) return;

    const interval = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        onDurationUpdate?.(next);
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isReady, onDurationUpdate]);

  useEffect(() => {
    if (window.JitsiMeetExternalAPI) {
      setSdkReady(true);
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>('script[src="https://meet.jit.si/external_api.js"]');
    const script =
      existingScript ||
      Object.assign(document.createElement("script"), {
        src: "https://meet.jit.si/external_api.js",
        async: true
      });

    const handleLoad = () => {
      if (window.JitsiMeetExternalAPI) {
        setSdkReady(true);
        setMeetingError("");
      }
    };

    const handleError = () => {
      setMeetingError(t.video_service_error);
    };

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    if (!existingScript) {
      document.head.appendChild(script);
    }

    return () => {
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
    };
  }, [t.video_service_error]);

  useEffect(() => {
    if (!containerRef.current || !sdkReady || !window.JitsiMeetExternalAPI) return;

    const api = new window.JitsiMeetExternalAPI("meet.jit.si", {
      roomName,
      parentNode: containerRef.current,
      userInfo: { displayName },
      configOverwrite: {
        startWithAudioMuted: false,
        startWithVideoMuted: false,
        prejoinPageEnabled: false,
        disableDeepLinking: true,
        toolbarButtons: [
          "microphone",
          "camera",
          "chat",
          "desktop",
          "fullscreen",
          "hangup",
          "participants-pane",
          "tileview",
          "select-background",
          "whiteboard"
        ],
        whiteboard: { enabled: true, collabServerUrl: "" }
      },
      interfaceConfigOverwrite: {
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        DEFAULT_BACKGROUND: "#001e00",
        TOOLBAR_ALWAYS_VISIBLE: true,
        DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
        MOBILE_APP_PROMO: false
      }
    });

    api.addListener("videoConferenceJoined", () => {
      setIsReady(true);
      setMeetingError("");
    });
    api.addListener("readyToClose", onLeave);
    api.addListener("videoConferenceLeft", onLeave);

    apiRef.current = api;

    return () => {
      setIsReady(false);
      api.dispose();
      apiRef.current = null;
    };
  }, [roomName, displayName, onLeave, sdkReady]);

  const fmt = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      : `${minutes}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#d5e0d5] bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            {t.sessions_live}
          </span>
          <span className="text-sm font-semibold text-[#001e00]">{roomName.replace("ss-", `${t.sessions_title} #`)}</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="rounded-lg bg-[#f2f7f2] px-4 py-2 text-lg font-bold tabular-nums text-[#001e00]">
            {t.video_timer_label} {fmt(elapsed)}
          </span>
          <button onClick={onLeave} className="rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700">
            {t.sessions_end}
          </button>
        </div>
      </div>

      {!sdkReady && !meetingError ? (
        <div className="flex flex-1 items-center justify-center bg-[#f2f7f2] text-sm font-medium text-[#5e6d55]">
          {t.video_loading}
        </div>
      ) : null}

      {meetingError ? (
        <div className="flex flex-1 items-center justify-center bg-[#f2f7f2] px-6 text-center text-sm font-medium text-red-600">
          {meetingError}
        </div>
      ) : (
        <div ref={containerRef} className={sdkReady ? "flex-1" : "hidden"} style={{ minHeight: "70vh" }} />
      )}
    </div>
  );
}
