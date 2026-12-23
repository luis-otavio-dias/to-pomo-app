# Plano de implementação — Bullet Journal e Sessão ativa

## Objetivo e referências

Implementar no app Expo SDK 57 as telas escolhidas em [`design-demo/new-task/bullet-journal.html`](../design-demo/new-task/bullet-journal.html) e [`design-demo/todo/active-session.html`](../design-demo/todo/active-session.html). O HTML serve como referência visual e de comportamento; a interface final usa componentes React Native e Expo Router. A lista de tarefas permanece na rota `/todo`; o formulário de nova tarefa abre como tela modal em `/new-task`.

O projeto já tem fontes, cores, `WobblyBox`, `WobblyCircle`, `SketchCheckbox`, uma rota `/todo` em pré-foco e `useTimer`. Há tarefas apenas em memória, nenhuma tela de criação nativa e nenhuma persistência. O timer atual decrementa um contador por intervalo, então precisa ser substituído antes de representar uma sessão ativa confiável.

## Estado e regras compartilhadas

- `Task`: `id`, `listId`, `title`, `completedAt?`, `focusMinutes` (25, 30 ou 45), `targetSessions` (1–16), `completedSessions`, `dueAt?`, `priority`, `notes`, `subtasks[]`, `alertEnabled`, `createdAt` e `updatedAt`. O título é obrigatório; notas, prazo e subtarefas são opcionais. Os valores iniciais do formulário seguem o protótipo: 25 minutos, quatro sessões e alerta ligado.
- `FocusSession`: `taskId`, `durationSeconds`, `status` (`idle`, `running`, `paused`, `completed`), `startedAt?`, `endsAt?`, `remainingSeconds` e `completedAt?`. Existe no máximo uma sessão em andamento no aplicativo. Contabilizar uma sessão concluída uma única vez.
- `TaskList`: `id`, `name`, `createdAt`. Criar uma lista inicial para substituir o `#List #1` fixo. O seletor do Bullet Journal grava `listId` real; o botão de nova lista abre uma entrada simples e salva a lista antes de selecioná-la.
- Uma fonte de estado acima das rotas expõe ações como `createTask`, `toggleTask`, `selectTask`, `startFocus`, `pauseFocus`, `resumeFocus`, `resetFocus` e `finishFocus`. Não duplicar tarefas ou timer em estados locais de cada tela. Persistir os registros em um repositório versionado com `@react-native-async-storage/async-storage`, que atende iOS, Android e web; manter a interface do repositório separada para uma futura migração. Salvar o rascunho do formulário separadamente e só mostrar “Rascunho salvo” depois da gravação bem-sucedida.
- Calcular o tempo restante a partir de `endsAt - Date.now()`, usando um intervalo apenas para atualizar a apresentação. Ao pausar, gravar o restante e limpar `endsAt`; ao retomar, criar novo `endsAt`. Ao reabrir o app, reconciliar o prazo e finalizar uma sessão vencida uma só vez. Trocar de tarefa durante foco ativo exige uma escolha explícita: manter a sessão atual ou encerrá-la.

## Navegação e estrutura

1. Mover as rotas atuais `index`, `todo` e `explore` para `src/app/(tabs)/` sem alterar suas URLs. O layout raiz passa a conter fonte/tema, o provedor de tarefas e um `Stack`; `src/app/(tabs)/_layout.tsx` mantém `AppTabs`. A rota `src/app/new-task.tsx` fica fora das abas e usa apresentação modal. Assim o FAB da lista abre `/new-task` e o botão Fechar retorna à lista. Conferir o comportamento dos tabs nativos e do menu web após a mudança.
2. Deixar `src/app/` apenas com arquivos de rota e layout. Criar os componentes de tela em `src/features/tasks/` e `src/features/focus/`; manter tokens visuais em `src/constants/design-system.ts` e componentes reaproveitáveis em `src/components/ui/`.

## Entrega 1 — base de dados e fluxo mínimo

- Definir tipos, validação do formulário, repositório, hidratação inicial e dados de demonstração apenas quando o armazenamento estiver vazio.
- Criar a rota modal e ligar o FAB à abertura. Salvar uma tarefa com título, lista e duração; voltar à lista com a nova tarefa visível e selecionável. Fechar sem salvar preserva o rascunho para retorno posterior.
- Exibir carregamento, falha ao ler/gravar e recuperação sem perder os dados digitados. Verificar navegação direta para `/todo` e `/new-task`.

## Entrega 2 — Bullet Journal completo

