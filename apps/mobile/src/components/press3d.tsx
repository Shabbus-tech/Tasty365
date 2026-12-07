import { useRef, useState, type ReactNode } from 'react';
import { Pressable, type GestureResponderEvent, type LayoutChangeEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { depth, shadows, tiltFor, type ShadowToken } from '@tasty365/design';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SPRING = { damping: 16, stiffness: 260, mass: 0.6 };

/**
 * A pressable surface with 3D depth (D33): it rests on a soft layered shadow and, while pressed,
 * leans toward the finger, sinks slightly and its shadow tightens. `tilt` is the largest lean in
 * degrees (0 for buttons, which only press in). `elevation` picks the resting shadow, or null for
 * none (when a child, such as a photo, carries the shadow). Reduce Motion keeps the shadows and
 * drops the movement.
 */
export function Press3D({
  children,
  style,
  tilt = depth.tiltDeg,
  elevation = 'md',
  pressedElevation = 'sm',
  onPressIn,
  onPressOut,
  onLayout,
  disabled,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tilt?: number;
  elevation?: ShadowToken | null;
  pressedElevation?: ShadowToken | null;
}) {
  const reduceMotion = useReducedMotion();
  const size = useRef({ width: 0, height: 0 });
  const [pressed, setPressed] = useState(false);
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const scale = useSharedValue(1);

  const animated = useAnimatedStyle(() => ({
    transform: [{ perspective: depth.perspective }, { rotateX: `${rx.value}deg` }, { rotateY: `${ry.value}deg` }, { scale: scale.value }],
  }));

  const press = (e: GestureResponderEvent) => {
    setPressed(true);
    if (!reduceMotion) {
      const t = tiltFor(e.nativeEvent.locationX, e.nativeEvent.locationY, size.current.width, size.current.height, tilt);
      rx.set(withSpring(t.rotateX, SPRING));
      ry.set(withSpring(t.rotateY, SPRING));
      scale.set(withSpring(depth.pressScale, SPRING));
    }
    onPressIn?.(e);
  };
  const release = (e: GestureResponderEvent) => {
    setPressed(false);
    rx.set(withSpring(0, SPRING));
    ry.set(withSpring(0, SPRING));
    scale.set(withSpring(1, SPRING));
    onPressOut?.(e);
  };
  const shadow = pressed ? pressedElevation : elevation;

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={press}
      onPressOut={release}
      onLayout={(e: LayoutChangeEvent) => {
        size.current = e.nativeEvent.layout;
        onLayout?.(e);
      }}
      style={[style, shadow && !disabled ? { boxShadow: shadows[shadow] } : null, animated]}>
      {children}
    </AnimatedPressable>
  );
}
