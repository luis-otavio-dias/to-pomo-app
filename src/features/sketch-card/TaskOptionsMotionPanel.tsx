import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import Animated, {
  cancelAnimation, Easing, ReduceMotion, useAnimatedProps, useAnimatedStyle,
  useDerivedValue, useSharedValue, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';
import { taskOptionsMotionBasis, taskOptionsPathAtHeight } from './task-options-motion-geometry';

import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';

const AnimatedSvg = Animated.createAnimatedComponent(Svg);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);
const tint = '#F4EFE6';
const easing = Easing.bezier(0.2, 0, 0, 1);
export type TaskOptionsMotion = 'continuous' | 'reveal';


function MotionPaper({ width, height, headerBottom, rotation, opacity }: {
  width: number; height: SharedValue<number>; headerBottom: number;
  rotation: SharedValue<number>; opacity: SharedValue<number>;
}) {
  const id = useId().replace(/:/g, '');
  const basis = useMemo(() => width > 0 ? taskOptionsMotionBasis(width) : null, [width]);
  const path = useDerivedValue(() => basis ? taskOptionsPathAtHeight(basis, height.value) : '', [basis]);
  const pathProps = useAnimatedProps(() => ({ d: path.value }));
  const svgProps = useAnimatedProps(() => ({
    height: height.value + tokens.shadowSpace.bottom,
    viewBox: `-1 -1 ${width + tokens.shadowSpace.right} ${height.value + tokens.shadowSpace.bottom}`,
  }), [width]);
  const tintProps = useAnimatedProps(() => ({ height: headerBottom + 8 * (1 - rotation.value) }), [headerBottom]);
  const dividerProps = useAnimatedProps(() => ({ opacity: opacity.value }));
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants" style={styles.artwork}>
      <AnimatedSvg width={width + tokens.shadowSpace.right} animatedProps={svgProps}>
        <Defs><ClipPath id={id}><AnimatedPath animatedProps={pathProps} /></ClipPath></Defs>
        <AnimatedPath animatedProps={pathProps} fill={tokens.shadow} stroke={tokens.shadow}
          strokeWidth={tokens.strokeWidth} transform={`translate(${tokens.shadowOffset.x} ${tokens.shadowOffset.y})`} />
        <G clipPath={`url(#${id})`}>
          <AnimatedPath animatedProps={pathProps} fill={tokens.paper} />
          <AnimatedRect x={0} y={0} width={width} animatedProps={tintProps} fill={tint} />
          <AnimatedPath animatedProps={dividerProps}
            d={`M 0 ${headerBottom + 2.117} L ${width} ${headerBottom + 5.228}`}
            fill="none" stroke={tokens.ink} strokeWidth={tokens.strokeWidth} />
        </G>
        <AnimatedPath animatedProps={pathProps} fill="none" stroke={tokens.ink} strokeWidth={tokens.strokeWidth} strokeLinejoin="round" />
      </AnimatedSvg>
    </View>
  );
}

