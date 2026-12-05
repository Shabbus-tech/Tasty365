import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/** Resume gliding this long after the user lets go. */
const RESUME_MS = 2500;

/**
 * Glides its children sideways in an endless loop (the home category circles), and can be swiped
 * either way. Touching or swiping pauses the glide; it resumes shortly after. The list is drawn
 * three times and the scroll position is kept in the middle copy, so it never runs out.
 * With Reduce Motion or a screen reader on it is a normal swipeable row, and the extra copies
 * are never announced.
 */
export function Marquee({
  children,
  speed = 28,
  gap = 12,
  style,
  contentStyle,
  accessibilityLabel,
}: {
  children: ReactNode;
  /** Points per second. */
  speed?: number;
  /** Space between items, also used between the end of the list and its looping copy. */
  gap?: number;
  style?: StyleProp<ViewStyle>;
  /** Content style for the still (swipeable) fallback. */
  contentStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [screenReader, setScreenReader] = useState(false);
  const [width, setWidth] = useState(0);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const pos = useSharedValue(0);
  const w = useSharedValue(0);
  const paused = useSharedValue(true);
  const resume = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setScreenReader).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader);
    return () => {
      sub.remove();
      if (resume.current) clearTimeout(resume.current);
    };
  }, []);

  const still = reduceMotion || screenReader;

  const hold = () => {
    if (resume.current) clearTimeout(resume.current);
    paused.set(true);
  };
  const resumeLater = () => {
    if (resume.current) clearTimeout(resume.current);
    resume.current = setTimeout(() => {
      paused.set(false);
    }, RESUME_MS);
  };

  useFrameCallback((frame) => {
    'worklet';
    const one = w.get();
    if (paused.get() || !one) return;
    let next = pos.get() + (speed * (frame.timeSincePreviousFrame ?? 16)) / 1000;
    if (next >= 2 * one) next -= one;
    pos.set(next);
    scrollTo(ref, next, 0, false);
  }, !still);

  // Keep the position inside the middle copy after a swipe so there is always more to see.
  const settle = (x: number) => {
    'worklet';
    const one = w.get();
    let next = x;
    if (one) {
      while (next < one) next += one;
      while (next >= 2 * one) next -= one;
    }
    if (next !== x) scrollTo(ref, next, 0, false);
    pos.set(next);
  };

  const onScroll = useAnimatedScrollHandler({
    onBeginDrag: () => {
      paused.set(true);
      scheduleOnRN(hold);
    },
    onScroll: (e) => {
      if (paused.get()) pos.set(e.contentOffset.x);
    },
    onEndDrag: (e) => {
      settle(e.contentOffset.x);
      scheduleOnRN(resumeLater);
    },
    onMomentumBegin: () => {
      scheduleOnRN(hold);
    },
    onMomentumEnd: (e) => {
      settle(e.contentOffset.x);
      scheduleOnRN(resumeLater);
    },
  });

  if (still) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={style} contentContainerStyle={contentStyle} accessibilityLabel={accessibilityLabel}>
        {children}
      </ScrollView>
    );
  }

  const copy = (hidden: boolean) => (
    <View
      style={{ flexDirection: 'row', gap, paddingRight: gap }}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      onLayout={
        hidden
          ? undefined
          : (e) => {
              const one = e.nativeEvent.layout.width;
              if (one === width) return;
              setWidth(one);
              w.set(one);
              pos.set(one); // start at the middle copy
              ref.current?.scrollTo({ x: one, animated: false });
              paused.set(false);
            }
      }>
      {children}
    </View>
  );

  return (
    <Animated.ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      accessibilityLabel={accessibilityLabel}
      onScroll={onScroll}
      scrollEventThrottle={16}
      onTouchStart={hold}
      onTouchEnd={resumeLater}
      onTouchCancel={resumeLater}>
      {copy(true)}
      {copy(false)}
      {copy(true)}
    </Animated.ScrollView>
  );
}
