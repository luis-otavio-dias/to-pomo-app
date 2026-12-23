# Microinterações do catálogo — 2026-11-04

Implementadas apenas nos exemplos de `/sketch-card-demo`, sem alterar Home, criação de tarefas, persistência ou lógica de sessões do aplicativo. Cada régua, formulário e item tem estado local independente. O experimento A de Mais opções continua sendo o tratamento escolhido; B permanece opcional.

## Comportamento

- **Régua:** conteúdo do nó Figma `143:1636`: título, escala, tempo destacado, presets e divisor. Limites 5–120 minutos, passo 5, distância 28 dp entre marcas e indicador central fixo. O gesto horizontal só é aceito depois de 8 dp e se predominar sobre o vertical. O arraste responde diretamente; ao soltar, encaixa na marca mais próxima em 120 ms. Setas do teclado e ações nativas de acessibilidade incrementam/decrementam; o valor é anunciado em minutos.
- **Sessões estimadas:** componentes circulares existentes, com face e ícone descendo 1 dp e retorno de 90 ms; silhueta fixa. O número muda imediatamente, sem fade, com largura reservada de 40 dp. Atualizadores funcionais preservam todos os toques aceitos. O mínimo existente é 1; o componente não definia máximo, e nenhum foi introduzido. Menos fica desabilitado no mínimo.
- **TaskItem:** check preto desenhado e risco sequencial em 180 ms, com reversão do progresso atual. Cada linha cresce da esquerda para a direita; reabrir recolhe primeiro a última linha. A largura vem de `onTextLayout` no nativo e de medição de caracteres por DOM Range no adaptador web, após carregar as fontes. O estado acessível muda ao aceitar o toque. O foco permanece independente da conclusão. Concluída mostra **1/3 sessões**, sem alterar o histórico. Checkbox e início do título ficam ancorados; a altura acompanha o conteúdo. A geometria deriva do adaptador aprovado de TaskItem, mantendo cantos, máscara de borda interna de 2 dp e o mesmo caminho para a silhueta +3/+4 em cada quadro.
- **Movimento reduzido:** arraste continua direto; encaixe, risco, check e altura aplicam o estado final. O retorno dos botões é imediato. A preferência do sistema é acompanhada durante a sessão.

## Referência da régua e diferença registrada

Inspeção do Figma: [nó 143:1636](https://www.figma.com/design/qinnQ7368IU0D82YWdvBaG?node-id=143-1636), incluindo a instância `Tempo / snap` e suas reações. A descrição do componente usa zonas de On Drag: esquerda recua, direita avança, sem detectar a direção real do gesto. As posições confirmam escala movendo-se para a esquerda ao avançar, com indicador parado no centro. O protótipo executável ficou inacessível, portanto não foi possível confirmar sua sensação ao arrastar/soltar.

Aplicado o fallback autorizado: arraste contínuo para a direita aumenta o valor (escala se desloca para a esquerda); para a esquerda diminui. Soltar encaixa na marca válida mais próxima em 120 ms. A descrição do Figma cita Smart Animate EaseOut de 200 ms para a navegação entre variantes; esse tempo não foi tratado como uma reprodução observada do gesto. A composição da tela de criação não foi trazida ao catálogo.

## Validação executada

**Plataforma:** Expo Web exportado estaticamente, Chromium headless em Linux, fontes locais carregadas, viewport de 320 e 390 unidades CSS/dp de referência, escala 1. Sem execução em Android/iOS ou leitor de tela nativo; essas plataformas continuam pendentes.

- Arrastes repetidos em ambos os sentidos até 5 e 120, leitura acessível e teclas de incremento/decremento. A posição final da escala foi comparada com a marca correspondente ao valor anunciado.
- Gesto vertical real por CDP iniciado sobre a régua: o catálogo rolou 140 dp em 320 e 145 dp em 390.
- Medição do pressionado: face e ícone +1 dp, silhueta sem movimento; amostra durante o retorno e posição final restaurada. Referências da máscara SVG também conferidas.
- Doze toques rápidos em Mais, dez pares Menos/Mais e toques além do mínimo; sem perda de atualizações ou valores abaixo de 1. Anotação e quantidade preservadas após recolher/reabrir A.
- Checkboxes de uma e duas linhas: crescimento parcial visível, primeira linha antes da segunda, reversão com toques rápidos, metadado real e foco independente. Os extremos finais do risco foram comparados aos caracteres medidos, com diferença inferior a 0,2 unidade de layout. Inícios de título e checkbox ficam estáveis durante a mudança de estado.
- Foram amostrados 21–22 quadros por conclusão: caminho do papel igual ao da silhueta e altura do SVG igual à do card acrescida da reserva de sombra, em todos os quadros amostrados.
- Movimento reduzido verificado nas duas larguras: risco final imediato, retorno ao pendente e resposta direta da régua. Nenhum erro de execução registrado no navegador.
- `npm run lint`, `tsc --noEmit` e exportação Expo Web passaram.

## Evidências e reprodução

- [Gravação real das três interações, 390 × 1000, 30 fps, 9,4 s](screenshots/catalog-microinteractions/tres-microinteracoes.mp4).
- [Resultado em 390](screenshots/catalog-microinteractions/resultado-390.png).
- [Régua em 320](screenshots/catalog-microinteractions/regua-320.png), [contador em 320](screenshots/catalog-microinteractions/sessoes-320.png), [duas linhas concluídas em 320](screenshots/catalog-microinteractions/paper-surface-two-lines-completed-320.png).
- [Medições por quadro e resultados](screenshots/catalog-microinteractions/validation.json).

O script `scripts/qa/verify-catalog-microinteractions.mjs` usa Playwright e ffmpeg locais, sem nova dependência do app. Configure `PLAYWRIGHT_MODULE` para o módulo instalado e `CATALOG_URL` para a exportação servida em `/sketch-card-demo/`; `CHROMIUM_PATH` é opcional. Na exportação estática servida por Python, copie `sketch-card-demo.html` para `sketch-card-demo/index.html` para resolver essa URL. O vídeo usa frames e timestamps reais do Chromium, sem reconstruir a animação.

Os PNGs/MP4 e JSON de medição ficam na pasta de screenshots local, ignorada pelo Git. O script permite reproduzi-los.
