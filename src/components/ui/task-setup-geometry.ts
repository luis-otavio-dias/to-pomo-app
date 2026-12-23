import profiles from '@/assets/sketch-card/task-setup-profiles.json';

type Point = [number, number];

/** Translate anchors and their adjacent handles together, preserving corner tangents. */
export function createTaskSetupPath(width: number, height: number, state: 'expanded' | 'collapsed'): string {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return '';
  const source = profiles[state];
  const numbers = source.path.match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi)!.map(Number);
  const shift = ([x, y]: Point): Point => [
    (width - source.width) * Math.max(0, Math.min(1, (x - 40) / (source.width - 80))),
    (height - source.height) * Math.max(0, Math.min(1, (y - 22) / (source.height - 44))),
  ];
  const move = (point: Point, offset: Point) => point.map((n, axis) => Number((n + offset[axis]).toFixed(6))).join(' ');
  let start: Point = [numbers[0], numbers[1]];
  let result = `M ${move(start, shift(start))}`;
  for (let i = 2; i < numbers.length; i += 6) {
    const control1: Point = [numbers[i], numbers[i + 1]];
    const control2: Point = [numbers[i + 2], numbers[i + 3]];
    const end: Point = [numbers[i + 4], numbers[i + 5]];
    result += ` C ${move(control1, shift(start))} ${move(control2, shift(end))} ${move(end, shift(end))}`;
    start = end;
  }
  return `${result} Z`;
}
