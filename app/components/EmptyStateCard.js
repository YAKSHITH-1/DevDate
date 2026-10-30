import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { DoodleSparkle } from './DoodleElements';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

/**
 * EmptyStateCard — Unified Empty Feed State Card with Reanimated Loading Feedback
 * Direct implementation of devd/assets/Redesigned-UI/Others/DevDate - Empty States Guide@2x.png.
 * ZERO Unicode emojis.
 */
export default function EmptyStateCard({
  title,
  description,
  iconNode = null,
  iconBg = '#FFFBEB',
  actionLabel = null,
  onAction = null,
  secondaryActionLabel = null,
  onSecondaryAction = null,
  isLoading = false,
  style,
}) {
  const isAutoLoading = isLoading || (typeof title === 'string' && (title.includes('FETCHING') || title.includes('LOADING') || title.includes('SCANNING')));

  // Gentle UI-thread pulse for loading states
  const pulseOpacity = useSharedValue(1);
  const primaryScale = useSharedValue(1);

  useEffect(() => {
    if (isAutoLoading) {
      pulseOpacity.value = withRepeat(
        withTiming(0.45, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      pulseOpacity.value = withTiming(1, { duration: 200 });
    }
  }, [isAutoLoading]);

  const animatedPulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  const animatedPrimaryStyle = useAnimatedStyle(() => ({
    transform: [{ scale: primaryScale.value }],
  }));

  const handlePressIn = () => {
    primaryScale.value = withSpring(0.96, { damping: 15, stiffness: 350 });
  };
  const handlePressOut = () => {
    primaryScale.value = withSpring(1, { damping: 12, stiffness: 280 });
  };

  return (
    <View style={[styles.card, style]}>
      {/* Visual Icon Badge Frame with gentle pulse when loading */}
      <Animated.View style={[styles.iconFrame, { backgroundColor: iconBg }, animatedPulseStyle]}>
        <View style={styles.iconCenterWrap}>
          {iconNode || <DoodleSparkle size={26} color="#F5B731" />}
        </View>
      </Animated.View>

      {/* Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Description */}
      {description ? <Text style={styles.description}>{description}</Text> : null}

      {/* Primary Action Button */}
      {actionLabel && onAction ? (
        <AnimatedTouchable
          activeOpacity={0.88}
          onPress={onAction}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.primaryBtn, animatedPrimaryStyle]}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.primaryBtnText}>{actionLabel}</Text>
        </AnimatedTouchable>
      ) : null}

      {/* Secondary Action Button */}
      {secondaryActionLabel && onSecondaryAction ? (
        <TouchableOpacity
          activeOpacity={0.78}
          onPress={onSecondaryAction}
          style={styles.secondaryBtn}
          accessibilityRole="button"
          accessibilityLabel={secondaryActionLabel}
        >
          <Text style={styles.secondaryBtnText}>{secondaryActionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: 18,
    paddingVertical: 36,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
    }),
  },
  iconFrame: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  iconCenterWrap: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 290,
    marginBottom: 18,
  },
  primaryBtn: {
    backgroundColor: '#F5B731',
    borderRadius: 22,
    paddingVertical: 11,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
    ...Platform.select({
      ios: {
        shadowColor: '#F5B731',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
      default: {
        shadowColor: '#F5B731',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
    }),
  },
  primaryBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: 0.3,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    borderRadius: 22,
    paddingVertical: 9,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    minWidth: 180,
    backgroundColor: '#FFFFFF',
  },
  secondaryBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#4B5563',
  },
});
