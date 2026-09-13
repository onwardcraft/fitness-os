import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
  type PressableStateCallbackType,
} from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSegments } from "expo-router";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { color, font, glow, layout, radius, shadow, spacing, type } from "@/lib/theme";
import { useResponsive } from "@/lib/responsive";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

// react-native-web's Pressable passes {pressed, hovered, focused} to a style
// function, but @types/react-native's PressableStateCallbackType only
// declares `pressed` (it's an RNW-only runtime extension) — extend it here
// rather than losing type-checking on every focus-ring callsite.
type WebPressableState = PressableStateCallbackType & { focused?: boolean; hovered?: boolean };

// ---------- ring progress (score ring, rest timer, etc.) ----------

export function RingProgress({
  pct,
  size = 56,
  strokeWidth = 6,
  color: ringColor = color.accent,
  trackColor = color.line,
  children,
}: {
  pct: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}) {
  const radiusPx = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radiusPx;
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={size / 2} cy={size / 2} r={radiusPx} stroke={trackColor} strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radiusPx}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </Svg>
      {children ? <View style={StyleSheet.absoluteFill}><View style={s.ringCenter}>{children}</View></View> : null}
    </View>
  );
}

export function ProgressBar({ pct, color: barColor = color.accent }: { pct: number; color?: string }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <View style={s.pbarTrack}>
      <View style={[s.pbarFill, { width: `${clamped}%`, backgroundColor: barColor }]} />
    </View>
  );
}

// ---------- animated hero number (count-up, tabular) ----------

/** Oversized hero stat with a count-up on mount/change — the WHOOP-style "one huge number" treatment. */
export function CountUpNumber({
  value,
  decimals = 0,
  suffix = "",
  style,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  style?: StyleProp<TextStyle>;
}) {
  const animated = useSharedValue(value);
  useEffect(() => {
    animated.value = withTiming(value, { duration: 700 });
  }, [value]);
  const animatedProps = useAnimatedProps(() => ({
    text: `${animated.value.toFixed(decimals)}${suffix}`,
  }));
  return (
    <AnimatedTextInput
      style={[s.countUp, style as any]}
      editable={false}
      underlineColorAndroid="transparent"
      pointerEvents="none"
      defaultValue={`${value.toFixed(decimals)}${suffix}`}
      animatedProps={animatedProps as any}
    />
  );
}

// ---------- data-viz: sparkline / trend area / streak bars ----------

/** A smooth trend line with a soft gradient fill under it — the "data as hero" treatment. */
export function TrendChart({
  values,
  height = 84,
  strokeColor = color.accent,
  fillId = "trendFill",
}: {
  values: number[];
  height?: number;
  strokeColor?: string;
  fillId?: string;
}) {
  const [w, setW] = useState(0);
  if (values.length < 2 || w === 0) {
    return <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)} />;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = w / (values.length - 1);
  const points = values.map((v, i) => ({
    x: i * stepX,
    y: height - 10 - ((v - min) / range) * (height - 20),
  }));
  const line = points
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = points[i - 1];
      const midX = (prev.x + p.x) / 2;
      return `C ${midX} ${prev.y}, ${midX} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(" ");
  const area = `${line} L ${points[points.length - 1].x} ${height} L 0 ${height} Z`;
  const last = points[points.length - 1];
  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <Svg width={w} height={height}>
        <Defs>
          <LinearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={strokeColor} stopOpacity={0.28} />
            <Stop offset="1" stopColor={strokeColor} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={area} fill={`url(#${fillId})`} />
        <Path d={line} stroke={strokeColor} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={last.x} cy={last.y} r={4.5} fill={strokeColor} />
        <Circle cx={last.x} cy={last.y} r={8} fill={strokeColor} opacity={0.22} />
      </Svg>
    </View>
  );
}

