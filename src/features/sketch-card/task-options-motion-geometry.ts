import { createTaskSetupPath } from '@/components/ui/task-setup-geometry';

const coordinates = (path: string) => path.match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi)!.map(Number);

/** The approved compact profile grows through its central spans, never by SVG scaling. */
export function taskOptionsMotionBasis(width: number) {
  const base = coordinates(createTaskSetupPath(width, 70, 'collapsed'));
  const tall = coordinates(createTaskSetupPath(width, 1070, 'collapsed'));
  return { base, delta: tall.map((value, i) => (value - base[i]) / 1000) };
}

/** Affine form of the existing fixed-corner adapter, evaluated on the UI thread. */
export function taskOptionsPathAtHeight(basis: ReturnType<typeof taskOptionsMotionBasis>, height: number) {
  'worklet';
  const p = basis.base.map((value, i) => Number((value + basis.delta[i] * (height - 70)).toFixed(6)));
  let path = `M ${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 6) {
    path += ` C ${p[i]} ${p[i + 1]} ${p[i + 2]} ${p[i + 3]} ${p[i + 4]} ${p[i + 5]}`;
  }
  return `${path} Z`;
}
