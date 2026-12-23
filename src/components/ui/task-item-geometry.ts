/** Final Figma Pending paper 163:1641, within the 350 × 58 TaskItem (163:1637).
 * Keep the first/last 15% of each Bézier rigid, extending only its middle.
 * The extra anchors halfway down each side preserve the source's side curves.
 */
type Point = readonly [number, number];
type Cubic = readonly [Point, Point, Point, Point];

const edges: readonly Cubic[] = [
  [[1.29791534, 2.15018177], [89.51559722, -2.10437059], [245.67104340, 1.08654368], [348.70208740, 2.15018177]],
  [[348.70208740, 2.15018177], [348.70208740, 7.46837234], [350.73009133, 17.04111671], [349.71609497, 27.67749786]],
  [[349.71609497, 27.67749786], [349.71609497, 36.18660259], [348.70208430, 46.82298374], [345.66009521, 55.33208847]],
  [[345.66009521, 55.33208847], [242.12205505, 56.39572656], [107.26053619, 58.52300286], [4.33990479, 55.33208847]],
  [[4.33990479, 55.33208847], [1.29791570, 46.82298374], [0.28391898, 36.18660259], [0.28391898, 27.67749786]],
  [[0.28391898, 27.67749786], [-0.73007739, 17.04111671], [1.29791534, 7.46837234], [1.29791534, 2.15018177]],
];

function mix(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function split([a, b, c, d]: Cubic, t: number): [Cubic, Cubic] {
  const ab = mix(a, b, t), bc = mix(b, c, t), cd = mix(c, d, t);
  const abc = mix(ab, bc, t), bcd = mix(bc, cd, t), middle = mix(abc, bcd, t);
  return [[a, ab, abc, middle], [middle, bcd, cd, d]];
}

const segments = edges.map((edge) => {
  const [start, remainder] = split(edge, 0.15);
  const [middle, end] = split(remainder, 0.7 / 0.85);
  return [start, middle, end] as const;
});

export function createTaskItemPath(width: number, height: number): string {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return '';
  const dx = width - 350, dy = height - 58;
  const anchors: readonly Point[] = [[0, 0], [dx, 0], [dx, dy / 2], [dx, dy], [0, dy], [0, dy / 2]];
  const position = (p: Point, offset: Point) =>
    `${Number((p[0] + offset[0]).toFixed(8))} ${Number((p[1] + 1.040732741355896 + offset[1]).toFixed(8))}`;
  const commands = [`M ${position(edges[0][0], anchors[0])}`];
  segments.forEach(([start, middle, end], index) => {
    const from = anchors[index], to = anchors[(index + 1) % 6];
    commands.push(
      `C ${position(start[1], from)} ${position(start[2], from)} ${position(start[3], from)}`,
      `C ${position(middle[1], from)} ${position(middle[2], to)} ${position(middle[3], to)}`,
      `C ${position(end[1], to)} ${position(end[2], to)} ${position(end[3], to)}`,
    );
  });
  return `${commands.join(' ')} Z`;
}
