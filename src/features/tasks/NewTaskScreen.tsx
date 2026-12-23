import React, { useCallback, useMemo, useRef, useState, type SetStateAction } from 'react';
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BlurTargetView, BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';

import { JournalUnderline } from '@/components/ui/JournalUnderline';
import { SketchIconButton } from '@/components/ui/SketchIconButton';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens as tokens } from '@/constants/sketch-card';
import { requestFocusPermission } from '@/features/focus/focus-notifications';
import { TaskOptionsMotionPanel } from '@/features/sketch-card/TaskOptionsMotionPanel';
import { useSystemReducedMotion } from '@/hooks/useSystemReducedMotion';
import { DurationRulerSection } from './DurationRulerSection';
import { ListOption } from './ListOption';
import { useTasks } from './task-context';
import type { TaskPriority } from './task-types';
import { TaskOptionsFields, type TaskOptionsValue } from './TaskOptionsFields';

const toOptionsPriority = (priority: TaskPriority): TaskOptionsValue['priority'] =>
  priority === 'low' ? 'Baixa' : priority === 'high' ? 'Alta' : 'Média';

const fromOptionsPriority = (priority: TaskOptionsValue['priority']): TaskPriority =>
  priority === 'Baixa' ? 'low' : priority === 'Alta' ? 'high' : 'medium';

export interface NewTaskScreenProps {
  onClose?: () => void;
}

