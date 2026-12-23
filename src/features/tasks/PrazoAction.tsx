import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  style: StyleProp<ViewStyle>;
  /** Optional face overrides; the shared shape and colors remain the default. */
  faceStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
};

/** Due-date action face from Figma 240:2228; touch-target layout stays at the call site. */
export function PrazoAction({ label, style, faceStyle, labelStyle, ...props }: Props) {
  return <Pressable {...props} style={style}>
    <View style={[styles.face, faceStyle]}>
      <Text style={[styles.label, labelStyle]}>{label}</Text>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  face: {
    minHeight: 36,
    borderWidth: tokens.strokeWidth,
    borderColor: tokens.ink,
    borderRadius: 3,
    backgroundColor: tokens.paper,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: DesignSystem.fonts.sketchBold,
    fontSize: 20,
    lineHeight: 24,
    textAlign: 'center',
    color: tokens.ink,
  },
});
