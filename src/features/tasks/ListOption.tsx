import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';

export type ListOptionState = 'default' | 'selected' | 'new';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  state?: ListOptionState;
  label: string;
  showMarker?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Optional face overrides; the shared shape and colors remain the default. */
  faceStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
};

/** List selector button from Figma 285:2468; touch-target layout stays at the call site. */
export function ListOption({ state = 'default', label, showMarker = true, style, faceStyle, labelStyle, ...props }: Props) {
  const isSelected = state === 'selected';
  const isNew = state === 'new';
  return (
    <Pressable {...props} style={[styles.target, style]}>
      <View style={[styles.face, isSelected ? styles.selected : styles.paper, isNew && styles.dashed, faceStyle]}>
        {!isNew && showMarker && <View accessible={false} style={styles.marker} />}
        <Text style={[styles.label, isSelected && styles.selectedLabel, labelStyle]}>{label}</Text>
        {isSelected && <Text accessible={false} style={styles.check}>✓</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: { maxWidth: '100%' },
  face: {
    minHeight: 36,
    maxWidth: '100%',
    borderWidth: tokens.strokeWidth,
    borderColor: tokens.ink,
    borderRadius: 3,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  paper: { backgroundColor: tokens.paper, borderStyle: 'solid' },
  selected: { backgroundColor: tokens.ink, borderStyle: 'solid' },
  dashed: { borderStyle: 'dashed' },
  marker: {
    width: 6,
    height: 6,
    borderRadius: 3,
    flexShrink: 0,
    backgroundColor: '#2339D6',
  },
  label: {
    flexShrink: 1,
    fontFamily: DesignSystem.fonts.sketchBold,
    fontSize: 20,
    lineHeight: 24,
    textAlign: 'center',
    color: tokens.ink,
  },
  selectedLabel: { color: tokens.highlight },
  check: {
    fontFamily: DesignSystem.fonts.sketchBold,
    fontSize: 20,
    lineHeight: 24,
    color: tokens.paper,
  },
});
