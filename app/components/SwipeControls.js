import React from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function AnimatedCircleButton({
  onPress,
  style,
  children,
  accessibilityRole = 'button',
  accessibilityLabel,
  activeScale = 0.92,
}) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(activeScale, { damping: 14, stiffness: 360 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 280 });
  };

  return (
    <AnimatedTouchable
      activeOpacity={0.88}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedTouchable>
  );
}

// Pure React Native Vector Icons (Zero External Fonts, Zero Unicode Emojis)
// 1. Rewind / Undo Arrow Icon (Circular counter-clockwise arrow matching Pic 2)
function UndoArrowIcon({ size = 20, color = '#7C3AED', bgColor = '#F3E8FF' }) {
  const d = size * 0.92;
  const bw = 2.4;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* 270-degree circular arc */}
      <View
        style={{
          width: d,
          height: d,
          borderRadius: d / 2,
          borderWidth: bw,
          borderColor: color,
        }}
      />
      {/* Top-left quadrant mask to create open arc */}
      <View
        style={{
          position: 'absolute',
          top: -1,
          left: -1,
          width: d * 0.58,
          height: d * 0.58,
          backgroundColor: bgColor,
        }}
      />
      {/* Arrowhead pointing counter-clockwise (down-left) at the start of arc */}
      <View
        style={{
          position: 'absolute',
          top: 0.5,
          left: 0.5,
          width: 8,
          height: 8,
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: 2,
            left: 0,
            width: 6.5,
            height: bw,
            backgroundColor: color,
            borderRadius: bw / 2,
            transform: [{ rotate: '42deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 5.5,
            left: 0.5,
            width: 6.5,
            height: bw,
            backgroundColor: color,
            borderRadius: bw / 2,
            transform: [{ rotate: '-45deg' }],
          }}
        />
      </View>
    </View>
  );
}

// 2. Red Cross / Dislike Icon (Bold diagonal X matching Pic 2)
function RedCrossIcon({ size = 22, color = '#EF4444' }) {
  const lineW = 3.2;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: lineW,
          height: size,
          backgroundColor: color,
          borderRadius: lineW / 2,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: lineW,
          height: size,
          backgroundColor: color,
          borderRadius: lineW / 2,
          transform: [{ rotate: '-45deg' }],
        }}
      />
    </View>
  );
}

