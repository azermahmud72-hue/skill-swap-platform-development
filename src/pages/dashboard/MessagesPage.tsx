import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useT } from "@/context/LanguageContext";
import { apiRequest } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";

type Partner = {
  id: string;
  display_name?: string;
  first_name?: string;
  last_name?: string;
  photo_url?: string;
  is_online?: boolean;
};

type Conversation = {
  id: string;
  partner: Partner;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
};

type Message = {
  _id: string;
  senderId: string;
  receiverId: string;
  text: string;
  createdAt: string;
};

export function MessagesPage() {
  const t = useT();
  const { token, profile } = useAuth();
  const socket = useSocket();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  async function loadConversations() {
    if (!token) return;
    try {
      const res = await apiRequest<{ conversations: Conversation[] }>("/messages/conversations", { token });
      const nextConversations = res.conversations || [];
      const preferredPartnerId = searchParams.get("user");
      setConversations(nextConversations);
      setActivePartnerId((prev) => {
        if (preferredPartnerId && nextConversations.some((item) => item.partner.id === preferredPartnerId)) {
          return preferredPartnerId;
        }
        return prev ?? nextConversations[0]?.partner?.id ?? null;
      });
    } catch (error) {
      console.error("Messages conversations load error:", error);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadMessages(partnerId: string) {
    if (!token) return;
    try {
      const res = await apiRequest<{ messages: Message[] }>(`/messages/${partnerId}`, { token });
      setMessages(res.messages || []);
      setConversations((prev) => prev.map((c) => (c.partner.id === partnerId ? { ...c, unreadCount: 0 } : c)));
    } catch (error) {
      console.error("Messages list load error:", error);
      setMessages([]);
    }
  }

  useEffect(() => {
    void loadConversations();
  }, [token, searchParams]);

  useEffect(() => {
    if (!activePartnerId) return;
    void loadMessages(activePartnerId);
  }, [activePartnerId, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (msg: Message) => {
      const isForCurrent = activePartnerId && (msg.senderId === activePartnerId || msg.receiverId === activePartnerId);
      if (isForCurrent) {
        setMessages((prev) => [...prev, msg]);
      }
      void loadConversations();
    };

    socket.on("message:new", onNewMessage);
    return () => {
      socket.off("message:new", onNewMessage);
    };
  }, [socket, activePartnerId, token]);

  const filtered = useMemo(
    () => conversations.filter((c) => (c.partner.display_name || "").toLowerCase().includes(query.toLowerCase())),
    [conversations, query]
  );

  const activeConversation = useMemo(
    () => conversations.find((c) => c.partner.id === activePartnerId) || null,
    [conversations, activePartnerId]
  );

  useEffect(() => {
    const preferredPartnerId = searchParams.get("user");
    if (!preferredPartnerId) return;
    if (conversations.some((item) => item.partner.id === preferredPartnerId)) {
      setActivePartnerId(preferredPartnerId);
    }
  }, [conversations, searchParams]);

  const sendMessage = async () => {
    if (!draft.trim() || !activeConversation || !token) return;
    const text = draft.trim();
    setDraft("");
    const res = await apiRequest<{ message: Message }>(`/messages/${activeConversation.partner.id}`, {
      method: "POST",
      token,
      body: { text }
    });
    setMessages((prev) => [...prev, res.message]);
    void loadConversations();
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#d5e0d5] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="grid min-h-[620px] lg:grid-cols-[320px_1fr]">
        <aside className="w-full border-r border-[#d5e0d5]">
          <div className="border-b border-[#d5e0d5] p-4">
            <h1 className="text-lg font-bold text-[#001e00]">{t.messages_title}</h1>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.messages_search}
              className="mt-3 w-full rounded-lg border border-[#d5e0d5] bg-[#f2f7f2] px-3 py-2 text-sm outline-none focus:border-[#14a800]"
            />
          </div>

          <div className="max-h-[540px] overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-sm text-[#5e6d55]">{t.messages_loading}</div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#14a800]/5">
                  <span className="text-4xl">💬</span>
                </div>
                <p className="mt-6 text-sm font-semibold text-[#001e00]">{t.messages_empty}</p>
                <p className="mt-1 max-w-xs text-xs text-[#5e6d55]">{t.messages_empty_desc}</p>
              </div>
            ) : (
              filtered.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActivePartnerId(c.partner.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                    activePartnerId === c.partner.id ? "border-l-2 border-[#14a800] bg-[#14a800]/5" : "hover:bg-[#f2f7f2]"
                  }`}
                >
                  <div className="relative">
                    <img
                      src={c.partner.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.partner.display_name || "U")}&background=e8f5e3&color=001e00`}
                      className="h-10 w-10 rounded-full"
                      alt={c.partner.display_name || "User"}
                    />
                    {c.partner.is_online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#14a800]" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#001e00]">{c.partner.display_name}</p>
                    <p className="truncate text-xs text-[#9aaa97]">{c.lastMessage}</p>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="rounded-full bg-[#14a800] px-1.5 py-0.5 text-[10px] font-bold text-white">{c.unreadCount}</span>
                  )}
                </button>
              ))
            )}
          </div>
        </aside>

        <div className="flex min-h-[620px] flex-col">
          {!activeConversation ? (
            <div className="flex h-full items-center justify-center p-8 text-center">
              <div>
                <p className="text-6xl">💬</p>
                <p className="mt-4 text-xl font-bold text-[#001e00]">{t.messages_select}</p>
                <p className="mt-2 text-sm text-[#5e6d55]">{t.messages_select_desc}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#fcfdfc] p-5">
                {messages.map((m) => {
                  const isMe = m.senderId === profile?.id;
                  return (
                    <div key={m._id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div
                        className={
                          isMe
                            ? "max-w-[75%] rounded-2xl rounded-br-sm bg-[#14a800] px-4 py-2.5 text-sm text-white"
                            : "max-w-[75%] rounded-2xl rounded-bl-sm bg-[#f2f7f2] px-4 py-2.5 text-sm text-[#001e00]"
                        }
                      >
                        {m.text}
                        <p className={`mt-1 text-[10px] ${isMe ? "text-white/60" : "text-[#9aaa97]"}`}>
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="flex items-center gap-2 border-t border-[#d5e0d5] p-4">
                <button className="text-[#9aaa97] hover:text-[#14a800]">📎</button>
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="flex-1 rounded-xl border border-[#d5e0d5] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#14a800]"
                  placeholder={t.messages_placeholder}
                  onKeyDown={async (e) => {
                    if (e.key !== "Enter" || e.shiftKey) return;
                    e.preventDefault();
                    await sendMessage();
                  }}
                />
                <button onClick={sendMessage} className="rounded-xl bg-[#14a800] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#108a00]">
                  {t.messages_send}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
