import type { Work } from "@portfolio/shared";

/** Cover image if one exists, otherwise the placeholder art from the original design. */
export function WorkArt({ work, eager = false }: { work: Work; eager?: boolean }) {
  if (work.cover_url) {
    return (
      <div className="art">
        <img src={work.cover_url} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
      </div>
    );
  }
  const kind = work.art ?? "a1";
  return (
    <div className={`art ${kind}`} aria-hidden="true">
      {(kind === "a1" || kind === "a4") && (<><i /><i /><i /><i /><i /></>)}
    </div>
  );
}
