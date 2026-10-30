import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  COLORS,
  BORDERS,
  BORDER_RADIUS,
  BRUTAL_SHADOWS,
  FONTS,
  CAPSULE_THEMES,
} from '../styles/theme';
import { DoodleCheck } from './DoodleElements';

/**
 * SkillTag — Standardized Neo-Brutalist Skill Pill & Status Capsule
 * Supports selectable mode, custom color themes, and vector icons.
 * ZERO Unicode emojis.
 */
function SkillTag({
  label,
  theme = 'blue', // 'blue' | 'green' | 'yellow' | 'coral' | 'purple' | 'orange' | 'dark' | 'neutral'
  shape = 'pill',  // 'pill' | 'badge' | 'tag'
  size = 'md',     // 'sm' | 'md' | 'lg'
  iconNode = null,
  iconPosition = 'left',
  selected = false,
  onPress = null,
  customBg,
  customBorder,
  customTextColor,
  style,
  textStyle,
  accessibilityLabel,
}) {
  const themeConfig = CAPSULE_THEMES[theme] || CAPSULE_THEMES.blue;

  let bg = customBg || themeConfig.bg;
  let border = customBorder || themeConfig.border;
  let textColor = customTextColor || themeConfig.text;

  // Selected state override for filter & multi-select capsules
  if (selected) {
    bg = COLORS.btnYellow;
    border = COLORS.borderBlack;
    textColor = COLORS.ink;
  }

  // Border radius resolution
  let radius = BORDER_RADIUS.pill;
  if (shape === 'badge') radius = BORDER_RADIUS.sm;
  if (shape === 'tag') radius = BORDER_RADIUS.xs;

  // Sizing resolution
  let paddingV = 4;
  let paddingH = 10;
  let fontSize = FONTS.xs + 1; // 12
  if (size === 'sm') {
    paddingV = 2;
    paddingH = 7;
    fontSize = FONTS.xs; // 11
  } else if (size === 'lg') {
    paddingV = 6;
    paddingH = 14;
    fontSize = FONTS.sm + 1; // 13
  }

  const isInteractive = typeof onPress === 'function';
  const Component = isInteractive ? TouchableOpacity : View;

  const componentProps = isInteractive
    ? {
        activeOpacity: 0.75,
        onPress,
        accessibilityRole: 'button',
        accessibilityLabel: accessibilityLabel || label,
        accessibilityState: { selected },
      }
    : {
        accessibilityRole: 'text',
        accessibilityLabel: accessibilityLabel || label,
      };

  return (
    <Component
      {...componentProps}
      style={[
        styles.base,
        {
          backgroundColor: bg,
          borderColor: border,
          borderRadius: radius,
          paddingVertical: paddingV,
          paddingHorizontal: paddingH,
        },
        isInteractive && BRUTAL_SHADOWS.xs,
        style,
      ]}
    >
      <View style={styles.contentRow}>
        {selected && !iconNode && (
          <View style={styles.iconContainer}>
            <DoodleCheck size={11} color={COLORS.ink} />
          </View>
        )}
        {iconNode && iconPosition === 'left' && (
          <View style={styles.iconContainer}>{iconNode}</View>
        )}
        {label ? (
          <Text
            style={[
              styles.text,
              {
                color: textColor,
                fontSize,
              },
              textStyle,
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
        ) : null}
        {iconNode && iconPosition === 'right' && (
          <View style={[styles.iconContainer, { marginRight: 0, marginLeft: 4 }]}>
            {iconNode}
          </View>
        )}
      </View>
    </Component>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: BORDERS.regular,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    marginBottom: 6,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: 5,
  },
  text: {
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});

export default React.memo(SkillTag);

