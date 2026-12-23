import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';

type Props = {
  /** ISO date (yyyy-mm-dd) or '' to show the empty sentinel. */
  value: string;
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

/** Figma 238:2240 face with a transparent native date input preserving browser interaction. */
export function SketchDateField({ value, onChange, accessibilityLabel = 'Prazo', faceStyle, labelStyle }: Props) {
  const formatted = formatDate(value);
  return (
    <View style={[styles.face, faceStyle]}>
      <Text aria-hidden numberOfLines={1} style={[styles.value, !formatted && styles.sentinel, labelStyle]}>
        {formatted || emptyLabel}
      </Text>
      <Ionicons name="calendar-outline" size={18} color={tokens.ink} />
      {React.createElement('input', {
        'aria-label': accessibilityLabel,
        type: 'date',
        value: value.slice(0, 10),
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => onChange?.(event.target.value),
        style: {
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          outline: 'none',
          cursor: 'pointer',
          border: 'none',
          padding: 0,
          margin: 0,
          backgroundColor: 'transparent',
          color: 'transparent',
        },
      })}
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
