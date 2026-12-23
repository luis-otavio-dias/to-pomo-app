import { useState, type Dispatch, type SetStateAction } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import { PriorityOption } from './PriorityOption';
import { PrazoAction } from './PrazoAction';
import { SketchDateField } from './SketchDateField';
import { ContentSizedInput } from '@/components/ui/ContentSizedInput';
import { SketchIconButton } from '@/components/ui/SketchIconButton';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';

export type TaskOptionsValue = {
  sessions: number;
  dueDate: string;
  priority: 'Baixa' | 'Média' | 'Alta';
  subtasks: { id: string; title: string; done: boolean }[];
  notes: string;
  alertEnabled: boolean;
};

type Props = {
  value: TaskOptionsValue;
  onChange: Dispatch<SetStateAction<TaskOptionsValue>>;
  subtaskDraft: string;
  onChangeSubtaskDraft: (value: string) => void;
  maxSessions?: number;
  alertCaption?: string;
  alertDisabled?: boolean;
  onAlertToggle?: (enabled: boolean) => void;
  testID?: string;
};

/** Controlled fields: collapsing the parent never discards edits. */
export function TaskOptionsFields({
  value,
  onChange,
  subtaskDraft,
  onChangeSubtaskDraft,
  maxSessions,
  alertCaption = 'Som de sineta artesanal',
  alertDisabled = false,
  onAlertToggle,
  testID,
}: Props) {
  const reduced = useSystemReducedMotion();
  const [showDate, setShowDate] = useState(false);
  const [notesHeight, setNotesHeight] = useState(92);
  const update = (patch: Partial<TaskOptionsValue>) => onChange((previous) => ({ ...previous, ...patch }));
  const addSubtask = () => {
    if (!subtaskDraft.trim()) return;
    update({ subtasks: [...value.subtasks, { id: `subtask-${Date.now()}`, title: subtaskDraft.trim(), done: false }] });
    onChangeSubtaskDraft('');
  };
  return (
    <View style={styles.body} testID={testID}>
      <View style={styles.row}>
        <View style={styles.flex}><Text style={styles.label}>SESSÕES ESTIMADAS</Text><Text style={styles.caption}>Planejamento de blocos de foco</Text></View>
        <View style={styles.stepper}>
          <SketchIconButton pressReturnMs={reduced ? 0 : 90} icon="minus" accessibilityLabel="Diminuir sessões estimadas" disabled={value.sessions <= 1}
            onPress={() => onChange((previous) => ({ ...previous, sessions: Math.max(1, previous.sessions - 1) }))} />
          <Text accessibilityLabel={`${value.sessions} sessões estimadas`} style={styles.counter}>{value.sessions}</Text>
          <SketchIconButton pressReturnMs={reduced ? 0 : 90} icon="plus" accessibilityLabel="Aumentar sessões estimadas"
            disabled={maxSessions !== undefined && value.sessions >= maxSessions}
            onPress={() => onChange((previous) => ({ ...previous, sessions: maxSessions !== undefined ? Math.min(maxSessions, previous.sessions + 1) : previous.sessions + 1 }))} />
        </View>
      </View>
      <View style={styles.rule} />
      <View style={styles.row}>
        <View style={styles.flex}><Text style={styles.label}>PRAZO</Text><Text style={styles.bodyText}>{value.dueDate ? new Date(`${value.dueDate}T12:00:00`).toLocaleDateString('pt-BR') : 'Sem prazo'}</Text></View>
        <PrazoAction accessibilityRole="button" accessibilityLabel="Definir prazo" onPress={() => setShowDate(!showDate)}
          label={value.dueDate ? 'Alterar prazo' : 'Definir prazo'} style={styles.buttonTarget} />
      </View>
      {showDate && (Platform.OS === 'web'
        ? <SketchDateField value={value.dueDate} onChange={(dueDate) => update({ dueDate })} />
        : <DateTimePicker value={value.dueDate ? new Date(`${value.dueDate}T12:00:00`) : new Date()} mode="date"
          onChange={(_, date) => { setShowDate(false); if (date) update({ dueDate: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }); }} />)}
      {value.dueDate !== '' && <Pressable accessibilityRole="button" onPress={() => update({ dueDate: '' })} style={styles.buttonTarget}><Text style={styles.buttonText}>Remover prazo</Text></Pressable>}
      <View style={styles.rule} />
      <View style={styles.section}>
        <Text style={styles.label}>PRIORIDADE</Text>
        <View style={styles.priorityRow}>
          {(['Baixa', 'Média', 'Alta'] as const).map((priority) => (
            <PriorityOption key={priority} selected={value.priority === priority} label={priority === 'Alta' ? '★ Alta' : priority}
              accessibilityRole="button" accessibilityLabel={`Prioridade ${priority}`}
              accessibilityState={{ selected: value.priority === priority }} aria-selected={value.priority === priority}
              onPress={() => update({ priority })} style={styles.priorityTarget} faceStyle={styles.priorityFace} />
          ))}
        </View>
      </View>
      <View style={styles.rule} />
      <View style={styles.section}>
        <View style={styles.row}><Text style={[styles.label, styles.flex]}>SUBTAREFAS</Text><Text style={styles.caption}>{value.subtasks.length} itens</Text></View>
        {value.subtasks.map((subtask) => (
          <View key={subtask.id} style={styles.subtask}>
            <Pressable accessibilityRole="checkbox" accessibilityLabel={subtask.title} accessibilityState={{ checked: subtask.done }} aria-checked={subtask.done}
              onPress={() => update({ subtasks: value.subtasks.map((item) => item.id === subtask.id ? { ...item, done: !item.done } : item) })} style={[styles.checkboxTarget, styles.checkLeading]}>
              <View style={styles.checkbox}>{subtask.done && <Ionicons name="checkmark" size={13} color={tokens.ink} />}</View>
            </Pressable>
            <Text style={[styles.bodyText, styles.flex, subtask.done && styles.completed]}>{subtask.title}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${subtask.title}`}
              onPress={() => update({ subtasks: value.subtasks.filter((item) => item.id !== subtask.id) })} style={[styles.checkboxTarget, styles.removeTrailing]}>
              <Ionicons name="close" size={18} color={tokens.ink} />
            </Pressable>
          </View>
        ))}
        <View style={styles.addRow}>
          <TextInput accessibilityLabel="Nova subtarefa" placeholder="Nova subtarefa..." placeholderTextColor={tokens.muted}
            value={subtaskDraft} onChangeText={onChangeSubtaskDraft} onSubmitEditing={addSubtask} returnKeyType="done" style={styles.addInput} />
          <Pressable accessibilityRole="button" accessibilityLabel="Adicionar subtarefa" onPress={addSubtask} style={styles.buttonTarget}>
            <View style={[styles.outlineButton, styles.dashed, styles.row]}><Ionicons name="add" size={12} color={tokens.ink} /><Text style={styles.buttonText}>Adicionar</Text></View>
          </Pressable>
        </View>
      </View>
      <View style={styles.rule} />
      <View style={styles.section}>
        <View style={styles.row}><Text style={[styles.label, styles.flex]}>ANOTAÇÕES LIVRES</Text><Text style={styles.caption}>Folha pautada</Text></View>
        <View style={styles.notes} onLayout={({ nativeEvent: { layout } }) => setNotesHeight(layout.height)}>
          <View pointerEvents="none" accessible={false} style={styles.lines}>
            {Array.from({ length: Math.max(3, Math.floor((notesHeight - 16) / 22)) }, (_, i) => <View key={i} style={styles.noteLine} />)}
          </View>
          <ContentSizedInput accessibilityLabel="Anotações livres" value={value.notes} onChangeText={(notes) => update({ notes })}
            placeholder="Escreva observações, referências ou anotações livres..." placeholderTextColor={tokens.muted} minHeight={88} style={styles.notesInput} />
        </View>
      </View>
      <View style={styles.rule} />
      <View style={styles.row}>
        <View style={styles.bell}><Ionicons name="notifications-outline" size={16} color={tokens.ink} /></View>
        <View style={styles.flex}><Text style={styles.label}>ALERTA AO TERMINAR</Text><Text style={styles.caption}>{alertCaption}</Text></View>
        <Pressable accessibilityRole="switch" accessibilityLabel="Alerta ao terminar" accessibilityState={{ checked: value.alertEnabled, disabled: alertDisabled }} aria-checked={value.alertEnabled}
          disabled={alertDisabled}
          onPress={() => onAlertToggle ? onAlertToggle(!value.alertEnabled) : update({ alertEnabled: !value.alertEnabled })}
          style={[styles.switchTarget, alertDisabled && styles.disabled]}>
          <View style={[styles.switchTrack, value.alertEnabled && styles.switchOn]}>
            <View style={[styles.switchThumb, { alignSelf: value.alertEnabled ? 'flex-end' : 'flex-start' }]} />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 26, gap: 16 },
  flex: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  section: { gap: 8 },
  label: { fontFamily: DesignSystem.fonts.sansSemiBold, fontSize: 10, lineHeight: 16, color: tokens.ink },
  caption: { fontFamily: DesignSystem.fonts.hand, fontSize: 13, lineHeight: 18, color: tokens.muted },
  bodyText: { fontFamily: DesignSystem.fonts.hand, fontSize: 16, lineHeight: 22, color: tokens.ink },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  counter: { width: 40, fontFamily: DesignSystem.fonts.sketchBold, fontSize: 30, lineHeight: 36, textAlign: 'center', color: tokens.ink },
  rule: { borderBottomWidth: 1, borderColor: '#D8D2C7', borderStyle: 'dashed' },
  buttonTarget: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  outlineButton: { minHeight: 36, paddingHorizontal: 10, borderRadius: 6, borderWidth: 2, borderColor: tokens.ink, justifyContent: 'center' },
  buttonText: { fontFamily: DesignSystem.fonts.sansSemiBold, fontSize: 11, lineHeight: 16, color: tokens.ink },
  priorityRow: { flexDirection: 'row', gap: 8 },
  priorityTarget: { flex: 1, minWidth: 0, minHeight: 48, justifyContent: 'center' },
  priorityFace: { minHeight: 36, borderWidth: 2, borderRadius: 3, borderColor: tokens.ink, flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center' },
  subtask: { flexDirection: 'row', alignItems: 'center' },
  checkboxTarget: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  checkLeading: { marginLeft: -16, marginRight: -8 },
  removeTrailing: { marginRight: -16 },
  checkbox: { width: 16, height: 16, borderWidth: 2, borderColor: tokens.ink, borderRadius: 2, alignItems: 'center', justifyContent: 'center' },
  completed: { textDecorationLine: 'line-through', color: tokens.muted },
  addRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  addInput: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: 8, borderWidth: 1, borderColor: '#D8D2C7', borderRadius: 4, textAlign: 'center', fontFamily: DesignSystem.fonts.sans, fontSize: 11, lineHeight: 16, color: tokens.ink },
  dashed: { borderStyle: 'dashed', borderWidth: 1 },
  notes: { borderWidth: 2, borderColor: tokens.ink, borderRadius: 4, overflow: 'hidden' },
  notesInput: { padding: 10, fontFamily: DesignSystem.fonts.hand, fontSize: 16, lineHeight: 22, color: tokens.ink },
  lines: { position: 'absolute', top: 29, left: 10, right: 10 },
  noteLine: { height: 22, borderTopWidth: 1, borderStyle: 'dashed', borderColor: '#D8D2C7' },
  switchTarget: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  switchTrack: { width: 44, height: 24, borderRadius: 12, backgroundColor: '#D8D2C7', padding: 3 },
  switchOn: { backgroundColor: tokens.ink },
  switchThumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: tokens.highlight },
  bell: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: tokens.ink, backgroundColor: tokens.highlight, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.45 },
});
