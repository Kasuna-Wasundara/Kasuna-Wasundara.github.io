import type { Work } from "@portfolio/shared";

export function Thumb({ work, large = false }: { work: Pick<Work, "cover_url" | "art">; large?: boolean }) {
  const kind = work.art ?? "a1";
  return (
    <div className={`thumb ${large ? "lg" : ""} ${work.cover_url ? "" : kind}`} aria-hidden="true">
      {work.cover_url ? <img src={work.cover_url} alt="" /> : (kind === "a1" || kind === "a4") && (<><i /><i /><i /><i /><i /></>)}
    </div>
  );
}