/** Vertical bars (7/30-day streak, strain-style) — height + opacity encode magnitude, today gets the accent. */
export function StreakBars({
  values,
  labels,
  barColor = color.accent,
  height = 64,
}: {
  values: number[]; // 0-1 normalized
  labels?: string[];
  barColor?: string;
  height?: number;
}) {
  return (
    <View style={s.barsRow}>
      {values.map((v, i) => {
        const isLast = i === values.length - 1;
        const clamped = Math.max(0.06, Math.min(1, v));
        return (
          <View key={i} style={s.barCol}>
            <View style={[s.barTrack, { height }]}>
              <View
                style={[
                  s.barFill,
                  {
                    height: `${clamped * 100}%`,
                    backgroundColor: isLast ? barColor : color.card2,
                    opacity: isLast ? 1 : 0.4 + clamped * 0.5,
                  },
                ]}
              />
            </View>
            {labels ? <Text style={s.barLabel}>{labels[i]}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

// ---------- staggered mount reveal ----------

/** Wrap list rows in this to stagger their entrance instead of popping in as one flat block. */
export function Reveal({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 45).springify().damping(18).mass(0.7)} style={style as any}>
      {children}
    </Animated.View>
  );
}

// ---------- layout ----------

export function Screen({
  children,
  style,
  scroll = false,
  wide = false,
  footer,
}: {
  children: React.ReactNode;
  // Derived from SafeAreaView itself (a separately-hoisted package) rather
  // than react-native's own ViewStyle — the two workspaces in this monorepo
  // pin different react-native versions, and importing StyleProp<ViewStyle>
  // straight from "react-native" here would be a structurally different
  // (if near-identical) type than what SafeAreaView actually expects.
  style?: React.ComponentProps<typeof SafeAreaView>["style"];
  // When true, Screen wraps content in a ScrollView. Leave false (default) for
  // screens that render their OWN ScrollView/FlatList as primary content —
  // nesting scroll containers breaks native scrolling. Either way the content
  // sits inside the responsive centered column below.
  scroll?: boolean;
  // Dashboards/grids that benefit from a slightly wider column on desktop.
  wide?: boolean;
  // A primary CTA that stays pinned to the bottom, always visible, while the
  // content scrolls above it (login/onboarding pattern). Sits in the same
  // centered column as the content.
  footer?: React.ReactNode;
}) {
  const { gutter, isTablet } = useResponsive();
  // Screens inside the (tabs) group sit under the floating tab bar; reserve its
  // height at the bottom so pinned CTAs and list tails never hide behind it.
  // Non-tab screens (auth/onboarding/settings) get no inset, so no dead gap.
  const segments = useSegments();
  const bottomInset = segments[0] === "(tabs)" ? layout.tabBarClearance : 0;
  const columnBase = {
    width: "100%" as const,
    maxWidth: wide ? layout.wideMaxWidth : layout.contentMaxWidth,
    alignSelf: "center" as const,
    paddingHorizontal: gutter,
  };
  const columnStyle = {
    ...columnBase,
    // A browser has no notch/status-bar safe-area inset, so SafeAreaView pads 0
    // at the top and content collides with the window edge. Add breathing room
    // on web only (native still relies on the real inset).
    paddingTop: Platform.OS === "web" ? spacing.md : 0,
    // When a sticky footer is present it owns the bottom inset; the scroll
    // content just needs a little breathing room above it.
    paddingBottom: footer ? spacing.md : bottomInset,
  };
  return (
    <SafeAreaView style={[s.screen, style]} edges={["top", "bottom"]}>
      {scroll ? (
        <ScrollView
          style={s.screenScroll}
          contentContainerStyle={[s.screenScrollContent, columnStyle, isTablet && s.screenScrollContentWide]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[s.screenBody, columnStyle]}>{children}</View>
      )}
      {footer ? (
        <View style={[s.footer, columnBase, { paddingHorizontal: gutter, paddingBottom: bottomInset }]}>{footer}</View>
      ) : null}
    </SafeAreaView>
  );
}

// ---------- typography ----------

export function Heading({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Text style={[s.heading, style as any]}>{children}</Text>;
}

export function Subtext({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Text style={[s.subtext, style as any]}>{children}</Text>;
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={s.sectionTitle}>{children}</Text>;
}

// ---------- buttons ----------

type A11yProps = {
  accessibilityRole?: React.ComponentProps<typeof Pressable>["accessibilityRole"];
  accessibilityLabel?: string;
  accessibilityState?: React.ComponentProps<typeof Pressable>["accessibilityState"];
};

function PressableScale({
  children,
  onPress,
  disabled,
  style,
  accessibilityRole = "button",
  accessibilityLabel,
  accessibilityState,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
} & A11yProps) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animStyle}>
      <Pressable
        disabled={disabled}
        onPressIn={() => (scale.value = withSpring(0.97, { damping: 14, stiffness: 260 }))}
        onPressOut={() => (scale.value = withSpring(1, { damping: 14, stiffness: 260 }))}
        onPress={onPress}
        // react-native-web's Pressable accepts a style function exposing
        // {focused}; there's otherwise no app-controlled focus ring at all on
        // web, only whatever the browser defaults to on a plain div (often
        // nothing, since these render without a native <button>).
        style={(state: WebPressableState) => [style, Platform.OS === "web" && state.focused && s.webFocusRing]}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function BigButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      style={[s.bigBtn, disabled && s.bigBtnDisabled]}
      accessibilityLabel={label}
      accessibilityState={{ busy: !!loading }}
    >
      <Text style={s.bigBtnLabel}>{loading ? "…" : label}</Text>
    </PressableScale>
  );
}

export function GhostButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      style={[s.ghostBtn, disabled && s.bigBtnDisabled]}
      accessibilityLabel={label}
      accessibilityState={{ busy: !!loading }}
    >
      <Text style={s.ghostBtnLabel}>{loading ? "…" : label}</Text>
    </PressableScale>
  );
}

/** Compact inline action button — for use inside rows/cards, not as a full-width CTA. */
export function SmallButton({
  label,
  onPress,
  disabled,
  variant = "solid",
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: "solid" | "ghost";
}) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      style={[s.smallBtn, variant === "ghost" && s.smallBtnGhost, disabled && s.bigBtnDisabled]}
      accessibilityLabel={label}
    >
      <Text style={[s.smallBtnLabel, variant === "ghost" && s.smallBtnLabelGhost]}>{label}</Text>
    </PressableScale>
  );
}

