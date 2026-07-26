import type { LabData, SessionUser, UserAccount } from "@/types";

const ACCOUNTS_KEY = "labdental_v2_accounts";
const SESSION_KEY = "labdental_v2_session";

function dataKey(userId: string) {
  return `labdental_v2_data_${userId}`;
}

export function emptyLabData(): LabData {
  return {
    doctors: [],
    orders: [],
    materials: [],
    invoices: [],
  };
}

export function getAccounts(): UserAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as UserAccount[]) : [];
  } catch {
    return [];
  }
}

export function saveAccounts(accounts: UserAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function setSession(user: SessionUser | null) {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else localStorage.removeItem(SESSION_KEY);
}

export function getLabData(userId: string): LabData {
  try {
    const raw = localStorage.getItem(dataKey(userId));
    if (!raw) return emptyLabData();
    const data = JSON.parse(raw) as LabData;
    return {
      doctors: data.doctors ?? [],
      orders: data.orders ?? [],
      materials: data.materials ?? [],
      invoices: data.invoices ?? [],
    };
  } catch {
    return emptyLabData();
  }
}

export function saveLabData(userId: string, data: LabData) {
  localStorage.setItem(dataKey(userId), JSON.stringify(data));
}

export async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
