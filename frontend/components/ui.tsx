import { Image, type ImageContentPosition } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { createContext, memo, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedProps, useAnimatedRef, useAnimatedStyle, useReducedMotion, useScrollOffset, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { images, type ImageKey } from '@/lib/images';
import { useSaved, useText, type SavedKind } from '@/lib/store';
import { gradients, MAX_CONTENT, MAX_READING, radius, space, useLayout, useTheme } from '@/lib/theme';
import { Icon, type IconName } from './Icon';
import { Rise } from './motion';

/* ---------- Text ---------- */

const DEVANAGARI = /[\u0900-\u097f]/;
const variants = {
  display: { size: 34, line: 40, weight: 700 },
  title: { size: 27, line: 33, weight: 700 },
  heading: { size: 20, line: 26, weight: 600 },
  label: { size: 16, line: 22, weight: 600 },
  body: { size: 16, line: 25, weight: 400 },
  small: { size: 14, line: 20, weight: 400 },
  strong: { size: 14, line: 20, weight: 600 },
} as const;
const weightName = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' } as const;
const fontOf = (hindi: boolean, weight: keyof typeof weightName) =>
  `${hindi ? 'AnekDevanagari' : 'Outfit'}_${weight}${weightName[weight]}`;

export type TProps = TextProps & {
  v?: keyof typeof variants;
  color?: string;
  weight?: keyof typeof weightName;
  /** Overrides the variant's size and keeps its proportions. */
  size?: number;
  center?: boolean;
  style?: StyleProp<TextStyle>;
};

/** All text goes through here, because React Native does not fall back between fonts for Hindi. */
export function T({ v = 'body', color, weight, size, center, style, children, ...rest }: TProps) {
  const theme = useTheme();
  const base = variants[v];
  const flat = Array.isArray(children) ? children.join('') : String(children ?? '');
  const hindi = DEVANAGARI.test(flat);
  const fontSize = size ?? base.size;
  // iPhones cut off anything above the line box, and Hindi vowel marks reach high. Anek needs its full height.
  const lineHeight = Math.ceil(fontSize * (hindi ? 1.71 : base.line / base.size));
  return (
    <Text
      maxFontSizeMultiplier={1.5}
      {...rest}
      style={[
        { fontFamily: fontOf(hindi, weight ?? base.weight), fontSize, lineHeight, color: color ?? theme.ink },
        // Anek Devanagari sits high in its line box, which shows on buttons and tabs.
        hindi && (v === 'label' || v === 'strong') && { paddingTop: Math.round(fontSize * 0.16) },
        center && { textAlign: 'center' },
        style,
      ]}
    >
      {flat}
    </Text>
  );
}

/* ---------- Ground and screens ---------- */

/** The soft colour behind every screen. */
export const Ground = memo(function Ground() {
  const c = useTheme();
  const { width, height } = useLayout();
  const unit = Math.min(Math.max(width, 420), 900);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.ground }]}>
      <Svg width="100%" height="100%">
        <Defs>
          {c.blobs.map((b, i) => (
            <RadialGradient key={i} id={`g${i}`} gradientUnits="userSpaceOnUse" cx={b.x * width} cy={b.y * height} r={b.r * unit}>
              <Stop offset="0" stopColor={b.color} stopOpacity={b.opacity} />
              <Stop offset="1" stopColor={b.color} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>
        {c.blobs.map((_, i) => (
          <Rect key={i} width="100%" height="100%" fill={`url(#g${i})`} />
        ))}
      </Svg>
    </View>
  );
});

const fractionHandler = (report?: (f: number) => void) =>
  report &&
  (({ nativeEvent: e }: NativeSyntheticEvent<NativeScrollEvent>) =>
    report((e.contentOffset.y + e.layoutMeasurement.height) / Math.max(1, e.contentSize.height)));

type ScreenProps = {
  children: ReactNode;
  title?: string;
  /** Shows the back button bar. Tab screens leave this off. */
  back?: boolean;
  actions?: ReactNode;
  footer?: ReactNode;
  reading?: boolean;
};