// 3. Like Heart Icon (Solid-cutout vector heart matching Pic 2 - NO overlapping rings!)
function HeartIcon({ size = 28, color = '#18181B', bgColor = '#FFA000' }) {
  const circleD = size * 0.54;
  const diamondD = size * 0.52;
  const strokeW = 2.4;

  const inCircleD = circleD - strokeW * 2;
  const inDiamondD = diamondD - strokeW * 2;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size, height: size, position: 'relative' }}>
        {/* === OUTER SOLID BLACK HEART === */}
        {/* Outer Left Lobe */}
        <View
          style={{
            position: 'absolute',
            width: circleD,
            height: circleD,
            borderRadius: circleD / 2,
            backgroundColor: color,
            top: 1.5,
            left: (size - circleD * 1.7) / 2,
          }}
        />
        {/* Outer Right Lobe */}
        <View
          style={{
            position: 'absolute',
            width: circleD,
            height: circleD,
            borderRadius: circleD / 2,
            backgroundColor: color,
            top: 1.5,
            right: (size - circleD * 1.7) / 2,
          }}
        />
        {/* Outer Bottom Diamond */}
        <View
          style={{
            position: 'absolute',
            bottom: 4,
            left: (size - diamondD) / 2,
            width: diamondD,
            height: diamondD,
            backgroundColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />

        {/* === INNER AMBER CUTOUT HEART === */}
        {/* Inner Left Lobe */}
        <View
          style={{
            position: 'absolute',
            width: inCircleD,
            height: inCircleD,
            borderRadius: inCircleD / 2,
            backgroundColor: bgColor,
            top: 1.5 + strokeW,
            left: (size - circleD * 1.7) / 2 + strokeW * 0.85,
          }}
        />
        {/* Inner Right Lobe */}
        <View
          style={{
            position: 'absolute',
            width: inCircleD,
            height: inCircleD,
            borderRadius: inCircleD / 2,
            backgroundColor: bgColor,
            top: 1.5 + strokeW,
            right: (size - circleD * 1.7) / 2 + strokeW * 0.85,
          }}
        />
        {/* Inner Bottom Diamond */}
        <View
          style={{
            position: 'absolute',
            bottom: 4 + strokeW * 1.25,
            left: (size - inDiamondD) / 2,
            width: inDiamondD,
            height: inDiamondD,
            backgroundColor: bgColor,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    </View>
  );
}

// 4. Bookmark Icon (Ribbon with inverted V-notch matching Pic 2)
function BookmarkIcon({ size = 20, color = '#0284C7', bgColor = '#E0F2FE' }) {
  const width = size * 0.75;
  const height = size * 0.95;
  const bw = 2.2;
  const cutSize = width * 0.72;

  return (
    <View style={{ width: width, height: height, position: 'relative', overflow: 'hidden' }}>
      {/* Outer bookmark outline */}
      <View
        style={{
          width: width,
          height: height,
          borderWidth: bw,
          borderColor: color,
          borderBottomWidth: 0,
          borderTopLeftRadius: 3,
          borderTopRightRadius: 3,
          backgroundColor: 'transparent',
        }}
      />
      {/* Inverted V notch cutout at bottom */}
      <View
        style={{
          position: 'absolute',
          bottom: -cutSize * 0.45,
          left: (width - cutSize) / 2,
          width: cutSize,
          height: cutSize,
          backgroundColor: bgColor,
          borderTopWidth: bw,
          borderLeftWidth: bw,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

/**
 * SwipeControls — Modern Pastel Action Controls matching Screenshot 2
 * 1. Rewind / Undo (Soft lavender #F3E8FF)
 * 2. Pass / Dislike (Soft blush #FEE2E2)
 * 3. Like (Glowing amber #FFA000)
 * 4. Bookmark (Soft cyan #E0F2FE)
 */
export default function SwipeControls({
  onRewind,
  onPass,
  onLike,
  onSuperLike,
}) {
  return (
    <View style={styles.controlsWrapper}>
      <View style={styles.controlsRow}>
        {/* 1. REWIND / UNDO (Soft Lavender Circle, 50x50) */}
        <AnimatedCircleButton
          onPress={onRewind}
          accessibilityLabel="Rewind last candidate profile"
          style={styles.rewindBtn}
          activeScale={0.93}
        >
          <UndoArrowIcon size={20} color="#7C3AED" bgColor="#F3E8FF" />
        </AnimatedCircleButton>

        {/* 2. PASS / DISLIKE (Soft Blush Red Circle, 64x64) */}
        <AnimatedCircleButton
          onPress={onPass}
          accessibilityLabel="Pass candidate"
          style={styles.passBtn}
          activeScale={0.92}
        >
          <RedCrossIcon size={22} color="#EF4444" />
        </AnimatedCircleButton>

        {/* 3. LIKE / INVITE (Large Glowing Amber Gold Circle, 76x76) */}
        <AnimatedCircleButton
          onPress={onLike}
          accessibilityLabel="Like candidate"
          style={styles.likeBtn}
          activeScale={0.90}
        >
          <HeartIcon size={28} color="#18181B" bgColor="#FFA000" />
        </AnimatedCircleButton>

        {/* 4. BOOKMARK / SUPER-LIKE (Soft Cyan Circle, 50x50) */}
        <AnimatedCircleButton
          onPress={onSuperLike}
          accessibilityLabel="Bookmark candidate"
          style={styles.bookmarkBtn}
          activeScale={0.93}
        >
          <BookmarkIcon size={20} color="#0284C7" bgColor="#E0F2FE" />
        </AnimatedCircleButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  controlsWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: 'transparent',
    width: '100%',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },

  // 1. Rewind Button (50x50)
  rewindBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0px 3px 8px rgba(124, 58, 237, 0.16)',
      },
      default: {
        shadowColor: '#7C3AED',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.16,
        shadowRadius: 8,
        elevation: 2,
      },
    }),
  },

  // 2. Pass Button (64x64)
  passBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0px 4px 12px rgba(239, 68, 68, 0.18)',
      },
      default: {
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
        elevation: 3,
      },
    }),
  },

  // 3. Like Button (Centerpiece Glow, 76x76)
  likeBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FFA000',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0px 8px 20px rgba(255, 160, 0, 0.42)',
      },
      default: {
        shadowColor: '#FFA000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.42,
        shadowRadius: 16,
        elevation: 8,
      },
    }),
  },

  // 4. Bookmark Button (50x50)
  bookmarkBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0px 3px 8px rgba(2, 132, 199, 0.16)',
      },
      default: {
        shadowColor: '#0284C7',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.16,
        shadowRadius: 8,
        elevation: 2,
      },
    }),
  },
});
