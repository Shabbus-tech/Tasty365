import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

/** Resume gliding this long after the user lets go. */
const RESUME_MS = 2500;

/**
 * Glides its children sideways in an endless loop (the home category circles). Touching it
 * pauses so a circle can be tapped; it resumes shortly after. With Reduce Motion or a screen
 * reader on, it is a normal swipeable row instead, and the looping copy is never announced.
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
  const x = useSharedValue(0);
  const resume = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setScreenReader).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader);
    return () => sub.remove();
  }, []);

  const still = reduceMotion || screenReader;

  const glide = () => {
    if (!width) return;
    const loopMs = (width / speed) * 1000;
    const remaining = ((width + x.value) / width) * loopMs;
    x.value = withTiming(-width, { duration: remaining, easing: Easing.linear }, (finished) => {
      if (!finished) return;
      x.value = 0;
      x.value = withRepeat(withTiming(-width, { duration: loopMs, easing: Easing.linear }), -1);
    });
  };

  useEffect(() => {
    if (still || !width) return;
    glide();
    return () => {
      cancelAnimation(x);
      if (resume.current) clearTimeout(resume.current);
    };
    // glide reads width/speed, already listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, width, speed]);

  const pause = () => {
    if (resume.current) clearTimeout(resume.current);
    cancelAnimation(x);
  };
  const resumeLater = () => {
    if (resume.current) clearTimeout(resume.current);
    resume.current = setTimeout(glide, RESUME_MS);
  };

  const animated = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  if (still) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={style} contentContainerStyle={contentStyle} accessibilityLabel={accessibilityLabel}>
        {children}
      </ScrollView>
    );
  }
  return (
    <View
      style={[style, { overflow: 'hidden' }]}
      accessibilityLabel={accessibilityLabel}
      onTouchStart={pause}
      onTouchEnd={resumeLater}
      onTouchCancel={resumeLater}>
      <Animated.View style={[{ flexDirection: 'row', alignSelf: 'flex-start' }, animated]}>
        <View style={{ flexDirection: 'row', gap, paddingRight: gap }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {children}
        </View>
        <View style={{ flexDirection: 'row', gap, paddingRight: gap }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {children}
        </View>
      </Animated.View>
    </View>
  );
}
