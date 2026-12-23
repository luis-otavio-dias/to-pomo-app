import { useState } from 'react';
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CatalogDurationRuler } from './CatalogDurationRuler';
import { CatalogTaskItem } from './CatalogTaskItem';
import { CatalogTaskOptions } from './CatalogTaskOptions';
import { TaskOptionsMotionExperiment } from './TaskOptionsMotionExperiment';

import { TaskNameField } from '@/features/tasks/TaskNameField';
import { SketchIconButton, type SketchButtonIcon } from '@/components/ui/SketchIconButton';
import { SketchFocusCard } from '@/features/focus/SketchFocusCard';
import { DesignSystem } from '@/constants/design-system';
import { SketchCardTokens } from '@/constants/sketch-card';

const ink = SketchCardTokens.ink;

export default function SketchCardDemoScreen() {
  const [catalogFocusTitle, setCatalogFocusTitle] = useState('To Do #3');
  const [lastIconAction, setLastIconAction] = useState('Toque em um botão para experimentar.');
  const [name, setName] = useState('Revisar Design System');
  const [focusRunning, setFocusRunning] = useState(false);
  const [alertEnabled, setAlertEnabled] = useState(true);
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ImageBackground
        source={require('@/assets/images/bullet-journal-paper.png')}
        resizeMode="repeat"
        style={styles.fill}
      >
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            testID="sketch-card-demo-scroll"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            <View style={styles.header}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Voltar"
                onPress={() => router.back()}
                style={styles.back}
              >
                <Ionicons name="arrow-back" size={20} color={ink} />
              </Pressable>
              <View style={styles.headerText}>
                <Text style={styles.title}>SketchCard</Text>
                <Text style={styles.subtitle}>Superfícies e controles · catálogo</Text>
              </View>
            </View>

            <CatalogDurationRuler />

            <TaskOptionsMotionExperiment />

            <View testID="catalog-home-examples" style={styles.catalogExamples}>
              <CatalogTaskItem testID="paper-surface-short" title="To Do #1"
                onStartFocus={() => { setCatalogFocusTitle('To Do #1'); setFocusRunning(false); }} />
              <CatalogTaskItem testID="paper-surface-two-lines" title="Revisar o projeto com atenção e calma"
                onStartFocus={() => { setCatalogFocusTitle('Revisar o projeto com atenção e calma'); setFocusRunning(false); }} />
              <SketchFocusCard testID="paper-surface-tall" title={catalogFocusTitle} timer="30:00"
                variant="default" showHeaderStatus={false} running={focusRunning} alertEnabled={alertEnabled}
                onToggleTimer={() => setFocusRunning((value) => !value)}
                onReset={() => setFocusRunning(false)}
                onToggleAlert={() => setAlertEnabled((value) => !value)} />
            </View>

            <View style={styles.example}>
              <Text style={styles.exampleLabel}>SketchIconButton · regular 44 / toque 48</Text>
              <View style={styles.iconExamples}>
                {([
                  ['close', 'Fechar'], ['profile', 'Perfil'], ['plus', 'Mais'],
                  ['minus', 'Menos'], ['menu', 'Menu'],
                ] satisfies [SketchButtonIcon, string][]).map(([icon, label]) => (
                  <View key={icon} style={styles.iconExample}>
                    <SketchIconButton icon={icon} accessibilityLabel={label}
                      testID={`sketch-icon-${icon}`} onPress={() => setLastIconAction(`${label} acionado.`)} />
                    <Text style={styles.iconLabel}>{label}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.iconExamples}>
                <View style={styles.iconExample}>
                  <SketchIconButton icon="plus" size="large" accessibilityLabel="Adicionar exemplo"
                    testID="sketch-icon-large" onPress={() => setLastIconAction('Adicionar acionado.')} />
                  <Text style={styles.iconLabel}>Grande · 58</Text>
                </View>
                <View style={styles.iconExample}>
                  <SketchIconButton icon="plus" disabled accessibilityLabel="Adicionar indisponível"
                    testID="sketch-icon-disabled" onPress={() => setLastIconAction('Ação desabilitada acionada.')} />
                  <Text style={styles.iconLabel}>Desabilitado</Text>
                </View>
              </View>
              <Text accessibilityLiveRegion="polite" style={styles.surfaceBody}>{lastIconAction}</Text>
            </View>

            <View style={styles.example}>
              <Text style={styles.exampleLabel}>Plano de sessões · cabeçalho bege</Text>
              <SketchFocusCard
                testID="sketch-card-beige-header"
                title="Revisar o projeto"
                timer="30:00"
                headerTone="beige"
                showHeaderStatus={false}
                running={focusRunning}
                alertEnabled={alertEnabled}
                onToggleTimer={() => setFocusRunning((value) => !value)}
                onReset={() => setFocusRunning(false)}
                onToggleAlert={() => setAlertEnabled((value) => !value)}
              />
            </View>

            <View style={styles.example} testID="catalog-task-name-example">
              <Text style={styles.exampleLabel}>Nome da tarefa</Text>
              <TaskNameField value={name} onChangeText={setName} testID="catalog-task-name" />
            </View>

            <View style={styles.example} testID="catalog-options-expanded-example">
              <Text style={styles.exampleLabel}>Mais opções · expandido</Text>
              <CatalogTaskOptions initialExpanded testID="catalog-options-expanded" />
            </View>

            <View style={styles.example} testID="catalog-options-collapsed-example">
              <Text style={styles.exampleLabel}>Mais opções · recolhido</Text>
              <CatalogTaskOptions initialExpanded={false} testID="catalog-options-collapsed" />
            </View>

            <Text style={styles.endNote}>Fim da demonstração · role para conferir a sombra do último card</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  catalogExamples: { gap: 16 },
  surfaceBody: { fontFamily: DesignSystem.fonts.hand, fontSize: 16, lineHeight: 22, color: SketchCardTokens.muted },
  iconExamples: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' },
  iconExample: { alignItems: 'center', gap: 8 },
  iconLabel: { fontFamily: DesignSystem.fonts.hand, fontSize: 13, lineHeight: 18, color: ink },
  safe: { flex: 1, backgroundColor: DesignSystem.colors.paper },
  fill: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 48, gap: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  back: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  title: { color: ink, fontFamily: DesignSystem.fonts.sketchBold, fontSize: 34, lineHeight: 40 },
  subtitle: { color: DesignSystem.colors.inkMuted, fontFamily: DesignSystem.fonts.hand, fontSize: 16 },
  example: { gap: 8 },
  exampleLabel: { color: DesignSystem.colors.inkMuted, fontFamily: DesignSystem.fonts.sansSemiBold, fontSize: 11, letterSpacing: 0.4 },
  endNote: { color: DesignSystem.colors.inkMuted, fontFamily: DesignSystem.fonts.hand, fontSize: 15, textAlign: 'center', marginTop: 2 },
});
