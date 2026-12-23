import { TaskItem } from '@/features/tasks/TaskItem';

/** Catálogo: mantém a identificação da demo; a implementação vive em `features/tasks/TaskItem`. */
export function CatalogTaskItem(props: Parameters<typeof TaskItem>[0]) {
  return <TaskItem {...props} />;
}
