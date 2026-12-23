# Demonstração do SketchCard

Abra `/sketch-card-demo` durante o desenvolvimento. A aba **Explorar** mostra um link para a rota em builds de desenvolvimento. O primeiro exemplo é a composição de referência do `default`: o card de sessão de foco de 350 × 321 (`SketchFocusCard`). Os outros dois antecipam as famílias `compact` (campo curto) e `expanded` (painel de opções).

Capturas da versão web em 390 unidades de largura:

- [Default em 350 × 321](screenshots/sketch-card-default.png)
- [Estado recolhido](screenshots/sketch-card-collapsed.png)
- [Estado expandido](screenshots/sketch-card-expanded.png)

A tela usa estado local para iniciar e pausar o foco, alternar o alerta, editar o nome, expandir opções, alterar prazo e prioridade, adicionar e remover subtarefas e escrever anotações. A última área cresce quando as anotações recebem mais linhas.

Para testar apenas a geometria do `default`, abra `/sketch-card-probe`. A tela coloca três instâncias de 350 unidades de largura lado a lado: o papel de referência em 350 × 321, um título de duas linhas e um conteúdo mais alto com subtarefas. É a comparação usada para validar cantos, borda de 2 px e sombra de 3 × 4 antes de criar as variantes.

Verificação web: larguras de 320, 390 e 430 unidades; fonte simulada a 130% em 320; expansão e recolhimento; rolagem até a sombra do último card; edição, checkbox, inclusão de subtarefa e anotações de seis linhas. A comparação visual usou a referência `design-demo/new-task/bullet-journal.html`: papel pontilhado, escrita manual, contorno preto e sombra deslocada permanecem coerentes nos três formatos. Android e iOS continuam pendentes de validação em dispositivo ou simulador.

## Variação com cabeçalho bege

A demonstração inclui o card expandido do Figma `51:247` com cabeçalho bege (`#F4EFE6`) e plano de sessões. Em `SketchFocusCard`, use `headerTone="beige"` e `sessionPlan` para ativar essa composição. A faixa reutiliza o path do papel e acompanha a altura do título, inclusive quando ele quebra em mais linhas. O papel parte de 350 × 520 px e cresce com o conteúdo; o contorno permanece em 2 px e a sombra em 3 × 4 px. `planSummary` e `planNote` permitem personalizar o resumo e a nota dos intervalos.