/** A scrolling page with the shared ground, margins and maximum width. */
export function Screen({ children, title, back, actions, footer, reading }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { gutter } = useLayout();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" enabled={Platform.OS === 'android'}>
      <Ground />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + (back ? 72 : 20),
          paddingBottom: insets.bottom + (footer ? 120 : 48),
          paddingHorizontal: gutter,
          width: '100%',
          maxWidth: (reading ? MAX_READING : MAX_CONTENT) + gutter * 2,
          alignSelf: 'center',
          gap: space.xxl,
        }}
      >
        {title ? (
          <T v="title" accessibilityRole="header">
            {title}
          </T>
        ) : null}
        {children}
      </ScrollView>
      {back ? <TopBar actions={actions} /> : null}
      {footer ? (
        <View pointerEvents="box-none" style={[styles.footer, { paddingBottom: insets.bottom + 16, paddingHorizontal: gutter }]}>
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

export function useGoBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/'));
}

export function TopBar({ actions, onImage = false }: { actions?: ReactNode; onImage?: boolean }) {
  const insets = useSafeAreaInsets();
  const { gutter } = useLayout();
  const { t } = useText();
  const goBack = useGoBack();
  return (
    <OverImage.Provider value={onImage}>
      <View pointerEvents="box-none" style={[styles.topBar, { top: insets.top + 12, paddingHorizontal: gutter }]}>
        <RoundButton icon="back" label={t('Back', 'वापस')} onPress={goBack} />
        <View style={styles.row}>{actions}</View>
      </View>
    </OverImage.Provider>
  );
}

/** White clock and battery while a dark picture is behind them. */
export function LightStatusBar() {
  return useIsFocused() ? <StatusBar style="light" /> : null;
}

/** A picture-led page: tall image, title over it, then content. */
export function HeroScreen({
  image,
  title,
  note,
  above,
  buttons,
  actions,
  children,
  reading,
  tab,
  onScrollFraction,
  overlay,
}: {
  image: ImageKey;
  title: string;
  note?: string;
  above?: string;
  buttons?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  reading?: boolean;
  /** Used as a tab's first screen, so there is no back button. */
  tab?: boolean;
  onScrollFraction?: (f: number) => void;
  /** Drawn over the picture, such as falling petals. Receives its height. */
  overlay?: (height: number) => ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { gutter, height, wide, tablet, content } = useLayout();
  const max = (reading ? MAX_READING : MAX_CONTENT) + gutter * 2;
  const tall = tablet ? Math.min(460, height * 0.56) : Math.min(480, height * 0.58);
  const boxed = wide || content > max;
  const [onPicture, setOnPicture] = useState(true);
  const onFraction = fractionHandler(onScrollFraction);

  // The picture drifts closer when the page opens, moves slower than the page, and stretches when pulled.
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const offset = useScrollOffset(scroller);
  const still = useReducedMotion();
  const drift = useSharedValue(1);
  useEffect(() => {
    if (still) return;
    drift.value = withTiming(1.08, { duration: 14_000, easing: Easing.out(Easing.quad) });
    return () => cancelAnimation(drift);
  }, [drift, still]);
  const moving = useAnimatedStyle(() => {
    const y = still ? 0 : offset.value;
    return { transform: [{ translateY: y > 0 ? y * 0.35 : y / 2 }, { scale: drift.value * (y < 0 ? 1 - y / tall : 1) }] };
  });
  return (
    <View style={{ flex: 1 }}>
      <Ground />
      {!boxed && onPicture ? <LightStatusBar /> : null}
      <Animated.ScrollView
        ref={scroller}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 48 }}
        scrollEventThrottle={16}
        onScroll={(e) => {
          setOnPicture(e.nativeEvent.contentOffset.y < tall - insets.top);
          onFraction?.(e);
        }}
      >
        <View
          style={[
            { height: tall, justifyContent: 'flex-end', overflow: 'hidden', width: '100%', alignSelf: 'center' },
            boxed && { width: Math.min(content, max) - gutter * 2, borderRadius: radius.l, marginTop: tab ? 28 : 76 },
          ]}
        >
          <Animated.View style={[StyleSheet.absoluteFill, moving]}>
            <Photo name={image} style={StyleSheet.absoluteFill} priority />
          </Animated.View>
          <LinearGradient
            colors={['rgba(30,10,38,0.42)', 'rgba(30,10,38,0)', 'rgba(30,10,38,0.52)', 'rgba(30,10,38,0.92)']}
            locations={[0, 0.26, 0.56, 1]}
            style={StyleSheet.absoluteFill}
          />
          {overlay?.(tall)}
          <Rise style={{ padding: boxed ? 32 : gutter, paddingBottom: 26, gap: 6 }}>
            {above ? (
              <T v="strong" color="#FFD2A6">
                {above}
              </T>
            ) : null}
            <T v="display" color="#FFFFFF" accessibilityRole="header" style={{ maxWidth: 620 }}>
              {title}
            </T>
            {note ? (
              <T v="body" color="rgba(255,255,255,0.9)" style={{ maxWidth: 620 }}>
                {note}
              </T>
            ) : null}
            {buttons ? <View style={[styles.row, { marginTop: 14, flexWrap: 'wrap' }]}>{buttons}</View> : null}
          </Rise>
        </View>
        <View style={{ width: '100%', maxWidth: max, alignSelf: 'center', paddingHorizontal: gutter, paddingTop: 24, gap: space.xxl }}>{children}</View>
      </Animated.ScrollView>
      {tab ? null : <TopBar actions={actions} onImage={!boxed} />}
    </View>
  );
}

