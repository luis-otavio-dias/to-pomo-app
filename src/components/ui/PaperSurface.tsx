import { useId, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import { SketchCardTokens, type SketchCardVariant } from '@/constants/sketch-card';
import { createSketchPath } from './sketch-card-geometry';

export type PaperSurfaceProps = {
  width: number;
  height: number;
  profile?: SketchCardVariant;
  fill?: string;
  headerTint?: { color: string; height: number };
  /** Measured endpoints, in paper coordinates; clipped before the outer outline. */
  headerDivider?: { startY: number; endY: number };
};

/** Decorative only. The owner measures content and reserves the external bleed. */
export function PaperSurface({ width, height, profile = 'default', fill = SketchCardTokens.paper, headerTint, headerDivider }: PaperSurfaceProps) {
  const clipId = useId().replace(/:/g, '');
  const path = useMemo(() => createSketchPath(width, height, profile), [width, height, profile]);
  const svgWidth = width + SketchCardTokens.shadowSpace.right;
  const svgHeight = height + SketchCardTokens.shadowSpace.bottom;
  const original = !headerTint && !headerDivider && fill === SketchCardTokens.paper && profile === 'default' && width === 350 && height === 321;
  const originalProfile = profile === 'default';
  const setupProfile = profile === 'setup-expanded' || profile === 'setup-collapsed';
  const referenceProfile = originalProfile || profile === 'task-item' || setupProfile;
  const paperClip = `${clipId}Paper`;
  return path ? (
    <View
      style={styles.artwork}
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {original ? (
        <>
          <Image source={require('@/assets/sketch-card/shadow.svg')} style={styles.originalShadow} />
          <Image source={require('@/assets/sketch-card/paper.svg')} style={styles.originalPaper} />
        </>
      ) : (
        <Svg width={svgWidth} height={svgHeight}
          style={referenceProfile ? styles.profileOffset : undefined}
          viewBox={`${referenceProfile ? '-1 -1' : '0 0'} ${svgWidth} ${svgHeight}`}>
          {(profile === 'task-item' || headerDivider) && (
            <Defs><ClipPath id={paperClip}><Path d={path} /></ClipPath></Defs>
          )}
          <Path
            d={path}
            fill={SketchCardTokens.shadow}
            stroke={originalProfile || setupProfile ? '#000000' : undefined}
            strokeWidth={originalProfile || setupProfile ? SketchCardTokens.strokeWidth : undefined}
            transform={`translate(${SketchCardTokens.shadowOffset.x} ${SketchCardTokens.shadowOffset.y})`}
          />
          <G clipPath={headerDivider ? `url(#${paperClip})` : undefined}>
            <Path
              d={path}
              fill={fill}
              stroke={headerDivider ? undefined : SketchCardTokens.ink}
              strokeWidth={SketchCardTokens.strokeWidth * (profile === 'task-item' ? 2 : 1)}
              clipPath={profile === 'task-item' ? `url(#${paperClip})` : undefined}
              strokeLinejoin="round"
            />
            {headerTint ? (
              <>
                <Defs><ClipPath id={clipId}><Rect x={0} y={0} width={width} height={headerTint.height} /></ClipPath></Defs>
                <Path d={path} fill={headerTint.color} stroke={headerDivider ? undefined : SketchCardTokens.ink}
                  strokeWidth={SketchCardTokens.strokeWidth} strokeLinejoin="round" clipPath={`url(#${clipId})`} />
              </>
            ) : null}
            {headerDivider ? <Path d={`M 0 ${headerDivider.startY} L ${width} ${headerDivider.endY}`}
              fill="none" stroke={SketchCardTokens.ink} strokeWidth={SketchCardTokens.strokeWidth} /> : null}
          </G>
          {headerDivider ? <Path d={path} fill="none" stroke={SketchCardTokens.ink}
            strokeWidth={SketchCardTokens.strokeWidth * (profile === 'task-item' ? 2 : 1)}
            clipPath={profile === 'task-item' ? `url(#${paperClip})` : undefined} strokeLinejoin="round" /> : null}
        </Svg>
      )}
    </View>
  ) : null;
}

const styles = StyleSheet.create({
  originalPaper: { position: 'absolute', left: -1, top: -1, width: 352, height: 323 },
  originalShadow: { position: 'absolute', left: 2, top: 3, width: 352, height: 323 },
  profileOffset: { left: -1, top: -1 },
  artwork: { position: 'absolute', top: 0, left: 0 },
});
