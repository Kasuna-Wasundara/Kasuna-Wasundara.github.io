import { z } from "zod";

export const CATEGORIES = [
  { id: "graphic", label: "Graphic design" },
  { id: "video", label: "Video" },
  { id: "motion", label: "Motion" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

export const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export const WorkSchema = z.object({
  id: z.string(),
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(""),
  client: z.string().default(""),
  date: z.string().nullable().default(null),
  categories: z.array(z.enum(["graphic", "video", "motion"])).default([]),
  tools: z.array(z.string()).default([]),
  cover_url: z.string().nullable().default(null),
  gallery: z.array(z.string()).default([]),
  video_url: z.string().nullable().default(null),
  link_url: z.string().nullable().default(null),
  size: z.enum(["sm", "md", "lg"]).default("md"),
  art: z.enum(["a1", "a2", "a3", "a4"]).nullable().default(null),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sort: z.number().default(0),
});

export type Work = z.infer<typeof WorkSchema>;
export type WorkInput = Omit<Work, "id">;

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatDate(d: string | null) {
  if (!d) return "";
  const dt = new Date(d + (d.length === 10 ? "T00:00:00" : ""));
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}
