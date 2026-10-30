// DevDate Modern Neo-Brutalist Design System & Theme Tokens
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

/**
 * Verified Redesign Color Palette
 * Sampled directly from devd/assets/Redesigned-UI/
 */
export const REDESIGN_COLORS = {
  // Canvases & Surfaces
  canvas: '#FFFDF1',               // Authoritative universal warm off-white app canvas
  canvasSecondary: '#F9F8EC',      // Secondary neutral surface / layered depth
  surfaceWhite: '#FFFFFF',         // Card & input background
  surfaceDark: '#18181B',          // Dark inverted surfaces / pills
  surfaceOverlay: 'rgba(9, 9, 11, 0.65)', // Modal & sheet backdrop

  // Structural Inks & Borders
  inkPrimary: '#18181B',           // Deep charcoal/near-black for text & 2px borders
  inkMuted: '#6B7280',             // Secondary descriptive text / subtitles
  inkLight: '#9CA3AF',             // Placeholder & inactive elements
  borderBlack: '#18181B',          // Standard 2px brutalist stroke

  // Core Accent Primaries (Sampled from Buttons, Cards & Badges)
  yellowHero: '#F5B731',           // Primary action buttons (INITIALIZE RIG, SEND INVITATION, CHAT NOW)
  yellowBright: '#FFDE00',         // High-contrast primary yellow highlight
  coralHero: '#FF4B4B',            // Destructive buttons, PASS, DECLINE, LOG OUT
  coralLight: '#FEE2E2',           // Declined badge fill, error card background
  mintGreen: '#22C55E',            // ACCEPT, INVITE, online status indicator
  mintLight: '#DCFCE7',            // RECRUITING, ACCEPTED badge fill
  cyberCyan: '#38BDF8',            // SUPER-LIKE, active link pills
  cyanLight: '#E0F2FE',            // Frontend / tech stack pastel fill
  purpleHero: '#A855F7',           // Backend / specialist tags
  purpleLight: '#DDD6FE',          // Database / ORM pastel fill
  orangeHero: '#FB923C',           // UI/UX & duration badges
  orangeLight: '#FED7AA',          // TEAM FULL warning fill

  // Special States
  darkToast: '#111C2D',            // Offline banner & dark pill toast
  offlineBanner: '#000000',        // Offline mode alert
};

