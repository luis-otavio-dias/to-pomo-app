# Nome da tarefa e Mais opções no catálogo

Referências: seção de nome de `25:154`, painel aberto `99:1417` e painel recolhido `109:1498`, no arquivo Figma `qinnQ7368IU0D82YWdvBaG`.

A solicitação atual prevalece sobre a descrição histórica de TaskSetup no DESIGN.md: estes dois nós de Mais opções apresentam somente título e chevron no cabeçalho, sem selo AVANÇADO ou ação Configurar.

## Componentes

- `TaskNameField`: valor controlado, Caveat Bold 25/33, rótulo Inter SemiBold 11/16, dica Patrick Hand 12/16 e duas pautas. O exemplo isolado reutiliza o perfil curto de papel, sem comprimir o contorno do card alto de foco.
- `AdvancedOptionsCard`: mesma API de expansão/conteúdo existente; cabeçalho Caveat Bold 26/32, recorte bege no próprio papel, indicador de foco por teclado e corpo desmontado quando fechado. As instâncias existentes da tela de criação recebem a atualização visual da superfície/cabeçalho; a lógica do formulário não foi migrada.
- `TaskOptionsFields`: campos controlados de estimativa, prazo, prioridade, subtarefas, notas e alerta. `CatalogTaskOptions` mantém todos os valores e o rascunho da subtarefa acima do corpo desmontado. Os dois exemplos usam esse mesmo componente, com estados iniciais diferentes.
- `ContentSizedInput`: mede a quebra real de texto na web e usa contentSize nativo; acompanha aumento e redução do conteúdo sem estimar altura por número de caracteres.

`assets/sketch-card/task-setup-profiles.json` contém os caminhos vetoriais das superfícies `118:1603` (350 × 699,228) e `118:1609` (350 × 70), filhos dos dois estados solicitados. Na dimensão original, a geometria reproduz o vetor. Na adaptação, os anchors e seus handles adjacentes são transladados juntos, preservando as tangentes e as regiões dos cantos. Papel, traço de 2 dp e silhueta preta +3/+4 usam o mesmo caminho final. O perfil curto é independente do perfil alto.

O corpo cresce com seu conteúdo. As áreas interativas de 48 dp aumentam a altura de repouso em relação à composição compacta do Figma; o texto e os controles conservam suas métricas visuais. A sombra fica dentro da reserva externa do SketchCard. Os cards TaskItem, foco Default e controles circulares já demonstrados foram preservados.

## Validação

Ver capturas e relatório em `docs/screenshots/task-setup/` (artefatos locais ignorados pelo Git). A validação é na exportação Expo web, Chromium/Linux, em larguras de 320 e 390 dp. Android e iOS ainda exigem verificação em dispositivo.

Verificações executadas: testes de geometria dos perfis de foco, item compacto e opções; `npx expo lint`; `npx tsc --noEmit`; `npx expo export --platform web --max-workers 2`. Todos passaram. No navegador, foram verificados Tab/Enter, foco ausente no repouso/clique, recolhimento para 70 dp de papel, preservação de todos os campos e do rascunho, adição/conclusão de subtarefa longa, anotações de cinco linhas, nome de duas e mais linhas, ausência de overflow horizontal e ausência de erros JavaScript.

A captura dos cards preservados em 390 dp é idêntica ao registro anterior desta etapa. Em 320 dp, a revisão confirmou as mesmas dimensões e composição; o registro obtido após redimensionar a janela apresentou pequenas diferenças de antialias em relação à janela nova. Os componentes e perfis dos itens e do foco não foram editados nesta etapa.

## Divisor recortado — 2026-11-04

O divisor do painel expandido é desenhado pelo `PaperSurface`, dentro do mesmo `ClipPath` vetorial do papel. O contorno é desenhado uma única vez por cima; a silhueta +3/+4 permanece fora do recorte. O cabeçalho conserva o fundo, a reserva de layout e os endpoints anteriores da linha (64,117 e 67,228 dp com o cabeçalho padrão), com traço de 2 dp.

No Figma, o divisor original `99:1427` está dentro do contêiner `208:2224`, usando a máscara vetorial `207:2210`, cópia exata de `118:1603`. O contorno `118:1606` fica acima desse contêiner e a silhueta continua diretamente no componente. Altura do componente e posição do corpo foram preservadas.

Capturas e relatório: `docs/screenshots/task-setup-divider/`. Chromium/Linux sobre a exportação Expo, 320 e 390 dp: nenhum pixel alterado pelo divisor fora do papel/contorno; silhueta fora do ClipPath; mesma geometria em máscara, papel, contorno e sombra; traço de 2 dp e endpoints preservados. Lint, TypeScript, testes de geometria e exportação web passaram. Renderização nativa em Android/iOS não foi executada.
