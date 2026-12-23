import { useState, type RefObject } from 'react';
import { Text, type TextLayoutEvent } from 'react-native';
export type TitleLine = { x: number; y: number; width: number; height: number };
export function useTitleLines(_ref: RefObject<Text | null>, _text: string, _width: number) {
  const [lines, setLines] = useState<TitleLine[]>([]);
  return { lines, onTextLayout: (event: TextLayoutEvent) => setLines(event.nativeEvent.lines.map(({ x, y, width, height }) => ({ x, y, width, height }))) };
}
