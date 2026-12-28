import { Animated, StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, G, Line } from 'react-native-svg';
import { typeColor } from '@/constants/theme';

const RAY_COUNT = 16;
const PETAL_COUNT = 8;
const CENTER = 160;

export interface ArtAmbient {
  /** 0..1 looping value mapped to a slow full rotation. */
  rotate: Animated.Value | null;
  /** 0..1 looping value mapped to a gentle opacity breath. */
  pulse: Animated.Value | null;
}

/**
 * MythicArt — a hand-authored SVG sun-mandala ornament used as the "art" in
 * hero/detail backdrops. A set of concentric gold hairlines (hoop, dashed
 * ring, inner ring), a crown of radiating rays, and small petal dots — all
 * rendered from the node type's gem colour, so no asset pipeline is needed
 * and every category reads consistently on the dark aurora gradients.
 *
 * The emblem is anchored to the corner and allowed to run off-canvas: the
 * backdrop clips it, giving a cropped, editorial feel instead of a floating
 * sticker. Pass ``animate`` (from ``useAmbientLoop``) for a slow rotation and
 * breathing pulse; it is skipped entirely under reduced-motion.
 */
export default function MythicArt({
  type = 'deity',
  size,
  style,
  animate,
}: {
  type?: string;
  size: number;
  style?: StyleProp<ViewStyle>;
  animate?: ArtAmbient | null;
}) {
  const tint = typeColor(type);

  if (animate?.rotate) {
    const rotate = animate.rotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
    const breathing = animate.pulse
      ? animate.pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] })
      : undefined;
    return (
      <Animated.View
        pointerEvents="none"
        style={[
          styles.wrap,
          style,
          { transform: [{ rotate }] },
          breathing !== undefined ? { opacity: breathing } : null,
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 320 320">
          <ArtSvg tint={tint} />
        </Svg>
      </Animated.View>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 320 320" style={[styles.wrap, style]} pointerEvents="none">
      <ArtSvg tint={tint} />
    </Svg>
  );
}

function ArtSvg({ tint }: { tint: string }) {
  return (
    <>
      {/* outermost hoop */}
      <Circle cx={CENTER} cy={CENTER} r="150" fill="none" stroke={tint} strokeWidth="1.5" strokeOpacity="0.22" />
      {/* dashed petal ring */}
      <Circle
        cx={CENTER}
        cy={CENTER}
        r="96"
        fill="none"
        stroke={tint}
        strokeWidth="1"
        strokeOpacity="0.32"
        strokeDasharray="3 6"
        strokeLinecap="round"
      />
      {/* inner ring */}
      <Circle cx={CENTER} cy={CENTER} r="52" fill="none" stroke={tint} strokeWidth="1" strokeOpacity="0.3" />

      {/* radiating rays (slightly rotated off-axis so no ray sits dead centre) */}
      <G transform={`rotate(22 ${CENTER} ${CENTER})`}>
        {Array.from({ length: RAY_COUNT }, (_, i) => {
          const angle = ((i * 360) / RAY_COUNT) * (Math.PI / 180);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          return (
            <Line
              key={i}
              x1={CENTER + cos * 60}
              y1={CENTER + sin * 60}
              x2={CENTER + cos * 118}
              y2={CENTER + sin * 118}
              stroke={tint}
              strokeWidth="1"
              strokeOpacity="0.28"
              strokeLinecap="round"
            />
          );
        })}
      </G>

      {/* petal dots riding the dashed ring */}
      {Array.from({ length: PETAL_COUNT }, (_, i) => {
        const angle = ((i * 360) / PETAL_COUNT + 22) * (Math.PI / 180);
        return (
          <Circle
            key={i}
            cx={CENTER + Math.cos(angle) * 96}
            cy={CENTER + Math.sin(angle) * 96}
            r="3.2"
            fill={tint}
            fillOpacity="0.5"
          />
        );
      })}

      {/* core */}
      <Circle cx={CENTER} cy={CENTER} r="4" fill={tint} fillOpacity="0.75" />
    </>
  );
}

const styles = {
  wrap: {
    position: 'absolute',
  },
} as const;