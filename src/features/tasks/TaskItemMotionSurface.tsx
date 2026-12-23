import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { ClipPath, Defs, Path } from 'react-native-svg';
import Animated, { useAnimatedProps, useDerivedValue, type SharedValue } from 'react-native-reanimated';
import { createTaskItemPath } from '@/components/ui/task-item-geometry';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';
const AnimatedSvg = Animated.createAnimatedComponent(Svg);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const coordinates = (path: string) => path.match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi)!.map(Number);

/** UI-thread evaluation of the validated TaskItem adapter; fixed corners, no scaling. */
export function TaskItemMotionSurface({ width, height, clipId }: { width: number; height: SharedValue<number>; clipId: string }) {
  const clip = `task-item-${clipId.replace(/[^a-zA-Z0-9-]/g, '')}`;
  const basis = useMemo(() => {
    const base = coordinates(createTaskItemPath(width, 58));
    const tall = coordinates(createTaskItemPath(width, 1058));
    return { base, delta: tall.map((n, i) => (n - base[i]) / 1000) };
  }, [width]);
  const path = useDerivedValue(() => {
    const p = basis.base.map((n, i) => n + basis.delta[i] * (height.value - 58));
    let d = `M ${p[0]} ${p[1]}`;
    for (let i = 2; i < p.length; i += 6) d += ` C ${p.slice(i, i + 6).join(' ')}`;
    return `${d} Z`;
  }, [basis]);
  const props = useAnimatedProps(() => ({ d: path.value }));
  const size = useAnimatedProps(() => ({ height: height.value + tokens.shadowSpace.bottom,
    viewBox: `-1 -1 ${width + tokens.shadowSpace.right} ${height.value + tokens.shadowSpace.bottom}` }));
  return <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: -1, top: -1 }}>
    <AnimatedSvg width={width + tokens.shadowSpace.right} animatedProps={size}>
      <Defs><ClipPath id={clip}><AnimatedPath animatedProps={props} /></ClipPath></Defs>
      <AnimatedPath animatedProps={props} fill={tokens.shadow} transform="translate(3 4)" />
      <AnimatedPath animatedProps={props} fill={tokens.paper} stroke={tokens.ink} strokeWidth={4} clipPath={`url(#${clip})`} strokeLinejoin="round" />
    </AnimatedSvg>
  </View>;
}
