import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import {
  COLORS,
  BORDERS,
  BORDER_RADIUS,
  BRUTAL_SHADOWS,
  BUTTON_SIZES,
} from '../styles/theme';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

/**
 * BrutalButton — High-tactile Neo-Brutalist Action Button with Reanimated Press Feedback
 * Conforms to DevDate Modern Neo-Brutalist Redesign System.
 * ZERO Unicode emojis.
 */
export default function BrutalButton({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'destructive' | 'success' | 'cyan' | 'dark' | 'outline'
  size = 'lg',         // 'sm' | 'md' | 'lg'
  fullWidth = false,
  loading = false,
  disabled = false,
  iconNode = null,
  iconPosition = 'left', // 'left' | 'right'
  style,
  textStyle,
  accessibilityLabel,
}) {
  const sizeConfig = BUTTON_SIZES[size] || BUTTON_SIZES.lg;
  const isDisabled = disabled || loading;

  // Reanimated 3 Spring Press Feedback
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!isDisabled) {
      scale.value = withSpring(0.97, { damping: 15, stiffness: 350 });
    }
  };

  const handlePressOut = () => {
    if (!isDisabled) {
      scale.value = withSpring(1, { damping: 14, stiffness: 280 });
    }
  };

  // Resolve color palette by variant
  let bgColor = COLORS.btnYellow;
  let textColor = COLORS.ink;
  let borderColor = COLORS.borderBlack;
  let indicatorColor = COLORS.ink;

  switch (variant) {
    case 'secondary':
      bgColor = COLORS.white;
      textColor = COLORS.ink;
      break;
    case 'destructive':
    case 'danger':
      bgColor = COLORS.coral;
      textColor = COLORS.white;
      indicatorColor = COLORS.white;
      break;
    case 'success':
      bgColor = COLORS.green;
      textColor = COLORS.white;
      indicatorColor = COLORS.white;
      break;
    case 'cyan':
      bgColor = COLORS.cyan;
      textColor = COLORS.ink;
      break;
    case 'dark':
      bgColor = COLORS.ink;
      textColor = COLORS.white;
      indicatorColor = COLORS.white;
      break;
    case 'outline':
      bgColor = 'transparent';
      textColor = COLORS.ink;
      break;
    case 'primary':
    default:
      bgColor = COLORS.btnYellow;
      textColor = COLORS.ink;
      break;
  }

  // Resolve brutalist shadow by size
  let shadowStyle = BRUTAL_SHADOWS.button;
  if (size === 'sm') {
    shadowStyle = BRUTAL_SHADOWS.xs;
  } else if (size === 'md') {
    shadowStyle = BRUTAL_SHADOWS.sm;
  }

  return (
    <AnimatedTouchable
      activeOpacity={0.88}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.buttonBase,
        {
          backgroundColor: bgColor,
          borderColor,
          height: sizeConfig.height,
          paddingHorizontal: sizeConfig.paddingHorizontal,
        },
        shadowStyle,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={indicatorColor} />
      ) : (
        <View style={styles.contentRow}>
          {iconNode && iconPosition === 'left' && (
            <View style={styles.iconLeft}>{iconNode}</View>
          )}
          {title ? (
            <Text
              style={[
                styles.buttonText,
                {
                  color: textColor,
                  fontSize: sizeConfig.fontSize,
                },
                textStyle,
              ]}
              numberOfLines={1}
            >
              {title}
            </Text>
          ) : null}
          {iconNode && iconPosition === 'right' && (
            <View style={styles.iconRight}>{iconNode}</View>
          )}
        </View>
      )}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    borderWidth: BORDERS.regular,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  disabled: {
    opacity: 0.5,
  },
});

