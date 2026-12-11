/**
 * Gap free packing for the Work grid (12 columns).
 * Each tile has a preferred width (sm 4, md 6, lg 8). Tiles are placed row by row; when the next
 * tile does not fit, a later one that does is pulled forward into the space. Whatever is still
 * left in a row is shared out between that row's tiles, so every row ends flush and no hole is left.
 */
const COLS = 12;
const LOOKAHEAD = 8;
const MIN = 4; // narrowest a tile may be squeezed to

function pref(size: string, narrow: boolean) {
  if (narrow) return size === "lg" ? 12 : 6;
  return size === "sm" ? 4 : size === "lg" ? 8 : 6;
}

export function packGrid(tiles: HTMLElement[]) {
  const mobile = matchMedia("(max-width: 600px)").matches;
  const narrow = matchMedia("(max-width: 900px)").matches;
  const live = tiles.filter((t) => !t.hidden);
  if (mobile) {
    live.forEach((t) => { t.style.gridColumn = ""; t.style.order = "" });
    return;
  }
  const left = live.map((el) => ({ el, w: pref(el.dataset.size ?? "md", narrow) }));
  let order = 0;
  while (left.length) {
    const row = [left.shift()!];
    let free = COLS - row[0].w;
    for (;;) {
      const i = left.slice(0, LOOKAHEAD).findIndex((x) => x.w <= free);
      if (i < 0) {
        // nothing fits as is: if the leftover is wide enough, narrow the next tile into it
        if (left.length && free >= MIN) left[0].w = free;
        else break;
        continue;
      }
      const [x] = left.splice(i, 1);
      row.push(x);
      free -= x.w;
    }
    // share the leftover columns out, evenly, starting with the first tiles
    const share = Math.floor(free / row.length);
    let extra = free % row.length;
    row.forEach((x) => {
      const span = x.w + share + (extra-- > 0 ? 1 : 0);
      x.el.style.gridColumn = `span ${span}`;
      x.el.style.order = String(order++);
    });
  }
}
