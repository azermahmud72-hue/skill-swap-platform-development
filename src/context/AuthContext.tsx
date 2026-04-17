import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { apiRequest } from "../api/client";
import { getDisplayName, splitDisplayName } from "../utils/initials";

export type Profile = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  photo_url?: string;
  location?: string;
  bio?: string;
};

type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

type UpdateProfileInput = {
  first_name: string;
  last_name: string;
  location?: string;
  bio?: string;
  photo_url?: string;
};

type AuthContextType = {
  token: string | null;
  profile: Profile | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);
const TOKEN_KEY = "skillswap_local_token";

function normalizeProfile(raw: any): Profile {
  const display_name = getDisplayName({
    displayName: raw?.display_name,
    firstName: raw?.first_name,
    lastName: raw?.last_name,
    email: raw?.email
  });
  const split = splitDisplayName(display_name);

  return {
    ...raw,
    first_name: String(raw?.first_name ?? "").trim() || split.firstName,
    last_name: String(raw?.last_name ?? "").trim() || split.lastName,
    display_name
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!token) {
      setProfile(null);
      return;
    }
    const res = await apiRequest<{ user: Profile }>("/me", { token });
    setProfile(normalizeProfile(res.user));
  }, [token]);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        if (!token) return;
        const res = await apiRequest<{ user: Profile }>("/me", { token });
        if (mounted) setProfile(normalizeProfile(res.user));
      } catch {
        if (mounted) {
          setProfile(null);
          setToken(null);
          localStorage.removeItem(TOKEN_KEY);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void bootstrap();
    if (!token) setLoading(false);

    return () => {
      mounted = false;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<{ token: string; user: Profile }>("/auth/login", {
      method: "POST",
      body: { email, password }
    });
    localStorage.setItem(TOKEN_KEY, res.token);
    setToken(res.token);
    setProfile(normalizeProfile(res.user));
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const displayName = `${firstName} ${lastName}`.trim();

    const res = await apiRequest<{ token: string; user: Profile }>("/auth/register", {
      method: "POST",
      body: {
        email: input.email.trim(),
        password: input.password,
        firstName,
        lastName,
        display_name: displayName
      }
    });

    localStorage.setItem(TOKEN_KEY, res.token);
    setToken(res.token);
    setProfile(normalizeProfile({ ...res.user, display_name: displayName }));
  }, []);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput) => {
      if (!token) throw new Error("Not authenticated");

      const first = input.first_name.trim();
      const last = input.last_name.trim();
      const displayName = `${first} ${last}`.trim();

      const res = await apiRequest<{ user: Profile }>("/me", {
        method: "PUT",
        token,
        body: {
          ...input,
          first_name: first,
          last_name: last,
          display_name: displayName
        }
      });
      setProfile(normalizeProfile(res.user));
    },
    [token]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setProfile(null);
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      token,
      profile,
      loading,
      isAuthenticated: !!token,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile
    }),
    [token, profile, loading, login, register, logout, refreshProfile, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
