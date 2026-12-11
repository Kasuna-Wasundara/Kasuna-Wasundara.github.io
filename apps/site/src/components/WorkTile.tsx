import { categoryLabel, type Work } from "@portfolio/shared";
import { WorkArt } from "./WorkArt";
import { useProject } from "./ProjectModal";

export function WorkTile({ work, list, className = "" }: { work: Work; list: Work[]; className?: string }) {
  const { open } = useProject();
  return (
    <button
      type="button"
      className={`tile ${className}`}
      data-work-id={work.id}
      data-c={work.categories.join(" ")}
      onClick={(e) => open(work, list, e.currentTarget)}
      aria-label={`Open ${work.title}`}
    >
      <WorkArt work={work} />
      <span className="ov">
        <span className="tile-title">{work.title}</span>
        <span className="tag">{work.categories.map(categoryLabel).join(" · ")}</span>
      </span>
    </button>
  );
}
