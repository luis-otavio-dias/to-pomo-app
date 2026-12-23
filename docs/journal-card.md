# JournalCard

`src/components/ui/JournalCard.tsx` define a superfície compartilhada dos cards da tela Nova Tarefa, usando contornos vetoriais elípticos e sombra sólida, conforme o protótipo bullet journal. A altura acompanha o conteúdo e a largura acompanha o contêiner.

```tsx
import { JournalCard } from '@/components/ui/JournalCard';

<JournalCard>
  <TaskNameInput />
</JournalCard>

<JournalCard contentStyle={{ gap: 12 }}>
  <FocusDurationSelector />
</JournalCard>

<JournalCard flush>
  <OptionsHeader />
  <OptionsBody />
</JournalCard>
```

- `flush`: remove o padding padrão de 13 pontos, permitindo cabeçalhos de ponta a ponta.
- `contentStyle`: personaliza o layout interno (por exemplo, `gap` ou `minHeight`).
- `style`: personaliza o contêiner externo (por exemplo, margem ou largura).
- As demais propriedades de `View`, incluindo `testID` e acessibilidade, são encaminhadas ao contêiner externo.

O recorte do conteúdo fica separado da sombra. O componente não controla campos nem estado de expansão. O `JournalSurface` mede o contêiner e desenha curvas elípticas com `react-native-svg`, mantendo a espessura do traço e reservando espaço para a sombra. A mesma superfície é usada nos botões de duração.
