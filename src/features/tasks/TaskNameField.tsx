import { StyleSheet, Text, View } from 'react-native';

import { ContentSizedInput } from '@/components/ui/ContentSizedInput';
import { SketchCard } from '@/components/ui/SketchCard';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens } from '@/constants/sketch-card';

export function TaskNameField({ value, onChangeText, testID }: {
  value: string; onChangeText: (value: string) => void; testID?: string;
}) {
  return (
    <SketchCard variant="setup-collapsed" testID={testID} contentStyle={styles.content}>
      <View style={styles.heading}>
        <View style={styles.labelGroup}><View style={styles.dot} /><Text style={styles.label}>NOME DA TAREFA</Text></View>
        <Text style={styles.hint}>página de planejamento</Text>
      </View>
      <View style={styles.field}>
        <View pointerEvents="none" accessible={false} style={styles.rules}>
          <View style={styles.rule} /><View style={styles.rule} />
        </View>
        <ContentSizedInput accessibilityLabel="Nome da tarefa" testID={testID ? `${testID}-input` : undefined}
          value={value} onChangeText={onChangeText} maxLength={200} minHeight={75}
          placeholder="O que você vai realizar hoje?" placeholderTextColor={SketchCardTokens.muted} style={styles.input} />
      </View>
    </SketchCard>
  );
}

const styles = StyleSheet.create({
  content: { padding: 22, gap: 5 },
  heading: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 },
  labelGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2339D6' },
  label: { fontFamily: DesignSystem.fonts.sansSemiBold, fontSize: 11, lineHeight: 16, color: '#2339D6' },
  hint: { fontFamily: DesignSystem.fonts.hand, fontSize: 12, lineHeight: 16, color: SketchCardTokens.muted },
  field: { minHeight: 75 },
  rules: { position: 'absolute', top: 43, left: 0, right: 0, gap: 31 },
  rule: { borderBottomWidth: 1, borderStyle: 'dashed', borderColor: '#D8D2C7' },
  input: { padding: 0, color: SketchCardTokens.ink, fontFamily: DesignSystem.fonts.sketchBold, fontSize: 25, lineHeight: 33 },
});