/* ---------- Pictures ---------- */

// Where the subject sits in pictures that are taller than the space they are shown in.
const FOCUS: Partial<Record<ImageKey, ImageContentPosition>> = {
  'd-shiva': { top: '10%', left: '50%' },
  omkareshwar: { top: '50%', left: '92%' },
  aarti: { top: '50%', left: '100%' },
};

export function Photo({ name, style, priority }: { name: ImageKey; style?: StyleProp<ViewStyle>; priority?: boolean }) {
  const portrait = /^(d-|s-|f-|ram$|shiva$|yashoda|govardhan|wheel|ekadashi|satyanarayan|thali|hanuman|lanka|krishna|durga|lakshmi|saraswati|flute)/.test(name);
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: '#5A3B66' }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image
        source={images[name]}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition={FOCUS[name] ?? (portrait ? { top: '14%', left: '50%' } : 'center')}
        transition={180}
        priority={priority ? 'high' : 'normal'}
        alt=""
      />
    </View>
  );
}

const SHADE = ['rgba(30,10,38,0)', 'rgba(30,10,38,0.10)', 'rgba(30,10,38,0.88)'] as const;

/** Picture card with its title over the lower edge. */
export function Poster({
  image,
  title,
  note,
  href,
  width,
  height = 210,
  progress,
  size = 17,
}: {
  image: ImageKey;
  title: string;
  note?: string;
  href: Href;
  width?: number;
  height?: number;
  progress?: number;
  size?: number;
}) {
  return (
    <Tap href={href} label={[title, note].filter(Boolean).join(', ')} style={[{ height, borderRadius: radius.m, overflow: 'hidden', width: width ?? '100%' }]}>
      <Photo name={image} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={SHADE} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1, justifyContent: 'flex-end', padding: 14, gap: 2 }}>
        <T v="label" size={size} color="#FFFFFF" numberOfLines={3}>
          {title}
        </T>
        {note ? (
          <T v="small" size={13} color="rgba(255,255,255,0.88)" numberOfLines={1}>
            {note}
          </T>
        ) : null}
      </View>
      {progress ? <Bar value={progress} style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }} /> : null}
    </Tap>
  );
}

/* ---------- Controls ---------- */

type TapProps = {
  children: ReactNode;
  label?: string;
  href?: Href;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  role?: 'button' | 'link' | 'tab' | 'checkbox' | 'radio' | 'switch';
  selected?: boolean;
  checked?: boolean;
  disabled?: boolean;
};

/** Every pressable surface: one press, hover and focus treatment for the whole app. */
export function Tap({ children, label, href, onPress, style, role, selected, checked, disabled }: TapProps) {
  const router = useRouter();
  const c = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <Pressable
      accessibilityRole={role ?? (href ? 'link' : 'button')}
      accessibilityLabel={label}
      accessibilityState={{ selected, checked, disabled }}
      aria-selected={role === 'tab' ? selected : undefined}
      disabled={disabled}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onPress={() => {
        onPress?.();
        if (href) router.push(href);
      }}
      style={(s) => [
        style,
        { transitionProperty: 'opacity, transform', transitionDuration: '140ms' } as object,
        (s as { hovered?: boolean }).hovered && { opacity: 0.93 },
        s.pressed && { opacity: 0.8, transform: [{ scale: 0.985 }] },
        focus && ({ outlineWidth: 2, outlineColor: c.accent, outlineOffset: 2, outlineStyle: 'solid' } as object),
        disabled && { opacity: 0.5 },
      ]}
    >
      {children}
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  href,
  icon,
  kind = 'primary',
  wide,
  disabled,
}: {
  label: string;
  onPress?: () => void;
  href?: Href;
  icon?: IconName;
  kind?: 'primary' | 'quiet' | 'light';
  wide?: boolean;
  disabled?: boolean;
}) {
  const c = useTheme();
  const color = kind === 'primary' ? '#FFFFFF' : kind === 'light' ? '#2E1640' : c.ink;
  const inner = (
    <>
      {icon ? <Icon name={icon} size={18} color={color} /> : null}
      <T v="label" color={color}>
        {label}
      </T>
    </>
  );
  return (
    <Tap onPress={onPress} href={href} role="button" label={label} disabled={disabled} style={[{ borderRadius: radius.pill, overflow: 'hidden' }, wide && { alignSelf: 'stretch' }]}>
      {kind === 'primary' ? (
        <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.6 }} style={styles.button}>
          {inner}
        </LinearGradient>
      ) : (
        <View style={[styles.button, { backgroundColor: kind === 'light' ? '#FFFFFF' : c.fill }]}>{inner}</View>
      )}
    </Tap>
  );
}