/** Nova tarefa / Tela · família atual (Figma 267:2309). */
export default function NewTaskScreen({ onClose }: NewTaskScreenProps) {
  const { lists, draft, setDraft, draftSaved, saveDraft, createTask, createList, loading, error, clearError, retryLoad } = useTasks();
  const reduced = useSystemReducedMotion();
  const [newList, setNewList] = useState('');
  const [showNewList, setShowNewList] = useState(false);
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const listInputRef = useRef<TextInput>(null);
  const blurTarget = useRef<View>(null);
  const [saving, setSaving] = useState(false);
  const [alertError, setAlertError] = useState('');

  const update = useCallback(
    (patch: Partial<typeof draft>) => { clearError?.(); setDraft(patch); },
    [clearError, setDraft],
  );

  const optionsValue = useMemo<TaskOptionsValue>(() => ({
    sessions: draft.targetSessions,
    dueDate: draft.dueAt ? draft.dueAt.slice(0, 10) : '',
    priority: toOptionsPriority(draft.priority),
    subtasks: draft.subtasks.map((item) => ({ id: item.id, title: item.title, done: item.completed })),
    notes: draft.notes,
    alertEnabled: draft.alertEnabled,
  }), [draft]);

  const handleOptionsChange = useCallback((action: SetStateAction<TaskOptionsValue>) => {
    const next = typeof action === 'function' ? action(optionsValue) : action;
    update({
      targetSessions: Math.max(1, Math.min(16, next.sessions)),
      dueAt: next.dueDate ? new Date(`${next.dueDate}T12:00:00`).toISOString() : undefined,
      priority: fromOptionsPriority(next.priority),
      subtasks: next.subtasks.map((item) => ({ id: item.id, title: item.title, completed: item.done })),
      notes: next.notes,
      alertEnabled: next.alertEnabled,
    });
  }, [optionsValue, update]);

  const submit = async () => {
    if (!draft.title.trim() || loading || saving) return;
    setSaving(true);
    try {
      const task = await createTask();
      if (task) onClose?.();
    } finally { setSaving(false); }
  };

  const close = async () => {
    if (saving) return;
    setSaving(true);
    try { await saveDraft(); onClose?.(); }
    catch { /* O erro de gravação é mostrado pelo provedor. */ }
    finally { setSaving(false); }
  };

  const addList = async () => {
    const name = newList.trim();
    if (!name || saving) return;
    setSaving(true);
    try {
      if (await createList(name)) {
        setNewList('');
        setShowNewList(false);
      }
    } finally { setSaving(false); }
  };

  const changeAlert = async (enabled: boolean) => {
    if (enabled && !await requestFocusPermission()) {
      setAlertError('Permissão para alertas não concedida.');
      return;
    }
    setAlertError('');
    update({ alertEnabled: enabled });
  };

  const submitDisabled = loading || saving || !draft.title.trim();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ImageBackground
        source={require('@/assets/images/bullet-journal-paper.png')}
        resizeMode="repeat"
        imageStyle={{ width: '100%', height: '100%' }}
        style={styles.flex}
      >
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <BlurTargetView ref={blurTarget} style={styles.flex}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
              <View style={styles.floatingSection}>
                <View style={styles.nameHeader}>
                  <View style={styles.nameLabelRow}>
                    <View style={styles.accentDot} />
                    <Text style={styles.nameLabel}>NOME DA TAREFA</Text>
                  </View>
                  <Text style={styles.nameHint}>página de planejamento</Text>
                </View>
                <View style={styles.nameField}>
                  <View pointerEvents="none" accessible={false} style={styles.nameRules}>
                    <View style={styles.nameRule} />
                    <View style={styles.nameRule} />
                  </View>
                  <TextInput
                    accessibilityLabel="Nome da tarefa"
                    maxLength={200}
                    value={draft.title}
                    onChangeText={(title) => update({ title })}
                    placeholder="O que você vai realizar hoje?"
                    placeholderTextColor={tokens.muted}
                    multiline
                    style={styles.titleInput}
                  />
                </View>
                <View style={styles.sectionDivider} />
              </View>

              <View style={styles.floatingSection}>
                <Text style={styles.sectionTitle}>Selecionar Lista:</Text>
                <View style={styles.chips}>
                  {lists.map((list) => (
                    <ListOption
                      key={list.id}
                      state={draft.listId === list.id ? 'selected' : 'default'}
                      label={`#${list.name}`}
                      accessibilityRole="button"
                      accessibilityLabel={`Lista ${list.name}`}
                      accessibilityState={{ selected: draft.listId === list.id }}
                      aria-selected={draft.listId === list.id}
                      onPress={() => update({ listId: list.id })}
                      style={styles.listTarget}
                    />
                  ))}
                  <ListOption
                    state="new"
                    label="+ Nova lista"
                    accessibilityRole="button"
                    accessibilityLabel="Nova lista"
                    accessibilityState={{ expanded: showNewList }}
                    onPress={() => { setShowNewList(true); listInputRef.current?.focus(); }}
                    style={styles.listTarget}
                  />
                </View>
                {showNewList && (
                  <TextInput
                    autoFocus
                    accessibilityLabel="Nome da nova lista"
                    ref={listInputRef}
                    value={newList}
                    onChangeText={setNewList}
                    onSubmitEditing={addList}
                    placeholder="Nome da nova lista"
                    placeholderTextColor={tokens.muted}
                    style={styles.listInput}
                    returnKeyType="done"
                  />
                )}
                <View style={styles.sectionDivider} />
              </View>

              <View style={styles.floatingSection}>
                <DurationRulerSection
                  value={draft.focusMinutes}
                  onChange={(focusMinutes) => update({ focusMinutes })}
                />
              </View>

              <TaskOptionsMotionPanel motion="continuous" initialExpanded testID="new-task-options">
                <TaskOptionsFields
                  value={optionsValue}
                  onChange={handleOptionsChange}
                  subtaskDraft={subtaskDraft}
                  onChangeSubtaskDraft={setSubtaskDraft}
                  maxSessions={16}
                  alertCaption={Platform.OS === 'web' ? 'Alerta nativo indisponível na web' : 'Som de sineta artesanal'}
                  alertDisabled={Platform.OS === 'web'}
                  onAlertToggle={(enabled) => { void changeAlert(enabled); }}
                />
                {alertError ? <Text style={styles.alertError}>{alertError}</Text> : null}
              </TaskOptionsMotionPanel>

              {error && (
                <Pressable onPress={() => { if (error.includes('carregar')) void retryLoad(); else clearError(); }}>
                  <Text style={styles.error}>{error}</Text>
                </Pressable>
              )}
            </ScrollView>
          </BlurTargetView>

          <View style={styles.header}>
            <BlurView
              pointerEvents="none"
              intensity={20}
              tint="light"
              blurTarget={blurTarget}
              blurMethod="dimezisBlurViewSdk31Plus"
              style={StyleSheet.absoluteFill}
            />
            <ImageBackground
              source={require('@/assets/images/bullet-journal-paper.png')}
              resizeMode="repeat"
              imageStyle={{ width: '100%', height: '100%' }}
              style={styles.paperTexture}
            />
            <View style={styles.headerRow}>
              <SketchIconButton pressReturnMs={reduced ? 0 : 90} icon="close" accessibilityLabel="Fechar" onPress={close} />
              <View style={styles.headerTitle}>
                <Text style={styles.title} numberOfLines={1}>Nova Tarefa</Text>
                <JournalUnderline />
              </View>
              <View style={styles.headerSpacer} />
            </View>
            <View style={styles.headerDivider} />
          </View>

          <View style={styles.footer}>
            <BlurView
              pointerEvents="none"
              intensity={22}
              tint="light"
              blurTarget={blurTarget}
              blurMethod="dimezisBlurViewSdk31Plus"
              style={StyleSheet.absoluteFill}
            />
            <Pressable
              accessibilityRole="button"
              disabled={submitDisabled}
              onPress={submit}
              style={({ pressed }) => [
                styles.submit,
                submitDisabled && styles.submitDisabled,
                pressed && !submitDisabled && styles.submitPressed,
              ]}
            >
              {[0, 1].map((side) => (
                <View pointerEvents="none" key={side} style={[styles.hatch, side === 0 ? { left: 2 } : { right: 2 }]}>
                  {Array.from({ length: 12 }, (_, i) => (
                    <View key={i} style={[styles.hatchStripe, { top: i * 6 - 3 }]} />
                  ))}
                </View>
              ))}
              <Text accessible={false} style={styles.submitCheck}>✓</Text>
              <Text style={styles.submitText}>{loading || saving ? 'Salvando…' : 'Adicionar tarefa'}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={saving}
              onPress={() => { void saveDraft().catch(() => {}); }}
              style={styles.draftStatus}
            >
              <View style={[styles.statusDot, !draftSaved && styles.unsavedDot]} />
              <Text style={styles.saved}>{draftSaved ? 'Rascunho salvo' : 'Salvar rascunho'}</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden', backgroundColor: DesignSystem.colors.paper },
  flex: { flex: 1, width: '100%', maxWidth: '100%', minWidth: 0 },
  content: { paddingHorizontal: 20, paddingTop: 94, paddingBottom: 152, gap: 16 },
  floatingSection: { paddingHorizontal: 14, gap: 12 },
  sectionDivider: { borderBottomWidth: 1, borderStyle: 'dashed', borderColor: '#D8D2C7', marginTop: 4 },
  accentDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2339D6' },
  nameHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  nameLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nameLabel: { fontFamily: DesignSystem.fonts.sansSemiBold, fontSize: 11, lineHeight: 16, letterSpacing: 0.4, color: '#2339D6' },
  nameHint: { fontFamily: DesignSystem.fonts.hand, fontSize: 12, lineHeight: 16, color: tokens.muted },
  nameField: { position: 'relative', minHeight: 74 },
  nameRules: { ...StyleSheet.absoluteFill, paddingTop: 37, justifyContent: 'space-between', paddingBottom: 4 },
  nameRule: { borderBottomWidth: 1, borderStyle: 'dashed', borderColor: '#D8D2C7' },
  titleInput: {
    minHeight: 74,
    padding: 0,
    fontFamily: DesignSystem.fonts.sketchBold,
    fontSize: 25,
    lineHeight: 33,
    color: tokens.ink,
    textAlignVertical: 'top',
  },
  sectionTitle: { fontFamily: DesignSystem.fonts.sketchBold, fontSize: 20, lineHeight: 26, color: tokens.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 0 },
  listTarget: { minHeight: 48, justifyContent: 'center' },
  listInput: {
    borderBottomWidth: 1,
    borderBottomColor: '#D8D2C7',
    fontFamily: DesignSystem.fonts.hand,
    fontSize: 17,
    minHeight: 44,
    paddingVertical: 4,
    color: tokens.ink,
  },
  alertError: { paddingHorizontal: 22, paddingBottom: 16, color: '#b3261e', fontFamily: DesignSystem.fonts.sansBold, fontSize: 12 },
  error: { color: '#b3261e', fontFamily: DesignSystem.fonts.sansBold, fontSize: 13, paddingHorizontal: 14 },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    paddingHorizontal: 34,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: 'rgba(250, 245, 234, 0.72)',
  },
  paperTexture: { ...StyleSheet.absoluteFill, opacity: 0.25, pointerEvents: 'none' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  headerTitle: { flex: 1, minWidth: 0, alignItems: 'center' },
  headerSpacer: { width: 48, flexShrink: 0 },
  title: {
    width: '100%',
    textAlign: 'center',
    fontFamily: DesignSystem.fonts.sketchBold,
    fontSize: 30,
    lineHeight: 40,
    color: tokens.ink,
    includeFontPadding: false,
  },
  headerDivider: { marginTop: 8, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: '#D8D2C7' },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    paddingHorizontal: 34,
    paddingVertical: 16,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#D8D2C7',
    backgroundColor: 'rgba(255, 253, 249, 0.72)',
  },
  submit: {
    minHeight: 58,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: tokens.ink,
    borderWidth: tokens.strokeWidth,
    borderColor: tokens.ink,
    borderRadius: 3,
    overflow: 'hidden',
  },
  submitDisabled: { opacity: 0.5 },
  submitPressed: { opacity: 0.85, transform: [{ translateY: 1 }] },
  submitCheck: { fontFamily: DesignSystem.fonts.hand, fontSize: 24, lineHeight: 30, color: tokens.highlight },
  submitText: { fontFamily: DesignSystem.fonts.sketchBold, fontSize: 24, lineHeight: 30, color: tokens.highlight },
  hatch: { position: 'absolute', top: 0, bottom: 0, width: 7, overflow: 'hidden' },
  hatchStripe: {
    position: 'absolute',
    width: 16,
    height: 2,
    left: -5,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    transform: [{ rotate: '-45deg' }],
  },
  draftStatus: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 24 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#1F8A4C' },
  unsavedDot: { backgroundColor: 'transparent', borderWidth: 1, borderColor: tokens.ink },
  saved: { fontFamily: DesignSystem.fonts.sketchBold, fontSize: 15, lineHeight: 20, color: tokens.ink },
});
