# Design system: primeira etapa

Implementação de `PaperSurface` e `SketchIconButton`, demonstrada na rota existente `/sketch-card-demo`.

## Contrato e reutilização

- `SketchCard` mantém API pública, medição por `onLayout`, padding e reserva externa. Delega somente a decoração ao `PaperSurface`.
- `PaperSurface` reutiliza `createSketchPath`, `createFocusCardPath` e os SVGs locais originais. Caminho memoizado por dimensão/perfil; papel e silhueta usam a mesma geometria. Mantidos recorte do cabeçalho, borda 2 e offsets dos cards +3/+4. Silhuetas dos perfis legados agora também usam preto sólido.
- Perfis `compact` e `expanded` continuam legados. Os exemplos baixos usam `compact`: comprimir o perfil alto `default` para cerca de 100 dp produz saliências por preservar seus cantos rígidos. Esta etapa não altera nem aprova novas curvas.
- `SketchIconButton`: círculo 44 em alvo 48, ou círculo 58 em alvo 62; silhueta de diâmetro idêntico em +1/+2, borda 2, sem blur/elevation. Pressionar move face e ícone em +1 Y e mantém silhueta/alvo fixos. Ícones SVG de traço consistente, sem caracteres tipográficos. Rótulo acessível obrigatório; disabled bloqueia ações.
- Tokens de controles circulares ficam em `SketchIconButtonTokens`; os tokens dos cards não foram alterados.
- Home, criação e lógica do timer não foram migradas. `TaskItem`, `FocusTaskCard` e `TaskSetup` permanecem fora do escopo.

## Referências

- [Variações do papel](https://www.figma.com/design/qinnQ7368IU0D82YWdvBaG?node-id=5-35)
- [Geometria Default](https://www.figma.com/design/qinnQ7368IU0D82YWdvBaG?node-id=51-299) e [board](https://www.figma.com/design/qinnQ7368IU0D82YWdvBaG?node-id=2-86)
- [Botão circular](https://www.figma.com/design/qinnQ7368IU0D82YWdvBaG?node-id=171-1669): círculo 58, alvo 62. A instrução desta etapa fixa +1/+2, independentemente de versões anteriores.

## Validação executada

- Testes existentes: `node --test scripts/tests/focus-card-geometry.test.cjs`, incluindo fidelidade do Bézier original e estabilidade de cantos/tangentes ao redimensionar.
- ESLint dos cinco arquivos TypeScript alterados e `expo lint`.
- `tsc --noEmit` na origem e após a implementação: origem sem erros, inclusive sem os dois erros históricos de CSS mencionados na solicitação; resultado final sem novos erros.
- `expo export --platform web --max-workers 2`: exportação estática bem-sucedida, incluindo `/sketch-card-demo`.
- Chromium/Linux sobre a exportação, viewports 320, 390 e 430: fontes locais carregadas, capturas de cards e controles, expansão/recolhimento, acionamento com Enter, disabled sem ação, targets 48/62, deslocamento da face pressionada e ausência de overflow horizontal/erros JavaScript.
- Comparação visual com as referências do Figma e SVGs locais preservados. Não foi feita aprovação visual humana nem comparação pixel a pixel calibrada.

Android e iOS não foram executados em dispositivo ou simulador. A implementação usa React Native e react-native-svg compatíveis com o Expo SDK 57 instalado, mas a renderização e acessibilidade nessas plataformas permanecem pendentes de validação.
