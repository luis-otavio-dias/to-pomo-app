import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { SketchCardTokens, type SketchCardVariant } from '@/constants/sketch-card';

import { PaperSurface, type PaperSurfaceProps } from './PaperSurface';

export type SketchCardProps = {
  children: ReactNode;
  variant?: SketchCardVariant;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
  fill?: string;
  /** Tint the same paper outline, clipped to this height. */
  headerTint?: { color: string; height: number };
  headerDivider?: PaperSurfaceProps['headerDivider'];
};

/** A content-sized paper card; the SVG is visual only and never handles touches. */
export function SketchCard({ children, variant = 'default', style, contentStyle, testID, fill = SketchCardTokens.paper, headerTint, headerDivider }: SketchCardProps) {
  const [paperSize, setPaperSize] = useState({ width: 0, height: 0 });

  return (
    <View style={style} testID={testID}>
      <View style={styles.container}>
        <PaperSurface
          width={paperSize.width}
          height={paperSize.height}
          profile={variant}
          fill={fill}
          headerTint={headerTint}
          headerDivider={headerDivider}
        />
        <View
          style={[styles.paper, contentStyle]}
          onLayout={({ nativeEvent: { layout } }) => {
            const { width, height } = layout;
            setPaperSize((previous) =>
              previous.width === width && previous.height === height ? previous : { width, height },
            );
          }}
        >
          {children}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    paddingRight: SketchCardTokens.shadowSpace.right,
    paddingBottom: SketchCardTokens.shadowSpace.bottom,
  },
  paper: {
    padding: SketchCardTokens.contentPadding,
  },
});
