import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, FlatList, ImageBackground, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Href, router } from 'expo-router';
import { BlurTargetView, BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTasks } from '@/features/tasks/task-context';
import { Task } from '@/features/tasks/task-types';
import { TaskItem } from '@/features/tasks/TaskItem';
import { DesignSystem } from '@/constants/design-system';
import { JournalSurface } from '@/components/ui/JournalSurface';
import { JournalUnderline } from '@/components/ui/JournalUnderline';
import { SketchIconButton } from '@/components/ui/SketchIconButton';
import { SketchFocusCard } from '@/features/focus/SketchFocusCard';

const fmt = (seconds: number) => `${Math.floor(Math.max(0, seconds) / 60).toString().padStart(2, '0')}:${(Math.max(0, seconds) % 60).toString().padStart(2, '0')}`;

export default function TodoScreen() {
  const state = useTasks();
  const [listOverride, setListOverride] = useState<string | null>(null);
  const selectedListId = listOverride ?? state.tasks.find((task) => task.id === state.selectedTaskId)?.listId ?? state.lists[0]?.id;
  const list = useMemo(() => state.lists.find((item) => item.id === selectedListId) ?? state.lists[0], [state.lists, selectedListId]);
  const visibleTasks = useMemo(() => state.tasks.filter((task) => !selectedListId || task.listId === selectedListId), [state.tasks, selectedListId]);
  const focusedTask = state.focusSession ? state.tasks.find((task) => task.id === state.focusSession?.taskId) : undefined;
  const selectedTask = state.tasks.find((task) => task.id === state.selectedTaskId);
  const activeTask = state.focusSession && ['running', 'paused'].includes(state.focusSession.status)
    ? focusedTask : selectedTask ?? focusedTask;
  const [now, setNow] = useState(0);
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const blurTarget = useRef<View>(null);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    void AccessibilityInfo.isReduceTransparencyEnabled().then(setReduceTransparency);
    const subscription = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduceTransparency);
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (state.focusSession?.status !== 'running' || !state.focusSession.endsAt) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [state.focusSession?.status, state.focusSession?.endsAt]);
  const remaining = (session: typeof state.focusSession | undefined, fallback: number) => session?.status === 'running' && session.endsAt && now ? Math.max(0, Math.ceil((Date.parse(session.endsAt) - now) / 1000)) : session?.remainingSeconds ?? fallback;
  const ask = (title: string, message: string, onConfirm: () => void) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') { if (window.confirm(`${title}\n\n${message}`)) onConfirm(); return; }
    Alert.alert(title, message, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Confirmar', style: 'destructive', onPress: onConfirm }]);
  };

  const complete = (task: Task) => {
    if (activeTask?.id === task.id && ['running', 'paused'].includes(state.focusSession?.status ?? '')) {
      const finish = () => { void state.completeTaskAndFinish(task.id); };
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const choice = window.prompt('Concluir tarefa: 1 = encerrar bloco, 2 = continuar foco. Cancelar mantém a tarefa.');
        if (choice === '1') finish();
        if (choice === '2') void state.toggleTask(task.id);
        return;
      }
      Alert.alert('Concluir tarefa', 'O que deseja fazer com o bloco de foco?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Continuar foco', onPress: () => state.toggleTask(task.id) },
        { text: 'Encerrar bloco', style: 'destructive', onPress: finish },
      ]);
      return;
    }
    state.toggleTask(task.id);
  };

  const select = (id: string) => {
    if (state.focusSession && state.focusSession.taskId !== id && ['running', 'paused'].includes(state.focusSession.status)) {
      if (Platform.OS === 'web' && typeof window !== 'undefined') { if (window.confirm('Sessão em andamento\n\nEncerrar e trocar de tarefa?')) state.selectTask(id, 'finish'); return; }
      Alert.alert('Sessão em andamento', 'Trocar de tarefa?', [
        { text: 'Manter sessão', onPress: () => state.selectTask(id, 'keep') },
        { text: 'Encerrar e trocar', style: 'destructive', onPress: () => state.selectTask(id, 'finish') },
        { text: 'Cancelar', style: 'cancel' },
      ]);
    } else state.selectTask(id);
  };

  const renderTask = ({ item }: { item: Task }) => {
    const active = activeTask?.id === item.id;
    const session = active && state.focusSession?.taskId === item.id ? state.focusSession : undefined;
    if (active) {
      const status = session?.status === 'running' ? 'Em andamento' : session?.status === 'paused' ? 'Pausado' : session?.status === 'completed' ? 'Concluído' : 'Pronto para iniciar';
      return <SketchFocusCard
        testID={`todo-focus-${item.id}`}
        title={item.title}
        timer={fmt(remaining(session, item.focusMinutes * 60))}
        variant="default"
        currentSession={item.completedSessions + 1}
        totalSessions={item.targetSessions}
        running={session?.status === 'running'}
        alertEnabled={item.alertEnabled}
        onToggleTimer={() => session?.status === 'running' ? state.pauseFocus() : session?.status === 'paused' ? state.resumeFocus() : state.startFocus(item.id)}
        onReset={() => { if (session?.status === 'running') ask('Reiniciar bloco?', 'O tempo atual será perdido.', state.resetFocus); else state.resetFocus(); }}
        onToggleAlert={() => { if (Platform.OS === 'web' && typeof window !== 'undefined') window.alert('Alerta nativo indisponível na web.'); else void state.setAlertEnabled(item.id, !item.alertEnabled); }}
      >
        <View style={styles.links}>
          <Text style={styles.status}>{status}</Text>
          {session && ['running', 'paused'].includes(session.status) && <Pressable accessibilityRole="button" accessibilityLabel="Concluir bloco de foco" onPress={() => ask('Concluir bloco?', 'O bloco será contabilizado como concluído.', () => { void state.finishFocus(); })}><Text style={styles.link}>✓ Concluir bloco</Text></Pressable>}
          <Pressable accessibilityRole="button" accessibilityLabel="Ajustar duração" onPress={() => state.adjustDuration(item.id)} disabled={session?.status === 'running'}><Text style={[styles.link, session?.status === 'running' && styles.disabled]}>⚙ Ajustar duração</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Excluir tarefa" onPress={() => ask('Excluir tarefa?', 'A sessão será encerrada e a tarefa removida.', () => { void state.deleteTask(item.id); })}><Text style={styles.link}>Excluir</Text></Pressable>
        </View>
      </SketchFocusCard>;
    }
    return <TaskItem
      title={item.title}
      onStartFocus={() => select(item.id)}
      completedSessions={item.completedSessions}
      estimatedSessions={item.targetSessions}
      checked={!!item.completedAt}
      onToggleCheckbox={() => complete(item)}
      testID={`todo-task-${item.id}`}
    />;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.root}>
        <BlurTargetView ref={blurTarget} style={{ flex: 1 }}>
          <ImageBackground source={require('@/assets/images/bullet-journal-paper.png')} resizeMode="repeat" imageStyle={{ width: '100%', height: '100%' }} style={{ flex: 1 }}>
          <FlatList
            data={visibleTasks}
            renderItem={renderTask}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.content}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Nenhuma tarefa nesta lista</Text>
                <Text style={styles.meta}>Comece com uma pequena ação.</Text>
                <Pressable accessibilityRole="button" style={({ pressed }) => [styles.mainButton, pressed && styles.buttonPressed]} onPress={() => router.push('/new-task' as Href)}>
                  <JournalSurface fill="#141414" style={styles.mainButtonSurface}><Text style={styles.mainText}>Adicionar tarefa</Text></JournalSurface>
                </Pressable>
              </View>
            }
          />
          </ImageBackground>
        </BlurTargetView>
        <BlurView
          intensity={reduceTransparency ? 0 : 45}
          tint="light"
          blurTarget={blurTarget}
          blurMethod="dimezisBlurViewSdk31Plus"
          style={[styles.header, reduceTransparency && { backgroundColor: DesignSystem.colors.paper }]}
        >
          <SketchIconButton icon="menu" accessibilityLabel="Selecionar lista" onPress={() => {
            const index = state.lists.findIndex((item) => item.id === selectedListId);
            const next = state.lists[(index + 1) % state.lists.length];
            if (next) setListOverride(next.id);
          }} />
          <View style={styles.headerTitle}>
            <Text style={styles.title} numberOfLines={1}>To Do <Text style={styles.blue}>{list?.name ?? 'List #1'}</Text>⌄</Text>
            <JournalUnderline />
          </View>
          <SketchIconButton icon="profile" accessibilityLabel="Perfil" />
        </BlurView>
        {state.loading && <Text style={styles.loading}>Carregando tarefas…</Text>}
        {state.error && <Pressable style={styles.error} onPress={() => { if (state.error?.includes('carregar')) void state.retryLoad(); else state.clearError(); }}><Text style={styles.errorText}>{state.error}</Text></Pressable>}
        {!state.loading && <SketchIconButton icon="plus" size="large" accessibilityLabel="Adicionar nova tarefa" style={styles.fab} onPress={() => router.push('/new-task' as Href)} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden', backgroundColor: DesignSystem.colors.paper }, root: { flex: 1, width: '100%', maxWidth: '100%', minWidth: 0, overflow: 'hidden' }, loading: { position: 'absolute', top: 100, left: 20, zIndex: 10, color: DesignSystem.colors.ink }, header: { position: 'absolute', zIndex: 5, top: 0, left: 0, right: 0, height: 100, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden', backgroundColor: 'rgba(250,246,238,0.55)' }, headerTitle: { alignItems: 'center', flex: 1, minWidth: 0, paddingHorizontal: 4, paddingVertical: 4 }, title: { width: '100%', textAlign: 'center', fontFamily: DesignSystem.fonts.sketchBold, fontSize: 28, lineHeight: 40, paddingHorizontal: 4, includeFontPadding: false, color: DesignSystem.colors.ink }, blue: { color: DesignSystem.colors.inkBlue }, content: { paddingTop: 110, paddingHorizontal: 16, paddingBottom: 100, gap: 14 }, meta: { fontFamily: DesignSystem.fonts.sans, color: DesignSystem.colors.inkMuted, fontSize: 11, marginTop: 2 }, links: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 }, status: { fontFamily: DesignSystem.fonts.hand, fontSize: 13, lineHeight: 18, color: DesignSystem.colors.inkMuted }, link: { fontFamily: DesignSystem.fonts.hand, fontSize: 13, lineHeight: 18, color: DesignSystem.colors.inkMuted }, disabled: { opacity: 0.5 }, mainButton: { minHeight: 50, flexShrink: 1 }, buttonPressed: { transform: [{ translateY: 2 }] }, mainButtonSurface: { minHeight: 50, paddingLeft: 18, paddingRight: 23, paddingTop: 6, paddingBottom: 12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }, mainText: { color: DesignSystem.colors.paperCard, fontFamily: DesignSystem.fonts.sketchBold, fontSize: 21, lineHeight: 28, flexShrink: 1 }, fab: { position: 'absolute', right: 22, bottom: 20 }, empty: { alignItems: 'center', paddingTop: 180, gap: 12 }, emptyTitle: { textAlign: 'center', paddingHorizontal: 8, lineHeight: 38, fontFamily: DesignSystem.fonts.sketchBold, fontSize: 28, color: DesignSystem.colors.ink }, error: { position: 'absolute', top: 88, left: 20, right: 20, zIndex: 10, backgroundColor: '#F8D8D0', padding: 10, borderRadius: 8 }, errorText: { color: DesignSystem.colors.inkCoral, fontFamily: DesignSystem.fonts.sans, fontSize: 12 } });
