/**
 * The stepped block that grows out of a bottom corner, as an SVG path in px. `steps` go from the
 * narrow tall one to the wide low one; `progress` stretches every width at once.
 */
export function blockPath(steps: number[][], radius: number, W: number, H: number, progress: number, left: boolean): string {
  if (progress <= 0) return '';
  const X = (x: number) => (left ? x : W - x).toFixed(2); // x: distance from the block's side
  const Y = (h: number) => (H - h).toFixed(2); // h: height from the bottom
  const sweep = (inner: boolean) => (inner !== left ? 1 : 0);
  const arc = (r: number, inner: boolean, x: number, h: number) => `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${sweep(inner)} ${X(x)} ${Y(h)}`;
  const at = steps.map(([w, h]) => [w * progress, h]);
  const full = at[2][0] >= W - 1;

  // Each corner takes at most half of the room on both of its sides.
  const outer = at.map(([w], i) => {
    const before = i ? w - at[i - 1][0] : w;
    const drop = at[i][1] - (at[i + 1]?.[1] ?? 0);
    return Math.max(0, Math.min(radius, before / 2, drop / 2));
  });
  const start = Math.min(radius, at[0][0] / 2);
  let d = `M${X(-2)} ${Y(at[0][1] + start)}L${X(0)} ${Y(at[0][1] + start)}${arc(start, true, start, at[0][1])}`;
  at.forEach(([w, h], i) => {
    if (i === 2 && full) {
      d += `L${X(W - radius)} ${Y(h)}${arc(radius, true, W, h + radius)}L${X(W + 2)} ${Y(h + radius)}L${X(W + 2)} ${Y(-2)}`;
      return;
    }
    const r = outer[i];
    d += `L${X(w - r)} ${Y(h)}${arc(r, false, w, h - r)}`;
    const next = at[i + 1];
    const foot = next ? next[1] : 0;
    const inner = next ? outer[i + 1] : Math.min(radius, (h - r) / 1);
    d += `L${X(w)} ${Y(foot + inner)}${arc(inner, true, w + inner, foot)}`;
  });
  return `${d}L${X(full ? W + 2 : at[2][0])} ${Y(-2)}L${X(-2)} ${Y(-2)}Z`;
}
