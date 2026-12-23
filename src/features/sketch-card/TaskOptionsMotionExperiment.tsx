import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens } from '@/constants/sketch-card';
import { TaskOptionsFields, type TaskOptionsValue } from '@/features/tasks/TaskOptionsFields';
import { TaskOptionsMotionPanel, type TaskOptionsMotion } from './TaskOptionsMotionPanel';

function Example({ motion, label, detail, testID, sideBySide }: { motion: TaskOptionsMotion; label: string; detail: string; testID: string; sideBySide: boolean }) {
  const [draft, setDraft] = useState('');
  const [value, setValue] = useState<TaskOptionsValue>({ sessions: 4, dueDate: '', priority: 'Alta', notes: '', alertEnabled: true,
    subtasks: [
      { id: 'palette', title: 'Definir paleta e conferir o grid pontilhado do projeto', done: false },
      { id: 'icons', title: 'Exportar ícones em nanquim', done: false },
    ],
  });
  return <View style={[styles.example, sideBySide ? { flex: 1 } : { width: '100%' }]} testID={`${testID}-example`}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.detail}>{detail}</Text>
    <TaskOptionsMotionPanel motion={motion} testID={testID}>
      <TaskOptionsFields value={value} onChange={setValue} subtaskDraft={draft} onChangeSubtaskDraft={setDraft} testID={`${testID}-fields`} />
    </TaskOptionsMotionPanel>
  </View>;
}

export function TaskOptionsMotionExperiment() {
  const [width, setWidth] = useState(0);
  const [showComparison, setShowComparison] = useState(false);
  const sideBySide = showComparison && width >= 760;
  return <View testID="task-options-motion-experiment" style={styles.section}
    onLayout={({ nativeEvent: { layout } }) => setWidth((old) => old === layout.width ? old : layout.width)}>
    <Text style={styles.title}>Mais opções em movimento</Text>
    <Text style={styles.detail}>Papel contínuo é a versão escolhida. Abra, escreva uma anotação e reabra para conferir.</Text>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: showComparison }}
      aria-expanded={showComparison} testID="motion-show-comparison"
      onPress={() => setShowComparison((show) => !show)} style={styles.comparisonToggle}>
      <Text style={styles.comparisonLabel}>{showComparison ? 'Ocultar comparação com B' : 'Mostrar comparação com B'}</Text>
    </Pressable>
    <View style={[styles.examples, { flexDirection: sideBySide ? 'row' : 'column' }]}>
      <Example motion="continuous" label="A — Papel contínuo · escolhida" detail="Abre em 240 ms · recolhe em 190 ms" testID="motion-a" sideBySide={sideBySide} />
      {showComparison && <Example motion="reveal" label="B — Revelação curta · referência" detail="Altura imediata · conteúdo em 120 ms" testID="motion-b" sideBySide={sideBySide} />}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  title: { fontFamily: DesignSystem.fonts.sketchBold, fontSize: 30, lineHeight: 38, color: SketchCardTokens.ink },
  examples: { gap: 24, alignItems: 'flex-start' },
  example: { minWidth: 0, gap: 8 },
  label: { fontFamily: DesignSystem.fonts.sketchBold, fontSize: 24, lineHeight: 30, color: SketchCardTokens.ink },
  detail: { fontFamily: DesignSystem.fonts.hand, fontSize: 15, lineHeight: 21, color: SketchCardTokens.muted },
  comparisonToggle: { minHeight: 48, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 8 },
  comparisonLabel: { fontFamily: DesignSystem.fonts.hand, fontSize: 16, lineHeight: 22, color: DesignSystem.colors.inkBlue, textDecorationLine: 'underline' },
});
