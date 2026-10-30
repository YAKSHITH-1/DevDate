import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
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
 * BrutalInput — High-contrast Neo-Brutalist Form Input Field
 * Conforms to DevDate Modern Neo-Brutalist Redesign System.
 * ZERO Unicode emojis.
 */
export default function BrutalInput({
  label,
  value,
  onChangeText,
  placeholder,
  placeholderTextColor = COLORS.textLight,
  secureTextEntry = false,
  showPasswordToggle = false,
  leftIconNode = null,
  rightActionNode = null,
  error = null,
  helperText = null,
  multiline = false,
  numberOfLines = 1,
  editable = true,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoCorrect = false,
  maxLength,
  containerStyle,
  inputStyle,
  onFocus,
  onBlur,
  accessibilityLabel,
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);

  const handleFocus = (e) => {
    setIsFocused(true);
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
  };

  const isSecured = secureTextEntry && !isPasswordVisible;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {/* Top Input Label */}
      {label ? (
        <View style={styles.labelRow}>
          <Text style={styles.labelText}>{label}</Text>
          {maxLength ? (
            <Text style={styles.counterText}>
              {(value || '').length}/{maxLength}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Input Box Container */}
      <View
        style={[
          styles.inputContainer,
          isFocused ? styles.inputFocused : styles.inputDefault,
          error ? styles.inputError : null,
          !editable && styles.inputDisabled,
          multiline && { minHeight: 96, alignItems: 'flex-start' },
        ]}
      >
        {leftIconNode && <View style={styles.leftIcon}>{leftIconNode}</View>}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor}
          secureTextEntry={isSecured}
          editable={editable}
          multiline={multiline}
          numberOfLines={numberOfLines}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          maxLength={maxLength}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.textInput,
            multiline && styles.multilineInput,
            inputStyle,
          ]}
          accessibilityLabel={accessibilityLabel || label || placeholder}
          accessibilityRole="text"
        />

        {/* Built-in password visibility toggle */}
        {showPasswordToggle ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            style={styles.rightActionBtn}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
          >
            <Text style={styles.toggleText}>
              {isPasswordVisible ? 'HIDE' : 'SHOW'}
            </Text>
          </TouchableOpacity>
        ) : rightActionNode ? (
          <View style={styles.rightActionBtn}>{rightActionNode}</View>
        ) : null}
      </View>

      {/* Helper or Error Message */}
      {error ? (
        <View style={styles.errorRow}>
          <DoodleCross size={10} color={COLORS.btnRed} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: SPACING.md,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  labelText: {
    fontSize: FONTS.sm,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: COLORS.ink,
    textTransform: 'uppercase',
  },
  counterText: {
    fontSize: FONTS.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: 14,
    minHeight: 52,
    ...BRUTAL_SHADOWS.xs,
  },
  inputDefault: {
    borderColor: COLORS.borderBlack,
  },
  inputFocused: {
    borderColor: COLORS.borderBlack,
    ...BRUTAL_SHADOWS.sm,
  },
  inputError: {
    borderColor: COLORS.btnRed,
  },
  inputDisabled: {
    backgroundColor: COLORS.lightGray,
    opacity: 0.7,
  },
  textInput: {
    flex: 1,
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.ink,
    paddingVertical: 12,
  },
  multilineInput: {
    textAlignVertical: 'top',
    paddingTop: 12,
    paddingBottom: 12,
  },
  leftIcon: {
    marginRight: 10,
  },
  rightActionBtn: {
    marginLeft: 10,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.xs,
    backgroundColor: COLORS.lightGray,
    borderWidth: 1,
    borderColor: COLORS.borderBlack,
  },
  toggleText: {
    fontSize: FONTS.xs,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
  },
  errorText: {
    fontSize: FONTS.xs,
    fontWeight: '700',
    color: COLORS.btnRed,
  },
  helperText: {
    fontSize: FONTS.xs,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 4,
  },
});

