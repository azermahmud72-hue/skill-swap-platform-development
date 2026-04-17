import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { io, type Socket } from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { profile, isAuthenticated } = useAuth();

  const socket = useMemo(() => {
    if (!isAuthenticated || !profile?.id) return null;

    return io((import.meta.env.VITE_API_URL || "http://localhost:4000/api").replace("/api", ""), {
      auth: { userId: profile.id },
      transports: ["websocket", "polling"]
    });
  }, [isAuthenticated, profile?.id]);

  useEffect(() => {
    return () => {
      socket?.disconnect();
    };
  }, [socket]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  return useContext(SocketContext);
}
