import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  selected: boolean;
  label: string;
  style: StyleProp<ViewStyle>;
  /** Optional face overrides; the shared shape and colors remain the default. */
  faceStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
};

/** Duration selector face from Figma 229:2245; touch-target layout stays at the call site. */
export function DurationOption({ selected, label, style, faceStyle, labelStyle, ...props }: Props) {
  return <Pressable {...props} style={style}>
    <View style={[styles.face, selected ? styles.selected : styles.paper, faceStyle]}>
      <Text style={[styles.label, selected && styles.selectedLabel, labelStyle]}>{label}</Text>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  face: {
    minHeight: 36,
    borderWidth: tokens.strokeWidth,
    borderColor: tokens.ink,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paper: { backgroundColor: tokens.paper },
  selected: { backgroundColor: tokens.ink },
  label: {
    fontFamily: DesignSystem.fonts.sketchBold,
    fontSize: 20,
    lineHeight: 24,
    textAlign: 'center',
    color: tokens.ink,
  },
  /** Selected label from Figma 229:2245; no on-dark token exists, so the literal is intentional. */
  selectedLabel: { color: 'rgb(255, 242, 191)' },
});