export function BackButton({ onPress, accessibilityLabel = "Go back" }: { onPress?: () => void; accessibilityLabel?: string }) {
  return (
    <Pressable
      onPress={onPress}
      style={(state: WebPressableState) => [s.backBtn, Platform.OS === "web" && state.focused && s.webFocusRing]}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Path d="M15 6l-6 6 6 6" stroke={color.text} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

// ---------- header ----------

export function HeaderPage({
  title,
  onBack,
  rightSlot,
}: {
  title: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <View style={s.hdrRow}>
      <BackButton onPress={onBack} />
      <Text style={s.pageTitle}>{title}</Text>
      <View style={{ width: 44, alignItems: "flex-end" }}>{rightSlot}</View>
    </View>
  );
}

// ---------- progress dots ----------

export function ProgressDots({
  count,
  active,
  onBack,
}: {
  count: number;
  active: number;
  onBack?: () => void;
}) {
  return (
    <View style={s.dotsWrap}>
      {onBack ? <BackButton onPress={onBack} /> : null}
      <View style={s.dotsRow}>
        {Array.from({ length: count }).map((_, i) => (
          <View key={i} style={[s.dot, i === active && s.dotOn]} />
        ))}
      </View>
    </View>
  );
}

// ---------- text field ----------

export function TextField({
  label,
  error,
  style,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <View style={s.field}>
        <View style={{ flex: 1 }}>
          <Text style={s.fieldLabel}>{label}</Text>
          <TextInput
            placeholderTextColor={color.faint}
            style={[s.fieldInput, style as any]}
            accessibilityLabel={label}
            {...props}
          />
        </View>
      </View>
      {error ? (
        <Text style={s.fieldError} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

// ---------- choice card (single-select, e.g. Goal/Experience) ----------

export function ChoiceCard({
  title,
  subtitle,
  selected,
  onPress,
}: {
  title: string;
  subtitle?: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      style={[s.choice, selected && s.choiceSel]}
      accessibilityRole="radio"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ selected: !!selected }}
    >
      <View style={{ flex: 1 }}>
        <Text style={s.choiceTitle}>{title}</Text>
        {subtitle ? <Text style={s.choiceSubtitle}>{subtitle}</Text> : null}
      </View>
      <View style={[s.radio, selected && s.radioSel]}>
        {selected ? <View style={s.radioDot} /> : null}
      </View>
    </PressableScale>
  );
}

// ---------- toggle row (e.g. gym equipment checklist) ----------

export function ToggleRow({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const x = useSharedValue(value ? 1 : 0);
  React.useEffect(() => {
    x.value = withTiming(value ? 1 : 0, { duration: 200 });
  }, [value]);
  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: value ? color.accent : color.line,
  }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value * 18 }],
  }));

  return (
    <Pressable
      style={(state: WebPressableState) => [s.row, Platform.OS === "web" && state.focused && s.webFocusRing]}
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ checked: value }}
    >
      <View style={{ flex: 1 }}>
        <Text style={s.rowTitle}>{title}</Text>
        {subtitle ? <Text style={s.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Animated.View style={[s.toggleTrack, trackStyle]}>
        <Animated.View style={[s.toggleThumb, thumbStyle]} />
      </Animated.View>
    </Pressable>
  );
}

