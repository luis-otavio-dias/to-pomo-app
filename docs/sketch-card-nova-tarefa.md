# SketchCard / Nova tarefa

Componente de criação de tarefa no Figma, com a mesma estrutura de conteúdo da referência `design-demo/new-task/bullet-journal.html`.

- **Arquivo:** [SketchCard — Default](https://www.figma.com/design/qinnQ7368IU0D82YWdvBaG/SketchCard-%E2%80%94-Default)
- **Board:** `Board / SketchCard nova tarefa` — nó `25:204`
- **Componente:** `SketchCard / Nova tarefa` — nó `25:154`
- **Instância de referência:** `Nova tarefa / referência` — nó `25:210`
- **Dimensões:** 350 × 1300 px de papel; silhueta preta em X +3 / Y +4; contorno de 2 px.
- **Página:** `SketchCard / Default`, abaixo do board de referência do default.

![Board do componente de criação de tarefa](screenshots/sketch-card-nova-tarefa.png)

## Estrutura

- cabeçalho com botão fechar, título `Nova Tarefa`, sublinhado e etiqueta `Ficha #01`;
- `Nome da Tarefa` com dica “página de planejamento” e campo pautado preenchido com `To Do #3: Revisar Design System`;
- `Selecionar Lista:` com `#List #1` selecionada, `#Trabalho`, `#Estudos` e `+ Nova lista`;
- `Duração do Bloco de Foco` com régua, destaque `25:00`, opções de 25/30/45 minutos e nota sobre os intervalos;
- `Mais opções` aberta, com etiqueta `Avançado` e `Configurar`:
  - sessões estimadas com stepper `− 4 +`;
  - prazo `Sem prazo` e botão `Definir prazo`;
  - prioridade `Baixa`, `Média` e `★ Alta` selecionada;
  - duas subtarefas com checkbox e remoção, além de `Nova subtarefa...` e `+ Adicionar`;
  - `Anotações Livres` com caixa pautada;
  - `Alerta ao terminar` com interruptor ligado;
- ação `Adicionar tarefa ✓` e indicador `Rascunho salvo`.

![Componente completo](screenshots/sketch-card-nova-tarefa-component.png)

## Componentes internos

A tela é composta por camadas que podem virar componentes independentes. A primeira já extraída é a seção de opções avançadas.

### `SketchCard / Opções avançadas`

Cartão interno em 306 px de largura (350 − 2 × 22 de margem), com o path compacto do `SketchCard`: canto fixo de 9 px, ondulação de 1 px, contorno de 2 px e sombra de 3 × 4.

| State | Nó | Tamanho | Conteúdo |
|---|---|---:|---|
| `Expanded` | `83:1290` | 306 × 588 | cabeçalho + sessões, prazo, prioridade, subtarefas, anotações e alerta |
| `Collapsed` | `83:1295` | 306 × 62 | somente o cabeçalho `Mais opções`, com chevron apontando para baixo |

- **Component Set:** `SketchCard / Opções avançadas` — nó `83:1308`
- **Uso na tela:** `Section 04 / Opções avançadas` — instância `83:1309`, em `x = 22`, `y = 600` dentro de `SketchCard / Nova tarefa`

O cabeçalho tintado é o nó `03 / Aba do cabeçalho — recorte do papel`: o próprio path do papel recortado nos primeiros 50 px, com o mesmo traço de 2 px. Assim a faixa acompanha a borda desenhada em vez de ser um retângulo solto — era isso que quebrava o topo do cartão quando ele usava um frame com cantos arredondados. No `Collapsed`, o papel inteiro já é essa faixa e o divisor do cabeçalho fica oculto; `Configurar` desaparece e o chevron é um vetor próprio (`Chevron aberto`), para não herdar a rotação do texto.

![Variantes do cartão de opções avançadas](screenshots/sketch-card-opcoes-avancadas.png)

No app, `src/features/tasks/AdvancedOptionsCard.tsx` aplica essa composição à tela de nova tarefa. O `SketchCard` reutiliza o path compacto para o papel e para a faixa tintada, recortada em 50 px. O estado fechado tem 62 px; o aberto parte de 588 px e cresce com o conteúdo. O chevron fica a 6 px da direita (x = 286 em papel de 306 px), sem rotacionar o texto. A sombra participa do fluxo para preservar o espaço até a próxima ação.

Próximos recortes naturais da mesma tela: `Header / Nova tarefa`, `Field / Nome da tarefa`, `Selector / Lista`, `Section / Bloco de foco` e `Footer / Ação principal`.

## Estrutura no arquivo

O componente mantém a separação do default: `01` silhueta preta, `02` papel com contorno e `03` conteúdo. O path do papel usa o mesmo perfil Bézier do default: cantos, borda de 2 px e sombra de 3 × 4 permanecem fixos; o trecho central de cada borda se alonga.

O board inclui a instância 1:1, o contrato visual, a estrutura e as regras de adaptação. O comportamento funcional correspondente no app está em `src/features/tasks/NewTaskScreen.tsx`.
