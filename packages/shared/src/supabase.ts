import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SEED_WORKS } from "./seed";
import { WorkSchema, type Work, type WorkInput } from "./types";

// Direct property access only: Vite inlines these individually (never the whole env object).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isConfigured = Boolean(url && key);
export const BUCKET = "works";

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!isConfigured) return null;
  client ??= createClient(url!, key!);
  return client;
}

/** Public site: published works, ordered. Falls back to seed content without Supabase. */
export async function fetchWorks(opts: { all?: boolean } = {}): Promise<Work[]> {
  const sb = getSupabase();
  if (!sb) return SEED_WORKS.filter((w) => opts.all || w.published).sort((a, b) => a.sort - b.sort);
  let q = sb.from("works").select("*").order("sort", { ascending: true });
  if (!opts.all) q = q.eq("published", true);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []).map((r) => WorkSchema.parse(r));
}

export async function saveWork(input: WorkInput & { id?: string }): Promise<Work> {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase is not configured");
  const { id, ...row } = input;
  const res = id
    ? await sb.from("works").update(row).eq("id", id).select().single()
    : await sb.from("works").insert(row).select().single();
  if (res.error) throw res.error;
  return WorkSchema.parse(res.data);
}

export async function deleteWork(id: string) {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase is not configured");
  const { error } = await sb.from("works").delete().eq("id", id);
  if (error) throw error;
}

export async function reorderWorks(ids: string[]) {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase is not configured");
  await Promise.all(ids.map((id, i) => sb.from("works").update({ sort: i + 1 }).eq("id", id)));
}

export async function uploadImage(file: File): Promise<string> {
  const sb = getSupabase();
  if (!sb) throw new Error("Supabase is not configured");
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { cacheControl: "31536000" });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

