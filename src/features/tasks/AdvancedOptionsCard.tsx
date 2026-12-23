import { useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { SketchCard } from '@/components/ui/SketchCard';
import { DesignSystem } from '@/constants/design-system';

const tint = '#F4EFE6';
type Props = { expanded: boolean; onToggle: () => void; children: ReactNode; testID?: string };

/** The two source paper profiles share a header and a content-sized body. */
export function AdvancedOptionsCard({ expanded, onToggle, children, testID = 'advanced-options-card' }: Props) {
  const pointerFocus = useRef(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [headerBottom, setHeaderBottom] = useState(62);
  return (
    <SketchCard variant={expanded ? 'setup-expanded' : 'setup-collapsed'}
      fill={expanded ? DesignSystem.colors.paperCard : tint}
      headerTint={expanded ? { color: tint, height: headerBottom } : undefined}
      headerDivider={expanded ? { startY: headerBottom + 2.117, endY: headerBottom + 5.228 } : undefined}
      contentStyle={[styles.paper, !expanded && styles.collapsed]} testID={testID}>
      <Pressable accessibilityRole="button" accessibilityLabel="Mais opções"
        accessibilityState={{ expanded }} aria-expanded={expanded} testID={`${testID}-toggle`} onPress={onToggle}
        onPointerDown={() => { pointerFocus.current = true; setKeyboardFocused(false); }}
        onFocus={() => { setKeyboardFocused(!pointerFocus.current); pointerFocus.current = false; }}
        onBlur={() => { pointerFocus.current = false; setKeyboardFocused(false); }}
        onLayout={({ nativeEvent: { layout } }) => setHeaderBottom(8 + layout.height)}
        style={styles.header}>
        {keyboardFocused && <View testID={`${testID}-keyboard-focus`} pointerEvents="none" style={styles.focus} />}
        <Text style={styles.title}>Mais opções</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={DesignSystem.colors.ink} />
      </Pressable>
      {expanded && <>
        <View pointerEvents="none" accessible={false} style={styles.divider} />
        {children}
      </>}
    </SketchCard>
  );
}

const styles = StyleSheet.create({
  paper: { padding: 0, paddingTop: 8 },
  collapsed: { paddingBottom: 8 },
  header: { minHeight: 54, marginHorizontal: 22, paddingTop: 10, paddingBottom: 12,
    flexDirection: 'row', alignItems: 'center', gap: 12, outlineWidth: 0 },
  title: { flex: 1, fontFamily: DesignSystem.fonts.sketchBold, fontSize: 26, lineHeight: 32,
    color: DesignSystem.colors.ink, includeFontPadding: false },
  focus: { ...StyleSheet.absoluteFill, borderWidth: 2, borderColor: DesignSystem.colors.inkBlue, borderRadius: 4 },
  divider: { height: 6 },
});
