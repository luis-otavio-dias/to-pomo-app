# Experimento de motion — Mais opções

Escopo: apenas `/sketch-card-demo`. Home, criação de tarefas, `AdvancedOptionsCard`, `PaperSurface`, tokens globais e os exemplos anteriores não recebem o comportamento experimental.

`TaskOptionsMotionExperiment` apresenta **A — Papel contínuo como versão escolhida**, conforme decisão do responsável após a comparação. B permanece disponível apenas pela ação “Mostrar comparação com B”, para referência. Quando a comparação está aberta, as instâncias do mesmo `TaskOptionsMotionPanel` ficam empilhadas abaixo de 760 dp disponíveis. O estado controlado de `TaskOptionsFields`, incluindo anotações e rascunho de subtarefa, pertence a cada exemplo e fica acima do corpo desmontável.

## Tratamentos

| | A — Papel contínuo | B — Revelação curta |
|---|---|---|
| Altura | 240 ms ao abrir, 190 ms ao fechar | Estado final imediato após medir o corpo |
| Chevron | 180°, acompanha a duração da transição | 180° em 120 ms |
| Conteúdo | Fade de 120 ms ao abrir, 60 ms ao fechar | Fade de 120 ms ao abrir; desmonta imediatamente ao fechar |
| Movimento reduzido | Altura, conteúdo e chevron no estado final | Altura, conteúdo e chevron no estado final |

Desaceleração: Bézier `(0.2, 0, 0, 1)`, sem mola ou rebote. A altura, a rotação e a opacidade são valores independentes do Reanimated já instalado. Uma interrupção cancela a animação anterior e continua do valor apresentado; não reinicializa altura ou rotação. Mudanças de conteúdo são medidas e atualizam a altura de destino.

O cabeçalho fica ancorado no topo. Apenas o corpo recebe `overflow: hidden`; a decoração fica fora do recorte com a reserva de sombra existente. O cabeçalho informa `expanded`; ao recolher, o corpo recebe `aria-hidden`, `no-hide-descendants` e `inert` na web, e é desmontado ao concluir a transição A. Na B e com movimento reduzido, desmonta imediatamente. A preferência do sistema também é observada quando muda durante a sessão.

## Superfície

As referências Figma são `109:1498` e `99:1417`, com os vetores locais em `assets/sketch-card/task-setup-profiles.json`. Os exports têm topologias distintas. Para este experimento de **papel contínuo**, ambos os tratamentos usam o perfil **curto** aprovado, adaptado para alturas longas pela regra existente de cantos fixos; não há compressão do vetor alto nem troca de perfil no meio do movimento. Essa extensão para o estado alto é uma proposta do catálogo, não uma alegação de identidade exata ao export expandido. Os exemplos estáticos continuam usando seus perfis anteriores.

`task-options-motion-geometry.ts` prepara a forma afim do adaptador existente uma vez por largura. Um único valor de altura determina o layout, as dimensões do SVG e o caminho derivado no runtime de UI. Máscara, preenchimento, contorno e silhueta leem esse mesmo caminho. Borda de 2 dp e translação da silhueta +3/+4 são constantes; não há scale de viewBox, blur ou sorteio de curvas.

## Validação executada

Expo SDK 57, exportação web de produção, Chromium/Linux. Larguras de viewport: **320 e 390 dp**, papel com 280 e 350 dp após margens e reserva externa. Também foi conferida a comparação lado a lado em viewport de 840 dp.

- Anotação longa e subtarefa de duas linhas; notas crescem sem rolagem interna ou corte.
- Fechar/reabrir preserva notas e quantidade; A e B mantêm valores independentes e chegam às mesmas dimensões finais. Com o mesmo texto longo: 976 dp externos em 320 e 868 dp em 390.
- Tab não entra no corpo recolhido; controles ocultos não aparecem na consulta da árvore acessível. A validação é estrutural no navegador; VoiceOver e TalkBack não foram executados.
- Toques rápidos durante abertura e fechamento de A, e sequências rápidas em B, terminam no estado pedido sem corpo residual.
- Em todos os quadros amostrados de A, caminho do contorno = caminho da silhueta e altura do SVG = altura apresentada + reserva. A borda permanece em 2 dp.
- `prefers-reduced-motion` emulado aplica os estados finais sem altura ou rotação intermediária persistente.
- TypeScript, lint, testes do adaptador geométrico e exportação Expo web passaram.

Android e iOS **não foram testados**. Fluidez no runtime nativo, teclado e leitores de tela precisam de validação em dispositivo antes de promover qualquer opção para produção.

## Evidências e reprodução

Artefatos locais em `docs/screenshots/task-options-motion/`: `comparacao-a-b.mp4`, imagens a 320/390 dp e `validation.json`. O MP4 é uma gravação real do catálogo no Chromium, com ciclos de abertura, fechamento e interrupção; não é uma reconstituição em HTML ou um vídeo do Figma.

```bash
npx expo export --platform web --output-dir /tmp/task-options-motion-web --max-workers 2
python3 -m http.server 8770 --directory /tmp/task-options-motion-web
# Em outro terminal, com Playwright e Chromium disponíveis:
MOTION_EXPORT_DIR=/tmp/task-options-motion-web node scripts/qa/verify-task-options-motion.mjs
# PLAYWRIGHT_MODULE e CHROMIUM_PATH permitem apontar para instalações existentes.
node --test scripts/tests/catalog-task-options-motion.test.cjs scripts/tests/task-setup-geometry.test.cjs
```

## Recomendação

**A — Papel contínuo foi escolhida.** A expansão deixa mais clara a relação entre cabeçalho e formulário e desloca os exemplos seguintes gradualmente. A amostragem confirmou a sincronização do contorno e da sombra, inclusive sob reversão. B fica como comparação opcional. A adoção permanece limitada ao catálogo; a integração no aplicativo e a validação em Android/iOS não fizeram parte desta decisão.
