import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';
import { DurationOption } from '@/features/tasks/DurationOption';
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';

const MIN = 5;
const MAX = 120;
const STEP = 5;
const SPACING = 28;
const clamp = (index: number) => Math.max(0, Math.min((MAX - MIN) / STEP, index));
const toIndex = (minutes: number) => clamp(Math.round((minutes - MIN) / STEP));

type Props = {
  value: number;
  onChange: (minutes: number) => void;
  testID?: string;
  showDivider?: boolean;
};

/** Interactive 5-120 min snap ruler + highlight readout + preset row from Figma 143:1636 / 267:2309. */
export function DurationRulerSection({ value, onChange, testID, showDivider = true }: Props) {
  const initialIndex = toIndex(value);
  const [width, setWidth] = useState(280);
  const position = useSharedValue(initialIndex);
  const current = useRef(initialIndex);
  const start = useRef(initialIndex);
  const reduced = useSystemReducedMotion();
  const reducedRef = useRef(reduced);
  const onChangeRef = useRef(onChange);

  useEffect(() => { reducedRef.current = reduced; }, [reduced]);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  const target = useRef<View>(null);

  const select = useCallback((index: number, snap: boolean) => {
    const bounded = clamp(index);
    current.current = bounded;
    const nearest = Math.round(bounded);
    onChangeRef.current(MIN + nearest * STEP);
    position.set(snap && !reducedRef.current
      ? withTiming(nearest, { duration: 120, easing: Easing.out(Easing.cubic) })
      : bounded);
    if (snap) current.current = nearest;
  }, [position]);

  useEffect(() => {
    const external = toIndex(value);
    if (Math.round(current.current) !== external) {
      current.current = external;
      position.set(reducedRef.current ? external : withTiming(external, { duration: 120, easing: Easing.out(Easing.cubic) }));
    }
  }, [value, position]);

  // PanResponder stores event callbacks; none of these refs are read during render.
  // eslint-disable-next-line react-hooks/refs
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy }) => Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.4,
    onPanResponderGrant: () => { cancelAnimation(position); start.current = position.get(); },
    onPanResponderMove: (_, { dx }) => select(start.current + dx / SPACING, false),
    onPanResponderRelease: () => select(Math.round(current.current), true),
    onPanResponderTerminate: () => select(Math.round(current.current), true),
  }), [position, select]);

  useEffect(() => {
    if (reduced) { cancelAnimation(position); position.set(Math.round(current.current)); }
  }, [reduced, position]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = target.current as unknown as HTMLElement | null;
    const key = (event: KeyboardEvent) => {
      const delta = ['ArrowRight', 'ArrowUp'].includes(event.key) ? 1 : ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 0;
      if (delta) { event.preventDefault(); select(Math.round(current.current) + delta, true); }
    };
    node?.addEventListener('keydown', key);
    return () => node?.removeEventListener('keydown', key);
  }, [select]);

  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ translateX: width / 2 - 28 - position.value * SPACING }] }), [width]);

  return (
    <View testID={testID} style={styles.section}>
      <View style={styles.heading}>
        <View style={styles.dot} />
        <Text style={styles.title}>Duração do Bloco de Foco</Text>
      </View>
      <View
        ref={target}
        {...pan.panHandlers}
        testID="duration-ruler"
        accessible
        accessibilityRole="adjustable"
        tabIndex={0}
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={value}
        aria-valuetext={`${value} minutos`}
        accessibilityLabel="Duração do bloco de foco"
        accessibilityValue={{ min: MIN, max: MAX, now: value, text: `${value} minutos` }}
        accessibilityActions={[{ name: 'increment', label: 'Aumentar 5 minutos' }, { name: 'decrement', label: 'Diminuir 5 minutos' }]}
        onAccessibilityAction={({ nativeEvent: { actionName } }) => {
          if (actionName === 'increment' || actionName === 'decrement') {
            select(Math.round(current.current) + (actionName === 'increment' ? 1 : -1), true);
          }
        }}
        style={styles.rulerTarget}
        onLayout={({ nativeEvent: { layout } }) => setWidth(layout.width)}
      >
        <View pointerEvents="none" style={styles.viewport}>
          <Animated.View style={[styles.scale, scaleStyle]}>
            <View style={styles.baseline} />
            {Array.from({ length: 24 }, (_, i) => MIN + i * STEP).map((mark) => (
              <View key={mark} style={styles.mark}>
                <View style={[styles.tick, mark % 10 === 0 && styles.major]} />
                <Text selectable={false} style={styles.tickLabel}>{mark}</Text>
              </View>
            ))}
          </Animated.View>
          <View style={[styles.indicator, { left: width / 2 - 1 }]} />
        </View>
      </View>
      <View style={styles.highlight}>
        <Text testID="duration-value" style={styles.time}>{value}:00</Text>
      </View>
      <View style={styles.presets}>
        {[25, 30, 45].map((preset) => (
          <DurationOption
            key={preset}
            selected={value === preset}
            accessibilityRole="button"
            accessibilityState={{ selected: value === preset }}
            accessibilityLabel={`${preset} minutos`}
            onPress={() => select((preset - MIN) / STEP, true)}
            style={styles.presetTarget}
            label={`${value === preset ? '✓ ' : ''}${preset} min`}
          />
        ))}
      </View>
      {showDivider && <View style={styles.divider} />}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { width: '100%', gap: 16 },
  heading: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2339D6' },
  title: { fontFamily: DesignSystem.fonts.sketchBold, fontSize: 22, lineHeight: 30, color: tokens.ink, flex: 1 },
  rulerTarget: { width: '100%', maxWidth: 280, alignSelf: 'center', height: 48, justifyContent: 'center', touchAction: 'pan-y', userSelect: 'none' },
  viewport: { height: 32, overflow: 'hidden' },
  scale: { position: 'absolute', width: 700, height: 32, flexDirection: 'row', paddingHorizontal: 14 },
  mark: { width: SPACING, alignItems: 'center' },
  baseline: { position: 'absolute', top: 15, left: 0, right: 0, height: 1, backgroundColor: tokens.ink },
  tick: { height: 8, width: 1, marginTop: 8, backgroundColor: tokens.ink },
  major: { height: 14, width: 2, marginTop: 2 },
  tickLabel: { position: 'absolute', top: 18, fontFamily: DesignSystem.fonts.hand, fontSize: 11, lineHeight: 14, color: tokens.muted },
  indicator: { position: 'absolute', top: 0, width: 2, height: 16, backgroundColor: '#2339D6' },
  highlight: { width: '100%', maxWidth: 282, minHeight: 56, borderRadius: 10, backgroundColor: tokens.highlight, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  time: { fontFamily: DesignSystem.fonts.sketchBold, fontSize: 54, lineHeight: 58, color: tokens.ink, includeFontPadding: false },
  presets: { flexDirection: 'row', gap: 8 },
  presetTarget: { flex: 1, minWidth: 0, minHeight: 48, justifyContent: 'center' },
  divider: { borderBottomWidth: 1, borderStyle: 'dashed', borderColor: '#D8D2C7' },
});
