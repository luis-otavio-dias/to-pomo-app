import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';

type Props = {
  /** ISO date (yyyy-mm-dd) or '' to show the empty sentinel. */
  value: string;
  /** Same API as the web field; the native picker still opens from the caller. */
  onChange?: (value: string) => void;
  accessibilityLabel?: string;
  faceStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
};

const emptyLabel = 'dd/mm/aaaa';

function formatDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : '';
}

/** Presentation face from Figma 238:2240; the native picker remains at the call site. */
export function SketchDateField({ value, accessibilityLabel = 'Prazo', faceStyle, labelStyle }: Props) {
  const formatted = formatDate(value);
  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={[styles.face, faceStyle]}>
      <Text numberOfLines={1} style={[styles.value, !formatted && styles.sentinel, labelStyle]}>
        {formatted || emptyLabel}
      </Text>
      <Ionicons name="calendar-outline" size={18} color={tokens.ink} />
    </View>
  );
}

const styles = StyleSheet.create({
  face: {
    minHeight: 36,
    borderWidth: tokens.strokeWidth,
    borderColor: tokens.ink,
    borderRadius: 3,
    backgroundColor: tokens.paper,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  value: {
    flexShrink: 1,
    fontFamily: DesignSystem.fonts.hand,
    fontSize: 18,
    lineHeight: 26,
    color: tokens.ink,
  },
  sentinel: { color: tokens.muted },
});