export const COLORS = {
  ...REDESIGN_COLORS,

  // Redesign accent primaries explicit definitions
  yellowHero: '#F5B731',
  yellowBright: '#FFDE00',
  coralHero: '#FF4B4B',
  coralLight: '#FEE2E2',
  mintGreen: '#22C55E',
  mintLight: '#DCFCE7',
  cyberCyan: '#38BDF8',
  cyanLight: '#E0F2FE',
  purpleHero: '#A855F7',
  purpleLight: '#DDD6FE',
  orangeHero: '#FB923C',
  orangeLight: '#FED7AA',
  canvas: '#FFFDF1',
  canvasSecondary: '#F9F8EC',
  surfaceWhite: '#FFFFFF',
  surfaceDark: '#18181B',
  surfaceOverlay: 'rgba(9, 9, 11, 0.65)',

  // Primary canvas (Authoritative Warm Cream / Off-white)
  cream: '#FFFDF1',
  creamBg: '#FFFDF1',
  creamDark: '#F4EEDD',
  creamLight: '#FFFDF1',
  cardCream: '#FFFDF1',
  canvasYellow: '#FFFDF1', // Deprecated: Replaced by canonical canvas #FFFDF1
  white: '#FFFFFF',
  cardBg: '#FFFFFF',

  // Structural ink (Dark Charcoal / Near-Black)
  black: '#18181B',
  darkInk: '#18181B',
  ink: '#18181B',
  inkMuted: '#4B5563',

  // Pop Art Primaries
  btnYellow: '#F5B731',
  yellow: '#FFDE00',
  yellowGold: '#F5B731',
  yellowHighlight: '#FEF08A',
  btnRed: '#FF4B4B',
  coral: '#FF4B4B',
  pink: '#FF4B4B',
  redDanger: '#FF4B4B',
  btnBlue: '#38BDF8',
  blue: '#38BDF8',
  cyan: '#38BDF8',
  cyberCyan: '#38BDF8',
  btnGreen: '#22C55E',
  lime: '#4ADE80',
  green: '#22C55E',
  greenOnline: '#22C55E',
  greenSuccess: '#22C55E',

  // Secondary Pop Accents
  purple: '#A855F7',
  purplePastel: '#DDD6FE',
  orange: '#FB923C',
  orangePastel: '#FED7AA',
  bluePastel: '#E0F2FE',
  pinkPastel: '#FCE7F3',

  // Badges & Pills (Verified from Redesign assets)
  pillBlue: '#E0F2FE',
  pillBlueBorder: '#38BDF8',
  pillGreen: '#DCFCE7',
  pillGreenBorder: '#22C55E',
  pillYellow: '#FEF9C3',
  pillYellowBorder: '#FACC15',
  pillCoral: '#FEE2E2',
  pillCoralBorder: '#F87171',
  pillPurple: '#DDD6FE',
  pillPurpleBorder: '#A855F7',
  pillOrange: '#FED7AA',
  pillOrangeBorder: '#FB923C',

  // Text Hierarchy
  textPrimary: '#18181B',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  textLight: '#9CA3AF',
  textInverse: '#FFFFFF',
  subtext: '#6B7280',
  tint: '#EEF2FF',

  // Borders
  borderBlack: '#18181B',
  borderDark: '#18181B',
  borderLight: '#E5E7EB',
  borderMuted: '#D1D5DB',

  // Neutral Grays
  lightGray: '#F3F4F6',
  mediumGray: '#E5E7EB',
  darkGray: '#1F2937',

  // Legacy compat aliases
  primary: '#F5B731',
  secondary: '#38BDF8',
  accent: '#FF4B4B',
  background: '#FFFDF1',
  cardBackground: '#FFFFFF',
  text: '#18181B',
  border: '#18181B',
};

// Pop Palette (Maintained for backward compatibility and Pop Art tokens)
export const POP_PALETTE = {
  // Vibrant comic colors
  yellow: '#FFDE00',
  yellowDark: '#EAB308',
  yellowGold: '#F5B731',
  cyan: '#38BDF8',
  cyanLight: '#BAE6FD',
  cyanDark: '#0284C7',
  pink: '#FF4B4B',
  pinkLight: '#FCE7F3',
  pinkDark: '#DC2626',
  lime: '#4ADE80',
  limeNeon: '#22C55E',
  limeDark: '#16A34A',

  // Canvas & Structure
  canvasCream: '#FFFDF1',
  canvasCreamDark: '#F4EEDD',
  canvasDot: 'rgba(24, 24, 27, 0.08)',
  pureWhite: '#FFFFFF',
  inkBlack: '#18181B',
  darkTape: '#18181B',

  // Badges & Accents
  stanfordRed: '#991B1B',
  ssoYellow: '#FFDE00',
  purplePastel: '#DDD6FE',
  bluePastel: '#E0F2FE',
  grayMuted: '#6B7280',
  grayLight: '#F3F4F6',
  grayInput: '#F9FAFB',
};

export const FONTS = {
  xs: 11,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 28,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
};

export const BORDER_RADIUS = {
  xs: 4,
  sm: 6,
  md: 10,
  lg: 12,
  xl: 16,
  '2xl': 20,
  pill: 9999,
};

export const BORDERS = {
  hairline: 1,
  thin: 1.5,
  regular: 2,
  thick: 2.5,
  heavy: 3,
};

