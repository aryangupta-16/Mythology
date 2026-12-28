import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { animation } from '@/constants/theme';

/**
 * Central motion/ambience helpers. Everything respects the user's
 * "reduce motion" accessibility setting, and every animated value is driven on
 * the native driver so the JS thread stays free. Haptics are a separate,
 * non-visual channel so they are not gated on reduced motion.
 */

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduced(value);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      setReduced(value);
    });
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

export interface AmbientAnimations {
  /** True while the ambient loop is running (false when reduced-motion). */
  active: boolean;
  /** A 0..1 loop value for slow rotation; animates 0deg -> 360deg. */
  rotate: Animated.Value | null;
  /** A 0..1 loop value for a gentle breathing pulse. */
  pulse: Animated.Value | null;
}

/** Slow, continuous ambience for the mythic art: a full turn over ~40s and a
 * soft opacity breath. Returns nulls when the user prefers reduced motion. */
export function useAmbientLoop(): AmbientAnimations {
  const reduced = useReducedMotion();
  const rotate = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) return;
    const rot = Animated.loop(
      Animated.timing(rotate, { toValue: 1, duration: 40000, useNativeDriver: true })
    );
    const breather = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 3400, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 3400, useNativeDriver: true }),
      ])
    );
    rot.start();
    breather.start();
    return () => {
      rot.stop();
      breather.stop();
    };
  }, [reduced, rotate, pulse]);

  return useMemo(() => {
    if (reduced) return { active: false, rotate: null, pulse: null };
    return { active: true, rotate, pulse };
  }, [reduced, rotate, pulse]);
}

/** Staggered entrance value for a list item at ``index`` (fade in + rise). */
export function useStaggeredEntrance(index: number): Animated.Value {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const delay = index * animation.stagger;
    const timer = setTimeout(() => {
      Animated.spring(value, {
        toValue: 1,
        delay: 0,
        friction: 8,
        tension: 70,
        useNativeDriver: true,
      }).start();
    }, delay);
    return () => clearTimeout(timer);
  }, [value, index]);
  return value;
}

/** Map a 0..1 entrance value to a translateY for the rise effect. */
export function riseTransform(value: Animated.Value) {
  return {
    opacity: value,
    transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
  };
}

/** Translate + fade a hero layer as the scroll offset grows (parallax). */
export function useParallaxRange(
  translateY: Animated.Value,
  from: number,
  to: number,
  input: [number, number]
) {
  const output = useMemo(() => {
    const move = translateY.interpolate({ inputRange: input, outputRange: [from, to] });
    const fade = translateY.interpolate({ inputRange: input, outputRange: [1, 0.55] });
    return { move, fade };
  }, [translateY, from, to, input]);
  return output;
}

/** Fire a selection haptic on native (web uses the Vibration API via expo; a
 * no-op if unsupported). Errors are swallowed — haptics are best-effort. */
export function pressFeedback() {
  if (Platform.OS === 'web') return;
  Haptics.selectionAsync().catch(() => {});
}

/** Slightly stronger pulse for page hops / meaningful actions. */
export function hopFeedback() {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}