/** True while the top bar floats over a picture, so its buttons need a dark backing. */
const OverImage = createContext(false);

export function RoundButton({ icon, label, onPress, active }: { icon: IconName; label: string; onPress: () => void; active?: boolean }) {
  const onImage = useContext(OverImage);
  const c = useTheme();
  return (
    <Tap
      onPress={onPress}
      label={label}
      selected={active}
      style={[styles.round, onImage ? { backgroundColor: 'rgba(30,10,38,0.62)', borderColor: 'rgba(255,255,255,0.28)' } : { backgroundColor: c.solid, borderColor: c.line }]}
    >
      <Icon name={icon} size={20} color={onImage ? '#FFFFFF' : active ? c.accent : c.ink} />
    </Tap>
  );
}

export function SaveButton({ kind, id }: { kind: SavedKind; id: string }) {
  const { saved, toggle } = useSaved(kind, id);
  const { t } = useText();
  return <RoundButton icon={saved ? 'saved' : 'save'} active={saved} onPress={toggle} label={saved ? t('Remove from saved', 'सहेजे हुए से हटाएँ') : t('Save', 'सहेजें')} />;
}

/** Tabs for sections of a page. Scrolls sideways when the labels do not fit. */
export function Tabs<K extends string>({ items, value, onChange }: { items: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  const c = useTheme();
  const { gutter } = useLayout();
  const scroller = useRef<ScrollView>(null);
  const places = useRef(new Map<K, number>());
  const show = (k: K, animated: boolean) => scroller.current?.scrollTo({ x: Math.max(0, (places.current.get(k) ?? 0) - 72), animated });
  useEffect(() => show(value, true), [value]);
  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      style={{ marginHorizontal: -gutter, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: gutter, gap: 8 }}
    >
      {items.map((x) => {
        const on = x.key === value;
        return (
          <View
            key={x.key}
            onLayout={(e) => {
              places.current.set(x.key, e.nativeEvent.layout.x);
              if (on) show(x.key, false);
            }}
          >
            <Tap role="tab" selected={on} label={x.label} onPress={() => onChange(x.key)} style={[styles.tab, { backgroundColor: on ? c.pill : c.card, borderColor: on ? c.pill : c.line }]}>
              <T v="strong" size={15} color={on ? c.onPill : c.ink}>
                {x.label}
              </T>
            </Tap>
          </View>
        );
      })}
    </ScrollView>
  );
}

/* ---------- Layout pieces ---------- */

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return <View style={[{ backgroundColor: c.card, borderColor: c.line, borderWidth: 1, borderRadius: radius.l, padding: space.xl }, style]}>{children}</View>;
}