// Precise Neo-Brutalist Offset Shadows
export const BRUTAL_SHADOWS = {
  none: isWeb
    ? { boxShadow: 'none' }
    : {
        shadowColor: 'transparent',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0,
        shadowRadius: 0,
        elevation: 0,
      },
  xs: isWeb
    ? { boxShadow: '2px 2px 0px #18181B' }
    : {
        shadowColor: '#18181B',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 2,
      },
  sm: isWeb
    ? { boxShadow: '3px 3px 0px #18181B' }
    : {
        shadowColor: '#18181B',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 3,
      },
  md: isWeb
    ? { boxShadow: '4px 4px 0px #18181B' }
    : {
        shadowColor: '#18181B',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 4,
      },
  lg: isWeb
    ? { boxShadow: '5px 5px 0px #18181B' }
    : {
        shadowColor: '#18181B',
        shadowOffset: { width: 5, height: 5 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 6,
      },
  sticker: isWeb
    ? { boxShadow: '3px 3px 0px #18181B' }
    : {
        shadowColor: '#18181B',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 3,
      },
  card: isWeb
    ? { boxShadow: '4px 4px 0px #18181B' }
    : {
        shadowColor: '#18181B',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 4,
      },
  button: isWeb
    ? { boxShadow: '3px 3px 0px #18181B' }
    : {
        shadowColor: '#18181B',
        shadowOffset: { width: 3, height: 3 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 3,
      },
  modal: isWeb
    ? { boxShadow: '5px 5px 0px #18181B' }
    : {
        shadowColor: '#18181B',
        shadowOffset: { width: 5, height: 5 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 6,
      },
};

export const POP_SHADOWS = BRUTAL_SHADOWS;

// Typography System
export const TYPOGRAPHY = {
  // Display typography: bold brutalist headers
  displayHero: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#18181B',
    textTransform: 'uppercase',
  },
  displaySection: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: '#18181B',
  },
  displayCard: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.4,
    color: '#18181B',
  },

  // Body typography: clean, modern, readable
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    color: '#374151',
  },
  bodyMedium: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    color: '#18181B',
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    color: '#4B5563',
  },
  bodySmallMedium: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    color: '#18181B',
  },
  caption: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 0.4,
  },

  // Button typography: bold, tactile, uppercase
  button: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  buttonSmall: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // Developer code / doodle styling
  codeTag: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
};

// Button Size Constants
export const BUTTON_SIZES = {
  sm: {
    height: 36,
    paddingHorizontal: 12,
    fontSize: 12,
    iconSize: 14,
  },
  md: {
    height: 44,
    paddingHorizontal: 16,
    fontSize: 14,
    iconSize: 16,
  },
  lg: {
    height: 52,
    paddingHorizontal: 20,
    fontSize: 15,
    iconSize: 18,
  },
};

// Capsule & Tag Theme Presets
export const CAPSULE_THEMES = {
  blue: {
    bg: '#E0F2FE',
    border: '#38BDF8',
    text: '#0369A1',
  },
  green: {
    bg: '#DCFCE7',
    border: '#22C55E',
    text: '#15803D',
  },
  yellow: {
    bg: '#FEF9C3',
    border: '#FACC15',
    text: '#854D0E',
  },
  coral: {
    bg: '#FEE2E2',
    border: '#F87171',
    text: '#B91C1C',
  },
  purple: {
    bg: '#DDD6FE',
    border: '#A855F7',
    text: '#6D28D9',
  },
  orange: {
    bg: '#FED7AA',
    border: '#FB923C',
    text: '#C2410C',
  },
  dark: {
    bg: '#18181B',
    border: '#18181B',
    text: '#FFFFFF',
  },
  neutral: {
    bg: '#F3F4F6',
    border: '#18181B',
    text: '#18181B',
  },
};

// Global Shell Layout Constants
export const SHELL = {
  navHeight: 68,
  screenPaddingH: 16,
  headerHeight: 56,
  inputHeight: 52,
  cardPadding: 16,
  navActiveColor: '#18181B',
  navInactiveColor: '#9CA3AF',
  navActiveBg: '#F5B731',
  navActiveBorder: '#18181B',
  loadingBg: '#FFFDF1',
  loadingAccent: '#18181B',
};
