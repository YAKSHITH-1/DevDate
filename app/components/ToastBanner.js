import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useApp } from '../context/AppContext';
import { DoodleCheck, DoodleCross, DoodleSparkle, DoodleCode } from './DoodleElements';

/**
 * ToastBanner — Unified Application-Wide Toast Feedback Renderer
 * Direct implementation of devd/assets/Redesigned-UI/Others/DevDate - Offline & Toast States@2x.png
 * ZERO Unicode emojis.
 */
export default function ToastBanner() {
  const {
    toast,
    hideToast,
    socketConnected = false,
    socketInitialized = false,
    isAuthenticated = false,
  } = useApp() || {};
  const [activeToast, setActiveToast] = useState(null);
  const translateY = useSharedValue(-60);
  const opacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  // Reanimated 3 UI-thread toast entrance and dismissal lifecycle
  useEffect(() => {
    if (toast) {
      setActiveToast(toast);
      translateY.value = withSpring(0, { damping: 18, stiffness: 240 });
      opacity.value = withTiming(1, { duration: 180 });
    } else if (activeToast) {
      opacity.value = withTiming(0, { duration: 140 });
      translateY.value = withTiming(-60, { duration: 160 }, (finished) => {
        if (finished) {
          runOnJS(setActiveToast)(null);
        }
      });
    }
  }, [toast]);

  if (!activeToast) return null;

  const { message, type = 'info' } = activeToast;

  const getTypeMeta = () => {
    switch (type) {
      case 'success':
        return {
          icon: <DoodleCheck size={14} color="#6FFBBE" />,
          accentColor: '#6FFBBE',
          bgBadge: 'rgba(0, 108, 73, 0.45)',
          badgeBorder: 'rgba(111, 251, 190, 0.4)',
        };
      case 'warning':
        return {
          icon: <DoodleSparkle size={14} color="#F5B731" />,
          accentColor: '#F5B731',
          bgBadge: 'rgba(104, 74, 0, 0.45)',
          badgeBorder: 'rgba(245, 183, 49, 0.4)',
        };
      case 'error':
        return {
          icon: <DoodleCross size={14} color="#FFE8E5" />,
          accentColor: '#FFE8E5',
          bgBadge: 'rgba(186, 26, 26, 0.45)',
          badgeBorder: 'rgba(255, 232, 229, 0.4)',
        };
      case 'info':
      default:
        return {
          icon: <DoodleCode symbol="//" bgColor="#1E293B" color="#93C5FD" />,
          accentColor: '#93C5FD',
          bgBadge: 'rgba(30, 41, 59, 0.6)',
          badgeBorder: 'rgba(147, 197, 253, 0.4)',
        };
    }
  };

  const meta = getTypeMeta();

  // Resolve overlay collision with OfflineBanner: if offline banner is active, offset below it
  const isOfflineBannerActive = Boolean(
    isAuthenticated && socketInitialized && !socketConnected
  );
  const topOffset = isOfflineBannerActive ? 78 : 10;

  return (
    <Animated.View
      style={[
        styles.toastWrapper,
        {
          top: topOffset,
        },
        animatedStyle,
      ]}
      pointerEvents="box-none"
    >
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={hideToast}
        style={styles.toastCard}
        accessibilityRole="alert"
        accessibilityLabel={message}
      >
        <View style={[styles.iconWrap, { backgroundColor: meta.bgBadge, borderColor: meta.badgeBorder }]}>
          {meta.icon}
        </View>

        <Text style={styles.toastText} numberOfLines={2}>
          {message}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toastWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 9999,
    elevation: 10,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111C2D',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 9,
    paddingHorizontal: 14,
    maxWidth: 420,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.28,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.28,
        shadowRadius: 10,
      },
    }),
  },
  iconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 0.3,
    flexShrink: 1,
    lineHeight: 17,
  },
});

