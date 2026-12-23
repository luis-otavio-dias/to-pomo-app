import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  selected: boolean;
  label: string;
  style: StyleProp<ViewStyle>;
  /** Optional inner face preserves the catalogue's separate 48 dp touch target. */
  faceStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  leading?: ReactNode;
};

/** Shared priority colors; each existing composition retains its layout and type. */
export function PriorityOption({ selected, label, style, faceStyle, labelStyle, leading, ...props }: Props) {
  const color = selected ? styles.selected : styles.paper;
  const content = <>{leading}<Text style={[styles.label, labelStyle]}>{label}</Text></>;
  return <Pressable {...props} style={faceStyle ? style : [style, color]}>
    {faceStyle ? <View style={[faceStyle, color]}>{content}</View> : content}
  </Pressable>;
}
const styles = StyleSheet.create({
  paper: { backgroundColor: tokens.paper, borderColor: tokens.ink },
  selected: { backgroundColor: tokens.highlight, borderColor: tokens.ink },
  label: {
    fontFamily: DesignSystem.fonts.sketchBold,
    fontSize: 20,
    lineHeight: 24,
    textAlign: 'center',
    color: tokens.ink,
  },
});
