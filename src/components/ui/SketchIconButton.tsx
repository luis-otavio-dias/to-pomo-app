import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { SketchCardTokens, SketchIconButtonTokens as tokens } from '@/constants/sketch-card';

export type SketchButtonIcon = 'close' | 'profile' | 'plus' | 'minus' | 'menu';
export type SketchIconButtonProps = Omit<PressableProps, 'children' | 'style' | 'accessibilityLabel'> & {
  /** Opt-in for catalogue motion; existing controls retain their immediate response. */
  pressReturnMs?: number;
  icon: SketchButtonIcon;
  size?: 'regular' | 'large';
  accessibilityLabel: string;
  /** Outer layout only; the face, target and shadow retain their native sizes. */
  style?: StyleProp<ViewStyle>;
};

// The same 24-unit, round-ended vector vocabulary as SketchIcon in Figma.
function Icon({ name, size }: { name: SketchButtonIcon; size: number }) {
  const paths: Record<Exclude<SketchButtonIcon, 'profile'>, string> = {
    close: 'M18 6 6 18 M6 6 18 18',
    plus: 'M5 12h14 M12 5v14',
    minus: 'M5 12h14',
    menu: 'M4 5h16 M4 12h16 M4 19h16',
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={SketchCardTokens.ink} strokeWidth={2 * 24 / size} strokeLinecap="round" strokeLinejoin="round">
      {name === 'profile' ? <><Circle cx={12} cy={8} r={5} /><Path d="M20 21a8 8 0 0 0-16 0" /></> : <Path d={paths[name]} />}
    </Svg>
  );
}

function MovingFace({ pressed, duration, icon, iconSize, face }: {
  pressed: boolean; duration: number; icon: SketchButtonIcon; iconSize: number;
  face: { width: number; height: number; borderRadius: number };
}) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = pressed || duration === 0 ? (pressed ? 1 : 0) : withTiming(0, { duration });
  }, [pressed, duration, y]);
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[styles.face, face, motion]}><Icon name={icon} size={iconSize} /></Animated.View>;
}

export function SketchIconButton({ icon, size = 'regular', accessibilityLabel, disabled = false,
  accessibilityState, style, pressReturnMs, ...props }: SketchIconButtonProps) {
  const { diameter, touchSize, iconSize } = tokens[size];
  const face = { width: diameter, height: diameter, borderRadius: diameter / 2 };
  return (
    <View style={style}>
      <Pressable {...props} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
        accessibilityState={{ ...accessibilityState, disabled: Boolean(disabled) }} disabled={disabled}
        style={{ width: touchSize, height: touchSize, alignItems: 'center', justifyContent: 'center' }}>
        {({ pressed }) => (
          <View pointerEvents="none" accessible={false} accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[face, { opacity: disabled ? tokens.disabledOpacity : 1 }]}>
            <View style={[styles.shadow, face]} />
            {pressReturnMs !== undefined ? <MovingFace pressed={pressed && !disabled} duration={pressReturnMs} icon={icon} iconSize={iconSize} face={face} /> : <View style={[styles.face, face, { transform: [{ translateY: pressed && !disabled ? tokens.pressTranslateY : 0 }] }]}>
              <Icon name={icon} size={iconSize} />
            </View>}
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', left: tokens.shadowOffset.x, top: tokens.shadowOffset.y, backgroundColor: SketchCardTokens.shadow },
  face: { backgroundColor: SketchCardTokens.paper, borderColor: SketchCardTokens.ink, borderWidth: tokens.strokeWidth, alignItems: 'center', justifyContent: 'center' },
});
