import {
  SEED_WORKS, WorkSchema, deleteWork as sbDelete, fetchWorks, getSupabase, isConfigured, reorderWorks as sbReorder,
  saveWork as sbSave, uploadImage as sbUpload, type Work, type WorkInput,
} from "@portfolio/shared";

/**
 * Local-only mock backend so the dashboard can be exercised without a Supabase project.
 * Enabled with VITE_MOCK_ADMIN=1 in .env.local; the mock password also comes from .env.local
 * (VITE_MOCK_PASSWORD), never from source code.
 */
export const MOCK = import.meta.env.DEV && import.meta.env.VITE_MOCK_ADMIN === "1";
export const backendReady = MOCK || isConfigured;
const DOMAIN = (import.meta.env.VITE_ADMIN_EMAIL_DOMAIN as string | undefined) || "studio.example.com";

const LS = "studio.mock.works";
const mockLoad = (): Work[] => {
  try { const r = localStorage.getItem(LS); if (r) return (JSON.parse(r) as unknown[]).map((x) => WorkSchema.parse(x)); } catch { /* fall through */ }
  return structuredClone(SEED_WORKS);
};
const mockSave = (w: Work[]) => localStorage.setItem(LS, JSON.stringify(w));

export async function signIn(username: string, password: string): Promise<void> {
  if (MOCK) {
    await new Promise((r) => setTimeout(r, 500));
    if (username.trim().toLowerCase() === "blitzz" && password === import.meta.env.VITE_MOCK_PASSWORD && password) {
      sessionStorage.setItem("studio.mock.session", "1");
      return;
    }
    throw new Error("Wrong username or password.");
  }
  const sb = getSupabase()!;
  const { data, error } = await sb.auth.signInWithPassword({ email: `${username.trim().toLowerCase()}@${DOMAIN}`, password });
  if (error || !data.user) throw new Error("Wrong username or password.");
  const { data: row } = await sb.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!row) { await sb.auth.signOut(); throw new Error("This account doesn’t have admin access."); }
}

export async function hasSession(): Promise<boolean> {
  if (MOCK) return sessionStorage.getItem("studio.mock.session") === "1";
  const sb = getSupabase();
  if (!sb) return false;
  const { data } = await sb.auth.getSession();
  if (!data.session) return false;
  const { data: row } = await sb.from("admins").select("user_id").eq("user_id", data.session.user.id).maybeSingle();
  return Boolean(row);
}

export async function signOut() {
  if (MOCK) { sessionStorage.removeItem("studio.mock.session"); return; }
  await getSupabase()?.auth.signOut();
}

export const listWorks = async (): Promise<Work[]> => (MOCK ? mockLoad().sort((a, b) => a.sort - b.sort) : fetchWorks({ all: true }));

export async function saveWork(input: WorkInput & { id?: string }): Promise<Work> {
  if (!MOCK) return sbSave(input);
  const all = mockLoad();
  const existing = input.id ? all.find((w) => w.id === input.id) : undefined;
  if (all.some((w) => w.slug === input.slug && w.id !== input.id)) throw new Error("That slug is already used by another work.");
  const next: Work = { ...(input as WorkInput), id: existing?.id ?? crypto.randomUUID(), sort: existing?.sort ?? Math.max(0, ...all.map((w) => w.sort)) + 1 };
  mockSave(existing ? all.map((w) => (w.id === next.id ? next : w)) : [...all, next]);
  return next;
}

export async function deleteWork(id: string) {
  if (!MOCK) return sbDelete(id);
  mockSave(mockLoad().filter((w) => w.id !== id));
}

export async function reorder(ids: string[]) {
  if (!MOCK) return sbReorder(ids);
  const all = mockLoad();
  mockSave(ids.map((id, i) => ({ ...all.find((w) => w.id === id)!, sort: i + 1 })));
}

export async function upload(file: File): Promise<string> {
  if (!MOCK) return sbUpload(file);
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error("Couldn’t read that file."));
    r.readAsDataURL(file);
  });
}