/** Both treatments share content, measurements, artwork and endpoints. */
export function TaskOptionsMotionPanel({ motion, children, testID, initialExpanded = false }: {
  motion: TaskOptionsMotion; children: ReactNode; testID: string; initialExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(initialExpanded);
  const expandedRef = useRef(initialExpanded);
  const [mounted, setMounted] = useState(initialExpanded);
  const [width, setWidth] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(54);
  const [bodyHeight, setBodyHeight] = useState(0);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const pointer = useRef(false);
  const bodyRef = useRef<View>(null);
  const initialized = useRef(!initialExpanded);
  const reduced = useSystemReducedMotion();
  const collapsedHeight = 16 + headerHeight;
  const headerBottom = 8 + headerHeight;
  const height = useSharedValue(70);
  const rotation = useSharedValue(initialExpanded ? 1 : 0);
  const opacity = useSharedValue(initialExpanded ? 1 : 0);
  const finishClose = useCallback(() => { if (!expandedRef.current) setMounted(false); }, []);

  useEffect(() => {
    cancelAnimation(rotation);
    cancelAnimation(opacity);
    if (reduced || !initialized.current) {
      rotation.value = expanded ? 1 : 0;
      opacity.value = expanded ? 1 : 0;
    } else {
      rotation.value = withTiming(expanded ? 1 : 0, { duration: motion === 'continuous' ? (expanded ? 240 : 190) : 120, easing, reduceMotion: ReduceMotion.Never });
      opacity.value = withTiming(expanded ? 1 : 0, { duration: expanded ? 120 : 60, easing, reduceMotion: ReduceMotion.Never });
    }
    return () => { cancelAnimation(rotation); cancelAnimation(opacity); };
  }, [expanded, reduced, motion, rotation, opacity]);

  useEffect(() => {
    cancelAnimation(height);
    const target = expanded && bodyHeight > 0 ? headerBottom + 6 + bodyHeight : collapsedHeight;
    if (!initialized.current) {
      if (!expanded || bodyHeight > 0) {
        height.value = target;
        initialized.current = true;
      }
      return;
    }
    if (reduced || motion === 'reveal') {
      height.value = target;
      if (!expanded) finishClose();
    } else {
      // withTiming starts from the current presentation value when interrupted.
      height.value = withTiming(target, { duration: expanded ? 240 : 190, easing, reduceMotion: ReduceMotion.Never },
        (finished) => { if (finished && !expanded) scheduleOnRN(finishClose); });
    }
    return () => cancelAnimation(height);
  }, [expanded, bodyHeight, headerBottom, collapsedHeight, reduced, motion, height, finishClose]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      // aria-hidden alone does not exclude descendants from keyboard Tab traversal.
      const node = bodyRef.current as unknown as HTMLElement | null;
      if (expanded) node?.removeAttribute('inert');
      else node?.setAttribute('inert', '');
    }
  }, [expanded, mounted]);

  const paperStyle = useAnimatedStyle(() => ({ height: height.value }));
  const clipStyle = useAnimatedStyle(() => ({ height: Math.max(0, height.value - headerBottom) }), [headerBottom]);
  const bodyStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value * 180}deg` }] }));
  const toggle = () => {
    const next = !expandedRef.current;
    expandedRef.current = next;
    if (next) setMounted(true);
    else { Keyboard.dismiss(); if (motion === 'reveal' || reduced) setMounted(false); }
    setExpanded(next);
  };

  return (
    <View testID={testID} style={styles.bleed} onLayout={({ nativeEvent: { layout } }) => {
      const next = layout.width - tokens.shadowSpace.right;
      setWidth((previous) => previous === next ? previous : next);
    }}>
      <MotionPaper width={width} height={height} headerBottom={headerBottom} rotation={rotation} opacity={opacity} />
      <Animated.View style={[styles.paper, paperStyle]} testID={`${testID}-paper`}>
        <Pressable accessibilityRole="button" accessibilityLabel="Mais opções"
          accessibilityState={{ expanded }} aria-expanded={expanded} testID={`${testID}-toggle`}
          onPress={toggle} onPointerDown={() => { pointer.current = true; setKeyboardFocused(false); }}
          onFocus={() => { setKeyboardFocused(!pointer.current); pointer.current = false; }}
          onBlur={() => { pointer.current = false; setKeyboardFocused(false); }}
          onLayout={({ nativeEvent: { layout } }) => setHeaderHeight((old) => old === layout.height ? old : layout.height)}
          style={styles.header}>
          {keyboardFocused && <View pointerEvents="none" style={styles.focus} />}
          <Text style={styles.title}>Mais opções</Text>
          <Animated.View style={chevronStyle} testID={`${testID}-chevron`}>
            <Ionicons name="chevron-down" size={20} color={tokens.ink} />
          </Animated.View>
        </Pressable>
        <Animated.View style={[styles.clip, clipStyle]}>
          {mounted && <Animated.View ref={bodyRef} testID={`${testID}-body`}
            pointerEvents={expanded ? 'auto' : 'none'} aria-hidden={!expanded}
            accessibilityElementsHidden={!expanded} importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}
            style={[styles.measuredBody, bodyStyle]}>
            <View style={styles.dividerSpace} />
            <View onLayout={({ nativeEvent: { layout } }) => {
              if (layout.height > 0) setBodyHeight((old) => old === layout.height ? old : layout.height);
            }}>{children}</View>
          </Animated.View>}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  bleed: { position: 'relative', paddingRight: tokens.shadowSpace.right, paddingBottom: tokens.shadowSpace.bottom },
  artwork: { position: 'absolute', top: -1, left: -1 },
  paper: { paddingTop: 8 },
  header: { minHeight: 54, marginHorizontal: 22, paddingTop: 10, paddingBottom: 12,
    flexDirection: 'row', alignItems: 'center', gap: 12, outlineWidth: 0 },
  title: { flex: 1, fontFamily: DesignSystem.fonts.sketchBold, fontSize: 26, lineHeight: 32, color: tokens.ink, includeFontPadding: false },
  focus: { ...StyleSheet.absoluteFill, borderWidth: 2, borderColor: DesignSystem.colors.inkBlue, borderRadius: 4 },
  clip: { overflow: 'hidden' },
  measuredBody: { position: 'absolute', top: 0, left: 0, right: 0 },
  dividerSpace: { height: 6 },
});
