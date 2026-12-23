import { useState } from 'react';

import { AdvancedOptionsCard } from '@/features/tasks/AdvancedOptionsCard';
import { TaskOptionsFields, type TaskOptionsValue } from '@/features/tasks/TaskOptionsFields';

export function CatalogTaskOptions({ initialExpanded, testID }: { initialExpanded: boolean; testID: string }) {
  const [expanded, setExpanded] = useState(initialExpanded);
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [value, setValue] = useState<TaskOptionsValue>({
    sessions: 4, dueDate: '', priority: 'Alta', notes: '', alertEnabled: true,
    subtasks: [
      { id: 'palette', title: 'Definir paleta e grid pontilhado', done: false },
      { id: 'icons', title: 'Exportar ícones em nanquim', done: false },
    ],
  });
  return (
    <AdvancedOptionsCard expanded={expanded} onToggle={() => setExpanded((open) => !open)} testID={testID}>
      <TaskOptionsFields testID={`${testID}-body`} value={value} onChange={setValue}
        subtaskDraft={subtaskDraft} onChangeSubtaskDraft={setSubtaskDraft} />
    </AdvancedOptionsCard>
  );
}
