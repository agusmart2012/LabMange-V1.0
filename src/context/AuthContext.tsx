import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Doctor, SessionUser } from "@/types";
import {
  emptyLabData,
  getAccounts,
  getSession,
  hashPassword,
  saveAccounts,
  saveLabData,
  setSession,
} from "@/lib/storage";
import { uid } from "@/lib/utils";

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  labName: string;
  doctors: Array<{
    name: string;
    clinic_name?: string;
    email?: string;
    phone?: string;
  }>;
}

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (payload: RegisterPayload) => Promise<{ error?: string }>;
  signOut: () => void;
  updateLabName: (labName: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getSession());
    setLoading(false);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const accounts = getAccounts();
    const normalized = email.trim().toLowerCase();
    const account = accounts.find((a) => a.email === normalized);
    if (!account) {
      return { error: "Email o contraseña incorrectos" };
    }
    const hash = await hashPassword(password);
    if (hash !== account.password_hash) {
      return { error: "Email o contraseña incorrectos" };
    }
    const session: SessionUser = {
      id: account.id,
      email: account.email,
      full_name: account.full_name,
      lab_name: account.lab_name,
    };
    setSession(session);
    setUser(session);
    return {};
  }, []);

  const signUp = useCallback(async (payload: RegisterPayload) => {
    const email = payload.email.trim().toLowerCase();
    if (!email || !payload.password || !payload.fullName.trim()) {
      return { error: "Completá todos los campos obligatorios" };
    }
    if (payload.password.length < 6) {
      return { error: "La contraseña debe tener al menos 6 caracteres" };
    }

    const accounts = getAccounts();
    if (accounts.some((a) => a.email === email)) {
      return { error: "Ya existe una cuenta con ese email" };
    }

    const id = uid();
    const password_hash = await hashPassword(payload.password);
    const now = new Date().toISOString();

    const account = {
      id,
      email,
      full_name: payload.fullName.trim(),
      lab_name: payload.labName.trim() || "Mi laboratorio",
      password_hash,
      created_at: now,
    };

    saveAccounts([...accounts, account]);

    const doctors: Doctor[] = payload.doctors
      .filter((d) => d.name.trim())
      .map((d) => ({
        id: uid(),
        name: d.name.trim(),
        clinic_name: d.clinic_name?.trim() || null,
        email: d.email?.trim() || null,
        phone: d.phone?.trim() || null,
        address: null,
        city: null,
        notes: null,
        active: true,
        created_at: now,
      }));

    // Empieza vacío: solo los doctores que cargaste al registrarte
    saveLabData(id, {
      ...emptyLabData(),
      doctors,
    });

    const session: SessionUser = {
      id,
      email,
      full_name: account.full_name,
      lab_name: account.lab_name,
    };
    setSession(session);
    setUser(session);
    return {};
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    setUser(null);
  }, []);

  const updateLabName = useCallback((labName: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, lab_name: labName };
      setSession(next);
      const accounts = getAccounts().map((a) =>
        a.id === prev.id ? { ...a, lab_name: labName } : a
      );
      saveAccounts(accounts);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ user, loading, signIn, signUp, signOut, updateLabName }),
    [user, loading, signIn, signUp, signOut, updateLabName]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
