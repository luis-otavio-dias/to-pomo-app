import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Line, Path } from 'react-native-svg';
import Animated, { cancelAnimation, Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import { useTitleLines, type TitleLine } from './useTitleLines';
import { TaskItemMotionSurface } from './TaskItemMotionSurface';
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const easing = Easing.bezier(0.2, 0, 0, 1);
function Strike({ line, index, count, progress }: { line: TitleLine; index: number; count: number; progress: SharedValue<number> }) {
  const props = useAnimatedProps(() => ({ x2: line.x + line.width * Math.max(0, Math.min(1, progress.value * count - index)),
    opacity: progress.value * count > index ? 1 : 0 }));
  const y = line.y + line.height * 0.55;
  return <AnimatedLine x1={line.x} y1={y} y2={y} animatedProps={props} stroke={tokens.muted} strokeWidth={1.5} />;
}

/** TaskItem do Figma (set 163:1639, Pending/Completed): checkbox, título riscado, resumo e iniciar foco. */
export function TaskItem({ title, onStartFocus, testID, completedSessions = 1, estimatedSessions = 3,
  checked: controlledChecked, onToggleCheckbox }: {
  title: string; onStartFocus: () => void; testID: string; completedSessions?: number; estimatedSessions?: number;
  /** Controlled state; optional so the catalogue demo keeps its own internal state. */
  checked?: boolean;
  onToggleCheckbox?: () => void;
}) {
  const [internalChecked, setInternalChecked] = useState(false);
  const checked = controlledChecked ?? internalChecked;
  const toggleChecked = () => { if (onToggleCheckbox) onToggleCheckbox(); else setInternalChecked((value) => !value); };
  const [width, setWidth] = useState(280);
  const [titleWidth, setTitleWidth] = useState(0);
  const [measuredHeight, setMeasuredHeight] = useState(58);
  const textRef = useRef<Text>(null);
  const { lines, onTextLayout } = useTitleLines(textRef, title, titleWidth);
  const reduced = useSystemReducedMotion();
  const progress = useSharedValue(0);
  const height = useSharedValue(58);
  useEffect(() => {
    cancelAnimation(progress);
    progress.value = reduced ? (checked ? 1 : 0) : withTiming(checked ? 1 : 0, { duration: 180, easing: Easing.linear });
  }, [checked, reduced, progress]);
  useEffect(() => {
    cancelAnimation(height);
    height.value = reduced ? measuredHeight : withTiming(measuredHeight, { duration: 180, easing });
  }, [measuredHeight, reduced, height]);
  const paper = useAnimatedStyle(() => ({ height: height.value }));
  const check = useAnimatedProps(() => ({ strokeDashoffset: 16 * (1 - progress.value), opacity: progress.value > 0 ? 1 : 0 }));
  return <View testID={testID} style={styles.bleed} onLayout={({ nativeEvent: { layout } }) => setWidth(layout.width - tokens.shadowSpace.right)}>
    <TaskItemMotionSurface clipId={testID} width={width} height={height} />
    <Animated.View style={[styles.paper, paper]}>
      <View style={styles.row} onLayout={({ nativeEvent: { layout } }) => setMeasuredHeight(Math.max(58, layout.height))}>
        <Pressable testID={`${testID}-checkbox`} accessibilityRole="checkbox" accessibilityLabel={`${checked ? 'Reabrir' : 'Concluir'} ${title}`}
          accessibilityState={{ checked }} aria-checked={checked} onPress={toggleChecked} style={styles.target}>
          <View style={styles.checkbox} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
            <Svg width={12} height={12} viewBox="0 0 12 12">
            <AnimatedPath d="M1 6 L4.3 9 L11 1.5" fill="none" stroke="#000" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={16} animatedProps={check} />
          </Svg></View>
        </Pressable>
        <View style={styles.column}>
          <View onLayout={({ nativeEvent: { layout } }) => setTitleWidth(layout.width)}>
            <Text ref={textRef} onTextLayout={onTextLayout} testID={`${testID}-title`} style={[styles.title, checked && styles.completed]}>{title}</Text>
            <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" testID={`${testID}-strikes`}>{lines.map((line, index) => <Strike key={index} line={line} index={index} count={lines.length} progress={progress} />)}</Svg>
            </View>
          </View>
          {checked && <Text testID={`${testID}-summary`} style={styles.summary}>Concluída · {completedSessions}/{estimatedSessions} sessões</Text>}
        </View>
        {!checked && <Pressable accessibilityRole="button" accessibilityLabel={`Iniciar foco em ${title}`} onPress={onStartFocus} style={styles.target}>
          <View style={styles.play}><Image source={require('@/assets/sketch-card/task-item-play.svg')} style={styles.playIcon} accessible={false} /></View>
        </Pressable>}
      </View>
    </Animated.View>
  </View>;
}
const styles = StyleSheet.create({
  bleed: { paddingRight: tokens.shadowSpace.right, paddingBottom: tokens.shadowSpace.bottom },
  paper: { position: 'relative', overflow: 'hidden' },
  row: { position: 'absolute', left: 0, right: 0, top: 0, minHeight: 58, flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 4, paddingVertical: 5 },
  target: { width: 48, height: 48, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  checkbox: { width: 16, height: 16, borderWidth: 2, borderRadius: 1, borderColor: tokens.ink, alignItems: 'center', justifyContent: 'center' },
  column: { flex: 1, minWidth: 0, paddingTop: 9, paddingBottom: 9 },
  title: { fontFamily: DesignSystem.fonts.sketchBold, fontSize: 24, lineHeight: 30, color: tokens.ink, includeFontPadding: false },
  completed: { color: tokens.muted },
  summary: { fontFamily: DesignSystem.fonts.hand, fontSize: 13, lineHeight: 18, color: tokens.muted },
  play: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: tokens.ink, alignItems: 'center', justifyContent: 'center' },
  playIcon: { width: 16, height: 16 },
});
