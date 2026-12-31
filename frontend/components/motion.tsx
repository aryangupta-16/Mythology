import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeInDown, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

// Everything here stands still for people who have asked their phone to reduce motion.

/** Content that settles into place when a screen opens. `order` staggers neighbours. */
export function Rise({ children, order = 0, style }: { children: ReactNode; order?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeInDown.duration(420).delay(order * 70)} style={style}>
      {children}
    </Animated.View>
  );
}

/** A small living flame. */
export function Flame({ size = 28 }: { size?: number }) {
  const still = useReducedMotion();
  const sway = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    sway.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 520, easing: Easing.inOut(Easing.quad) }),
        withTiming(-0.7, { duration: 430, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.35, { duration: 380, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 470, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
    );
    return () => cancelAnimation(sway);
  }, [still, sway]);
  const moving = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sway.value * 3.5}deg` }, { scaleY: 1 + sway.value * 0.06 }, { scaleX: 1 - sway.value * 0.04 }],
  }));
  return (
    <Animated.View style={[{ width: size, height: size * 1.4, transformOrigin: 'bottom' }, moving]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size * 1.4} viewBox="0 0 40 56">
        <Defs>
          <RadialGradient id="flame" cx="50%" cy="78%" r="75%">
            <Stop offset="0" stopColor="#FFF6CF" />
            <Stop offset="0.35" stopColor="#FFD166" />
            <Stop offset="0.75" stopColor="#FF9A3D" />
            <Stop offset="1" stopColor="#F2603C" />
          </RadialGradient>
        </Defs>
        <Path d="M20 1C23 13 36 22 36 37a16 17 0 0 1-32 0C4 26 16 17 20 1z" fill="url(#flame)" />
      </Svg>
    </Animated.View>
  );
}

const PETALS = [
  { x: 0.08, size: 15, wait: 0, time: 6200, color: '#FF9A3D' },
  { x: 0.22, size: 11, wait: 1300, time: 7000, color: '#FFC24B' },
  { x: 0.36, size: 14, wait: 500, time: 6600, color: '#F06A8A' },
  { x: 0.5, size: 12, wait: 2100, time: 7400, color: '#FF9A3D' },
  { x: 0.63, size: 16, wait: 900, time: 6400, color: '#FFB46B' },
  { x: 0.76, size: 11, wait: 1800, time: 6900, color: '#F06A8A' },
  { x: 0.9, size: 14, wait: 300, time: 7200, color: '#FFC24B' },
] as const;

function Petal({ x, size, wait, time, color, height }: (typeof PETALS)[number] & { height: number }) {
  const fall = useSharedValue(0);
  useEffect(() => {
    fall.value = withDelay(wait, withTiming(1, { duration: time, easing: Easing.linear }));
    return () => cancelAnimation(fall);
  }, [fall, time, wait]);
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(fall.value, [0, 0.08, 0.8, 1], [0, 0.95, 0.9, 0]),
    transform: [
      { translateY: fall.value * (height + 40) - 20 },
      { translateX: Math.sin(fall.value * 9 + x * 6) * 18 },
      { rotate: `${fall.value * 420 + x * 200}deg` },
    ],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: `${x * 100}%` }, style]}>
      <Svg width={size} height={size * 0.7} viewBox="0 0 20 14">
        <Ellipse cx="10" cy="7" rx="10" ry="6" fill={color} />
      </Svg>
    </Animated.View>
  );
}

/** Marigold and rose petals that fall once, for a festival or a finished day. */
export function Petals({ height }: { height: number }) {
  if (useReducedMotion()) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {PETALS.map((petal) => (
        <Petal key={petal.x} {...petal} height={height} />
      ))}
    </View>
  );
}

/** A ring of light that spreads each time `beat` changes. */
export function Ripple({ beat, size }: { beat: number; size: number }) {
  const spread = useSharedValue(1);
  useEffect(() => {
    if (!beat) return;
    spread.value = 0;
    spread.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.quad) });
  }, [beat, spread]);
  const style = useAnimatedStyle(() => ({ opacity: (1 - spread.value) * 0.5, transform: [{ scale: 1 + spread.value * 0.28 }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: '#FFB46B' }, style]} />;
}