export function Section({ title, href, more, children }: { title: string; href?: Href; more?: string; children: ReactNode }) {
  const c = useTheme();
  return (
    <View style={{ gap: 14 }}>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <T v="heading" accessibilityRole="header" style={{ flexShrink: 1 }}>
          {title}
        </T>
        {href && more ? (
          <Tap href={href} label={`${more}: ${title}`} style={{ paddingVertical: 10, paddingLeft: 12 }}>
            <T v="strong" color={c.accent}>
              {more}
            </T>
          </Tap>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** A list line with a thumbnail. Rows sit inside a `Card` or `Rows` group. */
export function Row({
  image,
  title,
  note,
  href,
  onPress,
  end,
  first,
  round,
}: {
  image?: ImageKey;
  title: string;
  note?: string;
  href?: Href;
  onPress?: () => void;
  end?: ReactNode;
  first?: boolean;
  round?: boolean;
}) {
  const c = useTheme();
  return (
    <Tap href={href} onPress={onPress} label={[title, note].filter(Boolean).join(', ')} style={[styles.listRow, !first && { borderTopWidth: 1, borderTopColor: c.line }]}>
      {image ? <Photo name={image} style={{ width: 56, height: 56, borderRadius: round ? 28 : 14 }} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <T v="label" numberOfLines={2}>
          {title}
        </T>
        {note ? (
          <T v="small" color={c.soft} numberOfLines={2}>
            {note}
          </T>
        ) : null}
      </View>
      {end ?? <Icon name="next" size={18} color={c.soft} />}
    </Tap>
  );
}

/** Groups rows in one bordered surface instead of a stack of separate cards. */
export function Rows({ children }: { children: ReactNode }) {
  return <Card style={{ padding: 0, paddingHorizontal: 16, overflow: 'hidden' }}>{children}</Card>;
}

export function Shelf({ children }: { children: ReactNode }) {
  const { gutter } = useLayout();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: 12 }}>
      {children}
    </ScrollView>
  );
}

/** Equal columns that depend on the space available. */
export function Grid({ children, min = 160, gap = 12 }: { children: ReactNode[]; min?: number; gap?: number }) {
  const { content, gutter } = useLayout();
  const room = Math.min(content - gutter * 2, MAX_CONTENT);
  // A short list spreads across the row instead of leaving a hole at the end.
  const columns = Math.min(Math.max(1, Math.floor((room + gap) / (min + gap))), Math.max(2, children.length));
  const width = Math.floor((room - gap * (columns - 1)) / columns);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {children.map((child, i) => (
        <View key={i} style={{ width }}>
          {child}
        </View>
      ))}
    </View>
  );
}

export function Bar({ value, style }: { value: number; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return (
    <View style={[{ height: 4, backgroundColor: c.fill, overflow: 'hidden' }, style]}>
      <LinearGradient colors={gradients.dawn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 4, width: `${Math.round(Math.min(1, value) * 100)}%` }} />
    </View>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function Ring({ value, size, stroke, track, children }: { value: number; size: number; stroke: number; track: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  const filled = useSharedValue(value);
  useEffect(() => {
    filled.value = withTiming(Math.min(1, value), { duration: 380, easing: Easing.out(Easing.quad) });
  }, [filled, value]);
  const arc = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - filled.value) }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={[StyleSheet.absoluteFill, { transform: [{ rotate: '-90deg' }] }]}>
        <Defs>
          <SvgGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={gradients.dawn[1]} />
            <Stop offset="1" stopColor={gradients.dawn[0]} />
          </SvgGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {value > 0 ? (
          <AnimatedCircle
            animatedProps={arc}
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="url(#ring)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${length} ${length}`}
            fill="none"
          />
        ) : null}
      </Svg>
      {children}
    </View>
  );
}

export function Empty({ title, note, action }: { title: string; note: string; action?: ReactNode }) {
  const c = useTheme();
  return (
    <Card style={{ alignItems: 'flex-start', gap: 8, paddingVertical: 28 }}>
      <T v="heading">{title}</T>
      <T color={c.soft}>{note}</T>
      {action ? <View style={{ marginTop: 10 }}>{action}</View> : null}
    </Card>
  );
}

/** A row of choices of which several can be on, or none. */
export function Toggle({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Tap role="switch" checked={on} label={label} onPress={onPress} style={[styles.chip, { borderColor: on ? c.pill : c.line, backgroundColor: on ? c.pill : c.card }]}>
      <T v="strong" color={on ? c.onPill : c.ink}>
        {label}
      </T>
    </Tap>
  );
}

/** Running text at the size the reader chose. */
export function Paragraphs({ items, size = 0 }: { items: readonly string[]; size?: number }) {
  return (
    <View style={{ gap: 16 }}>
      {items.map((p, i) => (
        <T key={i} size={17 + size * 2.5}>
          {p}
        </T>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topBar: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  button: { minHeight: 48, paddingHorizontal: 22, paddingVertical: 11, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  round: { width: 46, height: 46, borderRadius: 23, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  tab: { minHeight: 44, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, justifyContent: 'center' },
  chip: { minHeight: 44, paddingHorizontal: 18, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, minHeight: 64 },
});