- Montar cabeçalho, papel pontilhado, cartão de título com linhas, seletor de lista, bloco de duração, seção expansível de opções e barra fixa “Adicionar tarefa”. Reusar as fontes já carregadas; ajustar ou criar primitivas de borda desenhada só quando representarem um padrão das duas telas.
- Ligar duração, sessões estimadas, prioridade, prazo, subtarefas, notas e alerta ao rascunho controlado. O prazo abre um seletor nativo em iOS/Android e um controle apropriado no web. Oferecer remoção do prazo. Os textos de exemplo do HTML são apenas dados de demonstração, não valores preenchidos para toda tarefa nova.
- Considerar a área segura, o teclado e a barra inferior: o campo em foco deve continuar visível; o envio não pode ser coberto pelo teclado. Validar título vazio, títulos longos e o limite de sessões. Desabilitar envio durante gravação e evitar criação duplicada por toque repetido.

## Entrega 3 — Sessão ativa

- Substituir a lista fixa em `src/app/todo.tsx` por tarefas persistidas em `FlatList` ou lista equivalente, preservando o cartão de foco dentro da ordem da lista. Criar estados visuais para tarefa comum, concluída e ativa, com tempo, progresso de sessões e controles de pausar/retomar, reiniciar, ajustar duração e alerta.
- Ligar o cartão ao relógio compartilhado. Ajustar duração só quando o bloco estiver parado; reiniciar pede confirmação durante uma sessão em andamento. Ao concluir a tarefa com foco ativo, apresentar as escolhas do protótipo: encerrar bloco, continuar foco ou cancelar. Concluir a tarefa não encerra o foco por efeito colateral.
- Posicionar o cabeçalho translúcido acima da lista para que o conteúdo passe por trás ao rolar. Usar `expo-blur` com uma camada de papel semitransparente; no Android, usar `BlurTargetView` e `blurTarget`, com método que evita custo alto em versões antigas. Verificar contraste e legibilidade em rolagem. `expo-glass-effect` já está instalado, mas `GlassView` só funciona em iOS 26+; não é a base cross-platform desse cabeçalho.
- Manter o FAB fora da área do tab bar e das áreas seguras. Criar estado vazio com ação “Adicionar tarefa”, além de estados para sessão pausada, concluída e tarefa excluída.

## Entrega 4 — alertas e acabamento

- Implementar o interruptor “Alerta ao terminar” com notificação local via `expo-notifications` no iOS/Android. Pedir permissão quando o usuário habilitar o recurso; agendar ao iniciar ou retomar e cancelar ao pausar, reiniciar ou encerrar. Se a permissão for negada, mostrar esse estado e manter o timer funcional. Na web, informar que o alerta nativo não está disponível ou fornecer uma alternativa própria verificada.
- Ajustar acessibilidade: nomes e estados de botões, alvos de toque, ordem de foco, contraste sobre vidro, texto ampliado e redução de transparência/movimento. Confirmar cabeçalho e barra inferior em telefone pequeno e grande, Android e iOS, além do navegador suportado.

## Critérios de aceite

1. Uma tarefa criada no Bullet Journal aparece na lista correta, com todas as opções salvas, e continua após fechar e reabrir o app.
2. É possível iniciar, pausar, retomar, reiniciar e concluir um bloco; o tempo permanece correto após o app ficar em segundo plano ou ser reaberto. Nunca há duas sessões ativas nem contagem duplicada.
3. Concluir uma tarefa durante o foco oferece as três escolhas e mantém tarefa e sessão consistentes. O seletor de lista, as subtarefas e o prazo funcionam com dados reais.
4. O cabeçalho mantém o efeito translúcido durante a rolagem e os controles permanecem legíveis e acionáveis em iOS, Android e web.
5. Passam `npx tsc --noEmit`, `npx expo lint` e `npx expo-doctor`; os fluxos são conferidos manualmente nos três alvos. O lint já apresenta um erro em `use-color-scheme.web.ts` e um aviso em `SketchCheckbox.tsx`, que precisam ser resolvidos antes do aceite final.

## Dependências e documentação verificada

O projeto usa Expo SDK 57 e `package-lock.json`; instalar pacotes com `npx expo install`. Planejar `@react-native-async-storage/async-storage`, `expo-blur`, `expo-notifications` e um seletor de data compatível com os alvos. Módulos nativos adicionados exigem nova development build; não editar `ios/` ou `android/` manualmente.

- [Referência do Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/)
- [Expo Router](https://docs.expo.dev/router/introduction.md)
- [Expo BlurView, incluindo configuração Android](https://docs.expo.dev/versions/v57.0.0/sdk/blur-view/)
- [Limites do Expo GlassEffect](https://docs.expo.dev/versions/v57.0.0/sdk/glass-effect/)
- [Async Storage no Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/sdk/async-storage/)
- [Notificações locais](https://docs.expo.dev/versions/v57.0.0/sdk/notifications/)
