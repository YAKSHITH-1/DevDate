import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  COLORS,
  BORDERS,
  BORDER_RADIUS,
  BRUTAL_SHADOWS,
  FONTS,
  SPACING,
} from '../styles/theme';
import { DoodleCross } from './DoodleElements';

/**
 * BrutalModal — Reusable Modal & Bottom Sheet Container
 * Supports both standard Neo-Brutalist and Stage 8 Modern Elevated variants.
 * ZERO Unicode emojis.
 */
export default function BrutalModal({
  visible,
  onClose,
  type = 'dialog', // 'dialog' (centered) | 'sheet' (bottom sheet)
  variant = 'brutal', // 'brutal' | 'modern'
  title,
  subtitle,
  titleIcon = null,
  headerBg = COLORS.white,
  children,
  footerNode = null,
  dismissible = true,
  cardStyle,
  contentStyle,
}) {
  const insets = useSafeAreaInsets();
  const isSheet = type === 'sheet';
  const isModern = variant === 'modern';

  // Reanimated 3 Native Modal & Sheet Lifecycle
  const [isRendered, setIsRendered] = useState(visible);
  const backdropOpacity = useSharedValue(0);
  const translateY = useSharedValue(isSheet ? 360 : 0);
  const scale = useSharedValue(isSheet ? 1 : 0.94);

  useEffect(() => {
    if (visible) {
      setIsRendered(true);
      backdropOpacity.value = withTiming(1, { duration: 180 });
      if (isSheet) {
        translateY.value = 360;
        translateY.value = withSpring(0, { damping: 22, stiffness: 260 });
      } else {
        scale.value = 0.94;
        scale.value = withSpring(1, { damping: 18, stiffness: 260 });
      }
    } else if (isRendered) {
      backdropOpacity.value = withTiming(0, { duration: 150 });
      if (isSheet) {
        translateY.value = withTiming(380, { duration: 180 }, (finished) => {
          if (finished) {
            runOnJS(setIsRendered)(false);
          }
        });
      } else {
        scale.value = withTiming(0.94, { duration: 150 }, (finished) => {
          if (finished) {
            runOnJS(setIsRendered)(false);
          }
        });
      }
    }
  }, [visible]);

  const handleDismiss = () => {
    if (!dismissible) return;
    backdropOpacity.value = withTiming(0, { duration: 150 });
    if (isSheet) {
      translateY.value = withTiming(380, { duration: 180 }, (finished) => {
        if (finished && onClose) {
          runOnJS(onClose)();
        }
      });
    } else {
      scale.value = withTiming(0.94, { duration: 150 }, (finished) => {
        if (finished && onClose) {
          runOnJS(onClose)();
        }
      });
    }
  };

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const animatedContentStyle = useAnimatedStyle(() => {
    if (isSheet) {
      return {
        transform: [{ translateY: translateY.value }],
      };
    }
    return {
      transform: [{ scale: scale.value }],
    };
  });

  if (!isRendered && !visible) return null;

  return (
    <Modal
      visible={isRendered || visible}
      transparent
      animationType="none"
      onRequestClose={dismissible ? handleDismiss : undefined}
    >
      <TouchableWithoutFeedback onPress={dismissible ? handleDismiss : undefined}>
        <Animated.View
          style={[
            styles.backdrop,
            isSheet ? styles.backdropSheet : styles.backdropDialog,
            isModern && isSheet && styles.backdropSheetModern,
            animatedBackdropStyle,
            {
              paddingTop: Math.max(insets.top + 10, 20),
              paddingBottom: isSheet ? 0 : Math.max(insets.bottom + 10, 20),
              paddingHorizontal: isSheet ? 0 : SPACING.lg,
            },
          ]}
        >
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <Animated.View
              style={[
                isSheet
                  ? isModern
                    ? styles.sheetContainerModern
                    : styles.sheetContainer
                  : styles.dialogContainer,
                isSheet && { paddingBottom: Math.max(insets.bottom, 16) },
                animatedContentStyle,
                cardStyle,
              ]}
            >
              <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={[{ width: '100%' }, isSheet && styles.sheetKeyboardAvoid]}
              >
              {/* Sheet Pull Handle Bar */}
              {isSheet && (
                <View style={[styles.sheetHandleWrap, isModern && styles.sheetHandleWrapModern]}>
                  <View style={[styles.sheetHandleBar, isModern && styles.sheetHandleBarModern]} />
                </View>
              )}

              {/* Header Ribbon Row */}
              {title || onClose ? (
                <View
                  style={[
                    styles.headerRow,
                    isModern && styles.headerRowModern,
                    { backgroundColor: headerBg },
                  ]}
                >
                  <View style={styles.titleWrap}>
                    {titleIcon && <View style={styles.titleIcon}>{titleIcon}</View>}
                    <View style={styles.titleTextColumn}>
                      {title && (
                        <Text style={[styles.headerTitle, isModern && styles.headerTitleModern]}>
                          {title}
                        </Text>
                      )}
                      {subtitle && (
                        <Text style={[styles.headerSubtitle, isModern && styles.headerSubtitleModern]}>
                          {subtitle}
                        </Text>
                      )}
                    </View>
                  </View>

                  {onClose && dismissible && (
                    <TouchableOpacity
                      activeOpacity={0.75}
                      onPress={handleDismiss}
                      style={[
                        isModern ? styles.closeBtnModern : styles.closeBtn,
                        !isModern && BRUTAL_SHADOWS.xs,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Close dialog"
                    >
                      <DoodleCross size={12} color={isModern ? '#6B7280' : COLORS.ink} />
                    </TouchableOpacity>
                  )}
                </View>
              ) : null}

              {/* Main Modal Body */}
              <View style={[styles.bodyContent, isModern && styles.bodyContentModern, isSheet && styles.bodyContentSheet, contentStyle]}>
                {children}
              </View>

              {/* Optional Footer Action Row */}
              {footerNode && (
                <View style={[styles.footerWrap, isModern && styles.footerWrapModern]}>
                  {footerNode}
                </View>
              )}
              </KeyboardAvoidingView>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(9, 9, 11, 0.65)',
  },
  backdropDialog: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdropSheet: {
    justifyContent: 'flex-end',
  },
  backdropSheetModern: {
    backgroundColor: 'rgba(9, 9, 11, 0.45)',
  },
  dialogContainer: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: COLORS.white,
    borderWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    ...BRUTAL_SHADOWS.modal,
  },
  sheetContainer: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderTopWidth: BORDERS.heavy,
    borderLeftWidth: BORDERS.regular,
    borderRightWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
    borderTopLeftRadius: BORDER_RADIUS['2xl'],
    borderTopRightRadius: BORDER_RADIUS['2xl'],
    maxHeight: '90%',
    overflow: 'hidden',
    ...BRUTAL_SHADOWS.modal,
  },
  sheetContainerModern: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.12,
        shadowRadius: 18,
      },
      android: {
        elevation: 16,
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.12,
        shadowRadius: 18,
      },
    }),
  },
  sheetHandleWrap: {
    width: '100%',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
    backgroundColor: COLORS.white,
  },
  sheetHandleWrapModern: {
    backgroundColor: '#FFFFFF',
    paddingTop: 12,
    paddingBottom: 6,
  },
  sheetHandleBar: {
    width: 44,
    height: 5,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.borderDark,
  },
  sheetHandleBarModern: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    borderBottomWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
  },
  headerRowModern: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.06)',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  titleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  titleIcon: {
    marginRight: 8,
  },
  titleTextColumn: {
    flex: 1,
  },
  headerTitle: {
    fontSize: FONTS.lg,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  headerTitleModern: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: 0.2,
    textTransform: 'none',
  },
  headerSubtitle: {
    fontSize: FONTS.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  headerSubtitleModern: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#6B7280',
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.white,
    borderWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnModern: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetKeyboardAvoid: {
    flex: 1,
    maxHeight: '100%',
  },
  bodyContent: {
    padding: SPACING.lg,
  },
  bodyContentModern: {
    padding: 16,
  },
  bodyContentSheet: {
    flex: 1,
  },
  footerWrap: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    borderTopWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
    backgroundColor: COLORS.canvas,
  },
  footerWrapModern: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.06)',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
});