// ---------- equipment grid card (multi-select, e.g. home kit) ----------

export function EquipmentCard({
  title,
  subtitle,
  selected,
  onPress,
}: {
  title: string;
  subtitle?: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      style={[s.eqCard, selected && s.eqCardSel]}
      accessibilityRole="checkbox"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ checked: !!selected }}
    >
      <View style={[s.eqTick, selected && s.eqTickSel]}>
        {selected ? (
          <Svg width={11} height={11} viewBox="0 0 24 24" fill="none">
            <Path
              d="M4 10l4 4 8-9"
              stroke={color.onAccent}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        ) : null}
      </View>
      <Text style={s.eqTitle}>{title}</Text>
      {subtitle ? <Text style={s.eqSubtitle}>{subtitle}</Text> : null}
    </PressableScale>
  );
}

// ---------- chip (multi-select pill, e.g. injuries/diet restrictions) ----------

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={(state: WebPressableState) => [s.chip, selected && s.chipSel, Platform.OS === "web" && state.focused && s.webFocusRing]}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: !!selected }}
    >
      <Text style={[s.chipLabel, selected && s.chipLabelSel]}>{label}</Text>
    </Pressable>
  );
}

// ---------- segmented control ----------

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const [width, setWidth] = useState(0);
  const activeIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const segWidth = width / options.length;
  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(activeIndex * segWidth, { damping: 18, stiffness: 220 }) }],
    width: segWidth,
  }));

  return (
    <View style={s.seg} onLayout={(e) => setWidth(e.nativeEvent.layout.width - 8)}>
      {width > 0 ? <Animated.View style={[s.segPill, pillStyle]} /> : null}
      {options.map((o) => (
        <Pressable
          key={o.value}
          style={(state: WebPressableState) => [s.segBtn, Platform.OS === "web" && state.focused && s.webFocusRing]}
          onPress={() => onChange(o.value)}
          accessibilityRole="tab"
          accessibilityLabel={o.label}
          accessibilityState={{ selected: o.value === value }}
        >
          <Text style={[s.segLabel, o.value === value && s.segLabelOn]}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  webFocusRing: {
    outlineWidth: 2,
    outlineColor: color.accent,
    outlineStyle: "solid",
    outlineOffset: 2,
  } as ViewStyle,
  ringCenter: { flex: 1, alignItems: "center", justifyContent: "center" },
  pbarTrack: { height: 9, borderRadius: 9, backgroundColor: color.card2, overflow: "hidden", marginTop: 7 },
  pbarFill: { height: "100%", borderRadius: 9 },
  countUp: {
    fontFamily: font.display,
    fontSize: 22,
    color: color.text,
    padding: 0,
    margin: 0,
    textAlign: "center",
    // A bare <input> on web has no intrinsic content-based width (it falls
    // back to the browser's ~20-character default box, which at hero font
    // sizes overflows way past its container) — every caller must set an
    // explicit `width` via the style prop, sized to its own max digit count.
    ...(Platform.OS === "web" ? ({ outlineStyle: "none" } as any) : null),
  },
  barsRow: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  barCol: { flex: 1, alignItems: "center", gap: 6 },
  barTrack: { width: "100%", borderRadius: 8, backgroundColor: color.bg2, justifyContent: "flex-end", overflow: "hidden" },
  barFill: { width: "100%", borderRadius: 8 },
  barLabel: { fontFamily: font.bodyMedium, fontSize: 9.5, color: color.faint },
  screen: { flex: 1, backgroundColor: color.bg },
  screenScroll: { flex: 1, width: "100%" },
  screenScrollContent: { flexGrow: 1 },
  screenScrollContentWide: { paddingTop: spacing.sm },
  screenBody: { flex: 1 },
  footer: { paddingTop: spacing.sm, backgroundColor: color.bg },
  heading: { fontFamily: font.display, fontSize: 25, color: color.text, marginBottom: spacing.xs, letterSpacing: -0.4 },
  subtext: { fontFamily: font.body, fontSize: 13.5, color: color.sub, marginBottom: spacing.xl, lineHeight: 19 },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginTop: spacing.lg, marginBottom: spacing.md },

  bigBtn: {
    backgroundColor: color.accent,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: "auto" as any,
    marginBottom: spacing.sm,
    shadowColor: color.accent,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  bigBtnDisabled: { opacity: 0.5 },
  bigBtnLabel: { fontFamily: font.bodyBold, fontSize: 15, color: color.onAccent },
  ghostBtn: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  ghostBtnLabel: { fontFamily: font.bodySemibold, fontSize: 14, color: color.text },
  smallBtn: { backgroundColor: color.accent, borderRadius: 12, paddingVertical: 9, paddingHorizontal: 16 },
  smallBtnGhost: { backgroundColor: "transparent", borderWidth: 1, borderColor: color.line },
  smallBtnLabel: { fontFamily: font.bodyBold, fontSize: 12.5, color: color.onAccent },
  smallBtnLabelGhost: { color: color.text },
  // 44x44 is the real tappable box, not just a hitSlop-expanded 38x38 — hitSlop
  // isn't forwarded to the underlying element on react-native-web, so relying
  // on it alone leaves the web build under the 44px minimum touch target.
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
  },

  hdrRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.lg },
  pageTitle: { fontFamily: font.bodyBold, fontSize: 17, color: color.text },

  dotsWrap: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: spacing.xl },
  dotsRow: { flex: 1, flexDirection: "row", gap: 6 },
  dot: { height: 5, borderRadius: 9, backgroundColor: color.line, flex: 1 },
  dotOn: { backgroundColor: color.accent, flex: 2 },

  field: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 4,
  },
  fieldLabel: { fontFamily: font.bodyMedium, fontSize: 11, color: color.faint, marginBottom: 3 },
  fieldInput: { fontFamily: font.bodySemibold, fontSize: 14, color: color.text, padding: 0 },
  fieldError: { fontFamily: font.body, fontSize: 11.5, color: color.rose, marginTop: 4, marginLeft: 2 },

  choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: color.card,
    borderWidth: 1.5,
    borderColor: color.line,
    marginBottom: 10,
    ...shadow.card,
  },
  choiceSel: { borderColor: color.accent, backgroundColor: "#201812" },
  choiceTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text },
  choiceSubtitle: { fontFamily: font.body, fontSize: 12, color: color.faint, marginTop: 2 },
  radio: {
    width: 23,
    height: 23,
    borderRadius: 99,
    borderWidth: 2,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSel: { borderColor: color.accent, backgroundColor: color.accent },
  radioDot: { width: 8, height: 8, borderRadius: 99, backgroundColor: color.onAccent },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderRadius: radius.xs,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    marginBottom: 8,
  },
  rowTitle: { fontFamily: font.bodySemibold, fontSize: 13.5, color: color.text },
  rowSubtitle: { fontFamily: font.body, fontSize: 11.5, color: color.faint, marginTop: 1 },
  toggleTrack: { width: 46, height: 28, borderRadius: 99, padding: 3, justifyContent: "center" },
  toggleThumb: { width: 22, height: 22, borderRadius: 99, backgroundColor: "#fff" },

  eqCard: {
    flex: 1,
    minWidth: "45%",
    borderRadius: radius.xs,
    backgroundColor: color.card,
    borderWidth: 1.5,
    borderColor: color.line,
    padding: 14,
    position: "relative",
    ...shadow.card,
  },
  eqCardSel: { borderColor: color.accent, backgroundColor: "#201812" },
  eqTick: {
    position: "absolute",
    top: 11,
    right: 11,
    width: 20,
    height: 20,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
  },
  eqTickSel: { backgroundColor: color.accent, borderColor: color.accent },
  eqTitle: { fontFamily: font.bodyBold, fontSize: 13, color: color.text, marginTop: 24 },
  eqSubtitle: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 2 },

  chip: {
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: "rgba(255,255,255,0.02)",
  },
  chipSel: { backgroundColor: color.accent, borderColor: "transparent" },
  chipLabel: { fontFamily: font.bodySemibold, fontSize: 12, color: color.sub },
  chipLabelSel: { color: color.onAccent },

  seg: {
    flexDirection: "row",
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 14,
    padding: 4,
    position: "relative",
    marginBottom: spacing.lg,
  },
  segPill: {
    position: "absolute",
    top: 4,
    bottom: 4,
    left: 4,
    backgroundColor: color.accent,
    borderRadius: 11,
  },
  segBtn: { flex: 1, paddingVertical: 9, alignItems: "center", zIndex: 1 },
  segLabel: { fontFamily: font.bodySemibold, fontSize: 12.5, color: color.sub },
  segLabelOn: { color: color.onAccent },
});
