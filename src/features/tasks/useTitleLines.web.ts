import { useLayoutEffect, useState, type RefObject } from 'react';
import { Text } from 'react-native';
import type { TitleLine } from './useTitleLines';

// RN Web does not emit onTextLayout. DOM Ranges measure the actual wrapped glyphs,
// after local fonts load, rather than approximating line lengths from characters.
export function useTitleLines(ref: RefObject<Text | null>, text: string, width: number) {
  const [lines, setLines] = useState<TitleLine[]>([]);
  useLayoutEffect(() => {
    const node = ref.current as unknown as HTMLElement | null;
    if (!node) return;
    let active = true;
    const measure = () => {
      if (!active) return;
      const origin = node.getBoundingClientRect();
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      const result: TitleLine[] = [];
      let child: Node | null;
      while ((child = walker.nextNode())) {
        for (let i = 0; i < (child.textContent?.length ?? 0); i++) {
          if (/\s/.test(child.textContent![i])) continue;
          const range = document.createRange();
          range.setStart(child, i); range.setEnd(child, i + 1);
          const rect = range.getBoundingClientRect();
          if (!rect.width) continue;
          const x = rect.left - origin.left, y = rect.top - origin.top;
          const line = result.find((item) => Math.abs(item.y - y) < 2);
          if (line) line.width = rect.right - origin.left - line.x;
          else result.push({ x, y, width: rect.width, height: rect.height });
        }
      }
      setLines((old) => JSON.stringify(old) === JSON.stringify(result) ? old : result);
    };
    measure();
    void document.fonts.ready.then(measure);
    const observer = new ResizeObserver(measure); observer.observe(node);
    return () => { active = false; observer.disconnect(); };
  }, [ref, text, width]);
  return { lines, onTextLayout: undefined };
}
