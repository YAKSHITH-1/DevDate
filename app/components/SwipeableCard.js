import React, { useRef, useEffect } from 'react';
import { View, PanResponder, StyleSheet, Text, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
  runOnJS,
} from 'react-native-reanimated';
import { COLORS, BORDERS, BRUTAL_SHADOWS } from '../styles/theme';
import { DoodleCheck, DoodleCross } from './DoodleElements';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = 80;

export default function SwipeableCard({ children, onSwipeLeft, onSwipeRight, cardKey }) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const enterScale = useSharedValue(0.96);
  const enterOpacity = useSharedValue(0.75);

  const onSwipeRightRef = useRef(onSwipeRight);
  const onSwipeLeftRef = useRef(onSwipeLeft);

  useEffect(() => {
    onSwipeRightRef.current = onSwipeRight;
    onSwipeLeftRef.current = onSwipeLeft;
  }, [onSwipeRight, onSwipeLeft]);

  // Smooth deck entrance animation whenever card changes (e.g. next card or rewind)
  useEffect(() => {
    translateX.value = 0;
    translateY.value = 0;
    enterScale.value = 0.96;
    enterOpacity.value = 0.75;

    enterScale.value = withSpring(1, { damping: 16, stiffness: 220 });
    enterOpacity.value = withTiming(1, { duration: 160 });
  }, [cardKey]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => {
        // Smoothly activate only when horizontal drag exceeds vertical motion
        return Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy);
      },
      onPanResponderMove: (_, gesture) => {
        translateX.value = gesture.dx;
        translateY.value = gesture.dy;
      },
      onPanResponderRelease: (_, gesture) => {
        const isFlick = Math.abs(gesture.vx) > 0.45;
        const isFar = Math.abs(gesture.dx) > SWIPE_THRESHOLD;

        if (gesture.dx > 0 && (isFar || isFlick)) {
          // Smooth glide out to the right (LIKE)
          translateY.value = withTiming(gesture.dy * 1.1, { duration: 200 });
          translateX.value = withTiming(SCREEN_WIDTH + 140, { duration: 200 }, (finished) => {
            if (finished && onSwipeRightRef.current) {
              runOnJS(onSwipeRightRef.current)();
            }
          });
        } else if (gesture.dx < 0 && (isFar || isFlick)) {
          // Smooth glide out to the left (PASS)
          translateY.value = withTiming(gesture.dy * 1.1, { duration: 200 });
          translateX.value = withTiming(-SCREEN_WIDTH - 140, { duration: 200 }, (finished) => {
            if (finished && onSwipeLeftRef.current) {
              runOnJS(onSwipeLeftRef.current)();
            }
          });
        } else {
          // Gentle spring return to center (no jarring bounce)
          translateX.value = withSpring(0, { damping: 16, stiffness: 220 });
          translateY.value = withSpring(0, { damping: 16, stiffness: 220 });
        }
      },
    })
  ).current;

  // Gentle, organic tilt as card moves
  const cardAnimatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
      [-12, 0, 12],
      Extrapolation.CLAMP
    );

    return {
      opacity: enterOpacity.value,
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
        { scale: enterScale.value },
      ],
    };
  });

  // Smooth stamp fade-in
  const likeAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [15, 75],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  const nopeAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-75, -15],
      [1, 0],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.card, cardAnimatedStyle]}
        {...panResponder.panHandlers}
      >
        {/* Swipe Right Stamp — INVITE */}
        <Animated.View
          pointerEvents="none"
          style={[styles.stamp, styles.inviteStamp, likeAnimatedStyle]}
        >
          <DoodleCheck size={16} color={COLORS.ink} style={{ marginRight: 4 }} />
          <Text style={styles.inviteStampText}>INVITE!</Text>
        </Animated.View>

        {/* Swipe Left Stamp — PASS */}
        <Animated.View
          pointerEvents="none"
          style={[styles.stamp, styles.passStamp, nopeAnimatedStyle]}
        >
          <Text style={styles.passStampText}>PASS!</Text>
          <DoodleCross size={14} color={COLORS.white} style={{ marginLeft: 4 }} />
        </Animated.View>

        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    position: 'relative',
  },
  stamp: {
    position: 'absolute',
    top: 22,
    zIndex: 999,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: BORDERS.thick,
    borderColor: COLORS.borderBlack,
    ...BRUTAL_SHADOWS.sm,
  },
  inviteStamp: {
    left: 18,
    backgroundColor: COLORS.lime,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 12,
    transform: [{ rotate: '-10deg' }],
  },
  inviteStampText: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 1,
  },
  passStamp: {
    right: 18,
    backgroundColor: COLORS.coral,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 7,
    transform: [{ rotate: '10deg' }],
  },
  passStampText: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 1,
  },
});
