# SketchCard

`SketchCard` desenha papel, contorno e sombra atrás de conteúdo React Native. A altura acompanha os filhos.

O default implementa o [frame 2:93 do Figma](https://www.figma.com/design/qinnQ7368IU0D82YWdvBaG/SketchCard-%E2%80%94-Default?node-id=2-93): papel de **350 × 321** unidades de layout, Caveat Bold (título 26/32, timer 64/68 e ação 24/30), Patrick Hand (legendas 13/18), amarelo `#FFF59D`, papel `#FFFDF9` e tinta `#222020`.

```tsx
import { SketchFocusCard } from '@/features/focus/SketchFocusCard';

<SketchFocusCard
  title="Revisar o projeto"
  timer="30:00"
  currentSession={1}
  totalSessions={4}
  onToggleTimer={toggleTimer}
  onReset={resetTimer}
  onToggleAlert={toggleAlert}
/>
```

![Default implementado](screenshots/sketch-card-default.png)

O componente recebe o estado do timer e callbacks; o consumidor controla a sessão. `showProgress={false}` oculta o rodapé. O título não é truncado. Conteúdo adicional entra antes da última divisória. O tamanho de referência usa uma caixa externa de 358 × 330, reservando espaço para o traço e a sombra. Em outras larguras, o conteúdo flui; em telas estreitas o espaçamento das ações diminui antes de permitir quebra.

## Regra de expansão do default

A origem é o Bézier exportado do Figma em `assets/sketch-card/paper.svg`. O SVG exportado mede 352 × 323 porque inclui o traço em torno do papel de 350 × 321; seu posicionamento é -1/-1 em relação ao conteúdo. O default não usa o antigo recuo de 4 unidades nem um raio circular de 12.

- **Tamanho original:** renderiza os arquivos locais de papel e sombra, nas dimensões originais.
- **Outros tamanhos:** `focus-card-geometry.ts` subdivide exatamente cada uma das quatro curvas cúbicas, pelo algoritmo de De Casteljau, em 15%, 70% e 15%.
- **Cantos fixos:** os segmentos inicial e final de cada curva apenas se deslocam com seu canto. Seus pontos de controle e tangentes locais permanecem iguais.
- **Centro flexível:** o segmento central recebe os deslocamentos de suas duas extremidades; as tangentes de união são preservadas. Não são acrescentadas ondas e o SVG inteiro não é escalado.
- **Borda:** 2 unidades de layout, independente do tamanho. Viewport e viewBox usam a mesma escala.
- **Sombra:** preta, sem blur, com o mesmo caminho e traço, transladada em +3/+4.

Marcador, estado visual, divisórias, ícones e progresso inicial usam os SVGs locais exportados. As divisórias repetem/recortam o asset, sem escalar os traços. O progresso muda conforme as props; os ícones de pausa e alerta desativado representam estados que não aparecem no frame.

`compact` e `expanded` mantêm a geometria anterior e as composições de demonstração. Este trabalho implementa apenas o default solicitado; não os considera variantes aprovadas pelo Figma.

## Validação

`/sketch-card-probe` compara o default em 350 × 321, título de duas linhas em 350 × 353 e conteúdo extra em 350 × 509. As capturas foram feitas no Chromium; renderização nativa em Android/iOS continua pendente.

![Original, duas linhas e conteúdo alto](screenshots/sketch-card-resize-probe.png)

`node --test scripts/tests/focus-card-geometry.test.cjs` verifica equivalência com o Bézier original, preservação dos cantos e tangentes durante crescimento e redução de largura, e dimensões inválidas. Lint e typecheck também fazem parte da verificação.

## Criação de tarefa

O componente `SketchCard / Nova tarefa` usa a mesma base de papel para um formulário de criação: nome, lista, bloco de foco, opções completas e ação principal. Veja [a página do componente](sketch-card-nova-tarefa.md), com o board e as medidas no Figma.

## Variantes do default

`SketchCard / Default` agora é um Component Set com a propriedade `State`:

| State | Tamanho | Conteúdo |
|---|---:|---|
| `Default` | 350 × 321 | composição de referência |
| `Collapsed` | 350 × 208 | cabeçalho, timer, ação `Iniciar` e progresso |
| `Expanded` | 350 × 520 | default + plano de sessões com quatro blocos |

O Component Set é o nó `51:299`; as variantes são `2:52` (Default), `51:190` (Collapsed) e `51:247` (Expanded). Título, tempo, resumo e visibilidade do progresso continuam expostos como propriedades do componente.

![Variantes Default, Collapsed e Expanded](screenshots/sketch-card-default-variants.png)
