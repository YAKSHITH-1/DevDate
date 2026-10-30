import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import LandingBackgroundVideo from './LandingBackgroundVideo';
import OtpSuccessModal from '../components/OtpSuccessModal';
import DevDateLogo from '../components/DevDateLogo';
import { useApp } from '../context/AppContext';
import { forgotPasswordApi, resetPasswordApi } from '../utils/api';

/**
 * DevDate LandingScreen & Authentication System - Stage 7 High-Fidelity Redesign
 * 
 * Visual Specifications:
 * - Canvas: #FFFDF1
 * - Primary ink: #1A1A1A
 * - Brand yellow: #F5A623
 * - Supporting amber: #EBA83A
 * - Information tint: #EEF2FF
 * - Zero Unicode Emojis. 100% Dynamic database-driven data.
 */

// Preserved landing video asset - do NOT move, rename, or duplicate this file
const LANDING_VIDEO = require('../assets/landervideo.mp4');

// Authentic auth color tokens
const AUTH_THEME = {
  canvas: '#FFFDF1',
  ink: '#1A1A1A',
  yellow: '#F5A623',
  amber: '#EBA83A',
  tint: '#EEF2FF',
  tintBorder: '#E0E7FF',
  white: '#FFFFFF',
  cardBg: '#FFFFFF',
  border: '#E5E7EB',
  borderActive: '#F5A623',
  textMuted: '#6B7280',
  textSubtle: '#9CA3AF',
  green: '#16A34A',
  greenBg: '#DCFCE7',
  red: '#DC2626',
  redBg: '#FEE2E2',
};

/* ========================================================================= */
/* VECTOR ICONS (Zero Unicode Emojis, Pure React Native Vector Shapes)        */
/* ========================================================================= */



const BackArrowIcon = ({ color = AUTH_THEME.ink, size = 16 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: size * 0.65, height: 2, backgroundColor: color }} />
    <View
      style={{
        position: 'absolute',
        left: size * 0.1,
        width: size * 0.45,
        height: size * 0.45,
        borderLeftWidth: 2,
        borderTopWidth: 2,
        borderColor: color,
        transform: [{ rotate: '-45deg' }],
      }}
    />
  </View>
);

const RightArrowIcon = ({ color = AUTH_THEME.ink, size = 16 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: size * 0.65, height: 2, backgroundColor: color }} />
    <View
      style={{
        position: 'absolute',
        right: size * 0.1,
        width: size * 0.45,
        height: size * 0.45,
        borderRightWidth: 2,
        borderTopWidth: 2,
        borderColor: color,
        transform: [{ rotate: '45deg' }],
      }}
    />
  </View>
);

const MailIcon = ({ color = AUTH_THEME.textSubtle, size = 18 }) => (
  <View style={{ width: size, height: size * 0.72, borderWidth: 1.6, borderColor: color, borderRadius: 3, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
    <View style={{ width: size, height: 1.6, backgroundColor: color, position: 'absolute', top: 2, transform: [{ rotate: '25deg' }] }} />
    <View style={{ width: size, height: 1.6, backgroundColor: color, position: 'absolute', top: 2, transform: [{ rotate: '-25deg' }] }} />
  </View>
);

const LockIcon = ({ color = AUTH_THEME.textSubtle, size = 18 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: size * 0.52, height: size * 0.42, borderTopLeftRadius: size * 0.26, borderTopRightRadius: size * 0.26, borderWidth: 1.6, borderColor: color, borderBottomWidth: 0, marginBottom: -1 }} />
    <View style={{ width: size * 0.76, height: size * 0.52, backgroundColor: color, borderRadius: 2.5 }} />
  </View>
);

const UserIcon = ({ color = AUTH_THEME.textSubtle, size = 18 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: size * 0.45, height: size * 0.45, borderRadius: size * 0.225, borderWidth: 1.6, borderColor: color, marginBottom: 2 }} />
    <View style={{ width: size * 0.78, height: size * 0.38, borderTopLeftRadius: size * 0.38, borderTopRightRadius: size * 0.38, borderWidth: 1.6, borderColor: color }} />
  </View>
);

const KeyIcon = ({ color = AUTH_THEME.ink, size = 18 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center', transform: [{ rotate: '-45deg' }] }}>
    <View style={{ width: size * 0.45, height: size * 0.45, borderRadius: size * 0.225, borderWidth: 1.6, borderColor: color }} />
    <View style={{ width: size * 0.5, height: 2, backgroundColor: color, marginLeft: size * 0.3 }} />
    <View style={{ width: 2, height: size * 0.2, backgroundColor: color, position: 'absolute', right: 2, top: size * 0.4 }} />
  </View>
);

const EyeIcon = ({ isClosed = false, color = AUTH_THEME.textSubtle, size = 18 }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: size * 0.85, height: size * 0.52, borderRadius: size * 0.4, borderWidth: 1.6, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: size * 0.24, height: size * 0.24, borderRadius: size * 0.12, backgroundColor: color }} />
    </View>
    {isClosed && (
      <View style={{ position: 'absolute', width: size, height: 1.6, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
    )}
  </View>
);

const CheckCircleIcon = ({ checked = false, size = 16 }) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: checked ? AUTH_THEME.green : '#E5E7EB',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    {checked && (
      <View
        style={{
          width: size * 0.5,
          height: size * 0.3,
          borderLeftWidth: 1.8,
          borderBottomWidth: 1.8,
          borderColor: '#FFFFFF',
          transform: [{ rotate: '-45deg' }, { translateY: -1 }],
        }}
      />
    )}
  </View>
);

const CodeGlyph = ({ size = 20, color = AUTH_THEME.ink }) => (
  <Text style={{ fontSize: size * 0.7, fontWeight: '900', color, letterSpacing: -1 }}>{'<>'}</Text>
);

const TerminalGlyph = ({ size = 20, color = AUTH_THEME.ink }) => (
  <Text style={{ fontSize: size * 0.75, fontWeight: '900', color }}>{'>_'}</Text>
);

const PaletteGlyph = ({ size = 18, color = AUTH_THEME.ink }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.8, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: color, position: 'absolute', top: 3, left: 4 }} />
    <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: color, position: 'absolute', top: 3, right: 4 }} />
    <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: color, position: 'absolute', bottom: 4 }} />
  </View>
);

const RocketGlyph = ({ size = 18, color = AUTH_THEME.ink }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: size * 0.45, height: size * 0.7, borderTopLeftRadius: size * 0.3, borderTopRightRadius: size * 0.3, borderWidth: 1.6, borderColor: color }} />
    <View style={{ width: size * 0.7, height: 2, backgroundColor: color, position: 'absolute', bottom: 3 }} />
  </View>
);

/* ========================================================================= */
/* MAIN COMPONENT                                                            */
/* ========================================================================= */

export default function LandingScreen({ onGetStarted }) {
  const insets = useSafeAreaInsets();
  const { login, register, verifyEmail } = useApp();

  // Screen flow: 'landing' | 'login' | 'signup' | 'otp' | 'forgot_password' | 'reset_password'
  const [currentView, setCurrentView] = useState('landing');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Video background state & animation
  const videoFadeAnim = useRef(new Animated.Value(1)).current;

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Signup Form State
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('Frontend Engineer');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // OTP Form State
  const [verificationEmail, setVerificationEmail] = useState('');
  const [verificationName, setVerificationName] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpCountdown, setOtpCountdown] = useState(60);
  const otpInputRefs = useRef([]);
  const isVerifyingOtpRef = useRef(false);

  // Forgot & Reset Password Forms State
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [confirmResetPassword, setConfirmResetPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);

  const handleVideoLoad = () => {
    Animated.timing(videoFadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  // Live countdown timer for OTP resend (60-second cooldown preserved)
  useEffect(() => {
    let timer;
    if (currentView === 'otp' && otpCountdown > 0) {
      timer = setInterval(() => {
        setOtpCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [currentView, otpCountdown]);

  // Web: detect reset-password token from URL if user opened link from email
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const urlToken = searchParams.get('token');
        if (urlToken) {
          setResetToken(urlToken);
          setSuccessMessage('Recovery token loaded from URL. Enter your fresh password below.');
          setCurrentView('reset_password');
        }
      } catch {}
    }
  }, []);

  // Navigation handlers
  const handleOpenLogin = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setCurrentView('login');
  };

  const handleOpenSignup = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setCurrentView('signup');
  };

  const handleOpenForgotPassword = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setForgotEmail(loginEmail || signupEmail || '');
    setCurrentView('forgot_password');
  };

  const handleOpenResetPassword = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setCurrentView('reset_password');
  };

  const handleBack = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (currentView === 'otp') {
      setCurrentView(signupEmail ? 'signup' : 'login');
    } else if (currentView === 'forgot_password' || currentView === 'reset_password') {
      setCurrentView('login');
    } else {
      setCurrentView('landing');
    }
  };

  // Dynamic Password Validation (Backend-aligned: >= 8 chars, letter, number)
  const isLengthValid = signupPassword.length >= 8;
  const isNumberValid = /[0-9]/.test(signupPassword);
  const isAlphaValid = /[A-Za-z]/.test(signupPassword);
  const isPasswordValid = isLengthValid && isNumberValid && isAlphaValid;

  // Reset Password Validation (Backend-aligned: >= 8 chars, letter, number)
  const isResetLengthValid = resetPassword.length >= 8;
  const isResetLetterValid = /[A-Za-z]/.test(resetPassword);
  const isResetNumberValid = /[0-9]/.test(resetPassword);

  /* ========================================================================= */
  /* FORM SUBMISSIONS & API CALLS                                              */
  /* ========================================================================= */

  const handleLoginSubmit = async () => {
    if (isSubmitting) return;
    if (!loginEmail.trim() || !loginEmail.includes('@')) {
      setErrorMessage('Please enter a valid email address');
      return;
    }
    if (!loginPassword) {
      setErrorMessage('Please enter your password');
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const res = await login(loginEmail.trim().toLowerCase(), loginPassword);
      if (res.success) {
        if (onGetStarted) {
          onGetStarted();
        }
      } else {
        const isUnverified =
          res.status === 403 ||
          (res.error && res.error.toLowerCase().includes('verify'));
        if (isUnverified) {
          setVerificationEmail(loginEmail.trim().toLowerCase());
          setOtpDigits(['', '', '', '', '', '']);
          setOtpCountdown(60);
          setErrorMessage('Please verify your email address. Enter the 6-digit code sent to your inbox.');
          setCurrentView('otp');
        } else {
          setErrorMessage(res.error || 'Invalid credentials. Please try again.');
        }
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to log in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit = async () => {
    if (isSubmitting) return;
    if (!signupName.trim()) {
      setErrorMessage('Full name is required');
      return;
    }
    if (!signupEmail.trim() || !signupEmail.includes('@')) {
      setErrorMessage('Please enter a valid email address');
      return;
    }
    // Strict backend alignment: min 8 characters, letter and number required
    if (!isLengthValid) {
      setErrorMessage('Password must be at least 8 characters long');
      return;
    }
    if (!isAlphaValid) {
      setErrorMessage('Password must contain at least one letter');
      return;
    }
    if (!isNumberValid) {
      setErrorMessage('Password must contain at least one number');
      return;
    }
    if (!agreeTerms) {
      setErrorMessage('Please agree to the Terms of Service and Privacy Policy');
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const res = await register({
        name: signupName.trim(),
        email: signupEmail.trim().toLowerCase(),
        role: selectedRole,
        password: signupPassword,
      });

      if (res.success) {
        setVerificationEmail(signupEmail.trim().toLowerCase());
        setVerificationName(signupName.trim());
        setOtpDigits(['', '', '', '', '', '']);
        setOtpCountdown(60);
        setCurrentView('otp');
      } else {
        setErrorMessage(res.error || 'Registration failed. Please check your information.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to register. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpDigitChange = (value, index) => {
    const sanitized = value.replace(/[^0-9]/g, '');
    setErrorMessage(null);

    // Support pasting complete 6-digit code
    if (sanitized.length > 1) {
      const newDigits = [...otpDigits];
      const chars = sanitized.slice(0, 6).split('');
      chars.forEach((char, i) => {
        if (index + i < 6) {
          newDigits[index + i] = char;
        }
      });
      setOtpDigits(newDigits);
      const nextFocus = Math.min(index + chars.length, 5);
      if (otpInputRefs.current[nextFocus]) {
        otpInputRefs.current[nextFocus].focus();
      }
      if (newDigits.every((d) => d !== '')) {
        autoSubmitOtp(newDigits.join(''));
      }
      return;
    }

    const newDigits = [...otpDigits];
    newDigits[index] = sanitized.slice(-1);
    setOtpDigits(newDigits);

    if (sanitized && index < 5 && otpInputRefs.current[index + 1]) {
      otpInputRefs.current[index + 1].focus();
    }

    if (newDigits.every((d) => d !== '') && sanitized) {
      autoSubmitOtp(newDigits.join(''));
    }
  };

  const handleOtpKeyPress = (e, index) => {
    if (e.nativeEvent?.key === 'Backspace' && !otpDigits[index] && index > 0 && otpInputRefs.current[index - 1]) {
      otpInputRefs.current[index - 1].focus();
    }
  };

  const submitOtpVerification = async (explicitCode = null) => {
    if (isVerifyingOtpRef.current) return;
    const otpCode = explicitCode || otpDigits.join('');
    if (otpCode.length !== 6) {
      setErrorMessage('Please enter all 6 digits of the verification code');
      return;
    }
    const targetEmail = verificationEmail || signupEmail || loginEmail;
    if (!targetEmail) {
      setErrorMessage('Email address missing. Please return to login.');
      return;
    }

    isVerifyingOtpRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await verifyEmail(targetEmail, otpCode);
      if (res.success) {
        setShowSuccessModal(true);
      } else {
        setErrorMessage(res.error || 'Invalid or expired verification code');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Verification request failed. Please try again.');
    } finally {
      setIsSubmitting(false);
      isVerifyingOtpRef.current = false;
    }
  };

  const autoSubmitOtp = (code) => {
    submitOtpVerification(code);
  };

  const handleVerifyOtp = () => {
    submitOtpVerification();
  };

  const handleResendOtp = async () => {
    if (otpCountdown > 0 || isSubmitting) return;
    const targetEmail = verificationEmail || signupEmail || loginEmail;
    if (!targetEmail) {
      setErrorMessage('Email address missing. Please return to signup.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await register({
        name: verificationName || signupName || 'DevDate Builder',
        email: targetEmail,
        role: selectedRole,
        password: signupPassword || 'DevDate2026!',
      });
      if (res.success) {
        setOtpDigits(['', '', '', '', '', '']);
        setOtpCountdown(60);
        setSuccessMessage('A fresh verification code has been dispatched to your email.');
      } else {
        setErrorMessage(res.error || 'Failed to resend code');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to resend code');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpSuccessModalDone = () => {
    setShowSuccessModal(false);
    if (onGetStarted) {
      onGetStarted();
    }
  };

  const handleForgotPasswordSubmit = async () => {
    if (isSubmitting) return;
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setErrorMessage('Please enter a valid registered email address');
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const res = await forgotPasswordApi(forgotEmail.trim().toLowerCase());
      if (res.success) {
        setSuccessMessage('Reset instructions dispatched! Check your email for your recovery token.');
        setCurrentView('reset_password');
      } else {
        setErrorMessage(res.error || 'Unable to process recovery request.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Recovery request failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async () => {
    if (isSubmitting) return;
    if (!resetToken.trim()) {
      setErrorMessage('Please enter the recovery token from your email');
      return;
    }
    if (!isResetLengthValid) {
      setErrorMessage('New password must be at least 8 characters long');
      return;
    }
    if (!isResetLetterValid) {
      setErrorMessage('Password must contain at least one letter');
      return;
    }
    if (!isResetNumberValid) {
      setErrorMessage('Password must contain at least one number');
      return;
    }
    if (resetPassword !== confirmResetPassword) {
      setErrorMessage('Passwords do not match. Please verify both fields.');
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const res = await resetPasswordApi({
        token: resetToken.trim(),
        password: resetPassword,
      });

      if (res.success) {
        if (forgotEmail) {
          setLoginEmail(forgotEmail);
        }
        setLoginPassword(resetPassword);
        setSuccessMessage('Password successfully updated! Please log in with your new credentials.');
        setCurrentView('login');
      } else {
        setErrorMessage(res.error || 'Invalid or expired recovery token.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Reset password failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ========================================================================= */
  /* 1. LANDING VIEW (Preserved Looping Video Background)                     */
  /* ========================================================================= */
  if (currentView === 'landing') {
    return (
      <View style={[styles.container, { backgroundColor: '#0B0C10' }]}>
        <Animated.View style={[styles.videoBgContainer, { opacity: videoFadeAnim }]}>
          <LandingBackgroundVideo
            source={LANDING_VIDEO}
            style={styles.videoBg}
            isActive={currentView === 'landing'}
            onLoad={handleVideoLoad}
          />
          <View style={styles.videoOverlay} />
        </Animated.View>

        <View
          style={[
            styles.landingCtaContainer,
            {
              paddingBottom: Math.max(insets.bottom + 16, 36),
              paddingLeft: Math.max(insets.left + 24, 24),
              paddingRight: Math.max(insets.right + 24, 24),
            },
          ]}
        >
          <View style={styles.actionButtonsWrap}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleOpenSignup}
              style={styles.primaryLandingBtn}
              accessibilityRole="button"
              accessibilityLabel="Get Started"
            >
              <Text style={styles.primaryLandingBtnText}>GET STARTED</Text>
              <RightArrowIcon color={AUTH_THEME.ink} size={16} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpenLogin}
              style={styles.secondaryLandingBtn}
              accessibilityRole="button"
              accessibilityLabel="I already have an account"
            >
              <Text style={styles.secondaryLandingBtnText}>
                I ALREADY HAVE AN ACCOUNT
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  /* ========================================================================= */
  /* 2. AUTH HEADER BAR (Universal High-Fidelity Header)                       */
  /* ========================================================================= */
  const renderTopBar = () => (
    <View style={styles.topBar}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handleBack}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <BackArrowIcon color={AUTH_THEME.ink} size={16} />
      </TouchableOpacity>

      <View style={styles.brandCenter}>
        <DevDateLogo size={28} borderRadius={8} style={{ marginRight: 8 }} />
        <Text style={styles.brandText}>DevDate</Text>
      </View>

      {currentView === 'otp' ? (
        <View style={styles.stepBadge}>
          <Text style={styles.stepBadgeText}>Step 2 of 3</Text>
        </View>
      ) : (
        <View style={{ width: 44 }} />
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: AUTH_THEME.canvas }]}>
      <SafeAreaView style={styles.safeAreaContainer} edges={['top', 'bottom', 'left', 'right']}>
        {renderTopBar()}

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoid}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Feedback Notifications */}
            {errorMessage && (
              <View style={styles.errorBox}>
                <View style={styles.errorDot} />
                <Text style={styles.errorBoxText}>{errorMessage}</Text>
              </View>
            )}

            {successMessage && (
              <View style={styles.successBox}>
                <View style={styles.successDot} />
                <Text style={styles.successBoxText}>{successMessage}</Text>
              </View>
            )}

            {/* ============================================================== */}
            {/* SCREEN 1: LOGIN (devd/assets/Redesigned-UI/auth/DevDate - Login@2x.png) */}
            {/* ============================================================== */}
            {currentView === 'login' && (
              <View style={styles.authViewContainer}>
                {/* Banner Callout Card */}
                <View style={styles.authBanner}>
                  <View style={styles.bannerIconSquare}>
                    <CodeGlyph size={18} color={AUTH_THEME.ink} />
                  </View>
                  <View style={styles.bannerTextCol}>
                    <View style={styles.bannerPill}>
                      <Text style={styles.bannerPillText}>DEVDATE AUTH</Text>
                    </View>
                    <Text style={styles.bannerPromptText}>Ready for your next build?</Text>
                  </View>
                </View>

                {/* Title & Subtitle */}
                <Text style={styles.authHeadline}>Welcome back</Text>
                <Text style={styles.authSubtitle}>Log in to connect with your next co-builder.</Text>

                {/* Form Fields */}
                <View style={styles.formSection}>
                  <Text style={styles.fieldLabel}>Email Address</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <MailIcon color={AUTH_THEME.textSubtle} size={18} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={loginEmail}
                      onChangeText={(t) => {
                        setLoginEmail(t);
                        setErrorMessage(null);
                      }}
                      placeholder="alex@builder.dev"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>

                  <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Password</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <LockIcon color={AUTH_THEME.textSubtle} size={18} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={loginPassword}
                      onChangeText={(t) => {
                        setLoginPassword(t);
                        setErrorMessage(null);
                      }}
                      placeholder="************"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                      secureTextEntry={!showLoginPassword}
                    />
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setShowLoginPassword(!showLoginPassword)}
                      style={styles.passwordToggleBtn}
                    >
                      <EyeIcon isClosed={!showLoginPassword} color={AUTH_THEME.textSubtle} size={18} />
                    </TouchableOpacity>
                  </View>

                  {/* Options Row: Forgot Password Link */}
                  <View style={styles.optionsRow}>
                    <TouchableOpacity activeOpacity={0.7} onPress={handleOpenForgotPassword}>
                      <Text style={styles.forgotPasswordLink}>Forgot Password?</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Primary Submit Button */}
                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={handleLoginSubmit}
                    disabled={isSubmitting}
                    style={[styles.primaryPillBtn, isSubmitting && { opacity: 0.8 }]}
                    accessibilityRole="button"
                    accessibilityLabel="Log In"
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={AUTH_THEME.ink} size="small" />
                    ) : (
                      <>
                        <Text style={styles.primaryPillBtnText}>Log In</Text>
                        <RightArrowIcon color={AUTH_THEME.ink} size={16} />
                      </>
                    )}
                  </TouchableOpacity>

                  {/* Switch to Signup Link */}
                  <View style={styles.bottomNavRow}>
                    <Text style={styles.bottomNavMuted}>Don't have an account? </Text>
                    <TouchableOpacity activeOpacity={0.7} onPress={handleOpenSignup}>
                      <Text style={styles.bottomNavAction}>Sign Up</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* ============================================================== */}
            {/* SCREEN 2: SIGN UP (devd/assets/Redesigned-UI/auth/DevDate - Sign Up@2x.png) */}
            {/* ============================================================== */}
            {currentView === 'signup' && (
              <View style={styles.authViewContainer}>
                {/* Pill Badge */}
                <View style={styles.matchmakingPill}>
                  <Text style={styles.matchmakingPillText}>Developer & Founder Matchmaking</Text>
                </View>

                {/* Title & Subtitle */}
                <Text style={styles.authHeadline}>Create your account</Text>
                <Text style={styles.authSubtitle}>
                  Join a community of developers,designers, and founders building together.
                </Text>

                {/* Form Fields */}
                <View style={styles.formSection}>
                  <Text style={styles.fieldLabel}>Full Name</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <UserIcon color={AUTH_THEME.textSubtle} size={18} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={signupName}
                      onChangeText={(t) => {
                        setSignupName(t);
                        setErrorMessage(null);
                      }}
                      placeholder="Elena Rostova"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                    />
                  </View>

                  <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Email Address</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <MailIcon color={AUTH_THEME.textSubtle} size={18} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={signupEmail}
                      onChangeText={(t) => {
                        setSignupEmail(t);
                        setErrorMessage(null);
                      }}
                      placeholder="elena@designcraft.io"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>

                  <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Password</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <LockIcon color={AUTH_THEME.textSubtle} size={18} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={signupPassword}
                      onChangeText={(t) => {
                        setSignupPassword(t);
                        setErrorMessage(null);
                      }}
                      placeholder="************"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                      secureTextEntry={!showSignupPassword}
                    />
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setShowSignupPassword(!showSignupPassword)}
                      style={styles.passwordToggleBtn}
                    >
                      <EyeIcon isClosed={!showSignupPassword} color={AUTH_THEME.textSubtle} size={18} />
                    </TouchableOpacity>
                  </View>

                  {/* Password Checklist (Dynamic validation) */}
                  <View style={styles.passwordChecklist}>
                    <View style={styles.checkItemRow}>
                      <CheckCircleIcon checked={isLengthValid} size={16} />
                      <Text style={[styles.checkItemText, isLengthValid && styles.checkItemTextActive]}>
                        At least 8 characters
                      </Text>
                    </View>
                    <View style={styles.checkItemRow}>
                      <CheckCircleIcon checked={isNumberValid} size={16} />
                      <Text style={[styles.checkItemText, isNumberValid && styles.checkItemTextActive]}>
                        Contains at least one number
                      </Text>
                    </View>
                  </View>

                  {/* Primary Role Selector (2x2 Grid) */}
                  <View style={styles.roleSectionWrap}>
                    <Text style={styles.fieldLabel}>Primary Role</Text>
                    <Text style={styles.roleSubtext}>Choose what best describes your primary skill</Text>

                    <View style={styles.roleGrid2x2}>
                      {[
                        {
                          id: 'Frontend Engineer',
                          title: 'Frontend Engineer',
                          subtitle: 'React, Vue, TS',
                          renderIcon: () => (
                            <View style={[styles.roleIconCircle, { backgroundColor: '#FEF3C7' }]}>
                              <CodeGlyph size={16} color={AUTH_THEME.ink} />
                            </View>
                          ),
                        },
                        {
                          id: 'Backend & Systems',
                          title: 'Backend & Systems',
                          subtitle: 'Go, Rust, Node',
                          renderIcon: () => (
                            <View style={[styles.roleIconCircle, { backgroundColor: '#EEF2FF' }]}>
                              <TerminalGlyph size={16} color="#4F46E5" />
                            </View>
                          ),
                        },
                        {
                          id: 'UI/UX Designer',
                          title: 'UI/UX Designer',
                          subtitle: 'Figma, Systems',
                          renderIcon: () => (
                            <View style={[styles.roleIconCircle, { backgroundColor: '#DCFCE7' }]}>
                              <PaletteGlyph size={16} color="#059669" />
                            </View>
                          ),
                        },
                        {
                          id: 'Full Stack / Founder',
                          title: 'Full Stack / Founder',
                          subtitle: '0 to 1 Builder',
                          renderIcon: () => (
                            <View style={[styles.roleIconCircle, { backgroundColor: '#F3E8FF' }]}>
                              <RocketGlyph size={16} color="#7C3AED" />
                            </View>
                          ),
                        },
                      ].map((item) => {
                        const isSelected = selectedRole === item.id;
                        return (
                          <TouchableOpacity
                            key={item.id}
                            activeOpacity={0.85}
                            onPress={() => setSelectedRole(item.id)}
                            style={[
                              styles.roleCard,
                              isSelected && styles.roleCardSelected,
                            ]}
                          >
                            <View style={styles.roleCardHeader}>
                              {item.renderIcon()}
                              {isSelected && (
                                <View style={styles.roleCheckedCircle}>
                                  <View style={styles.roleCheckmarkStem} />
                                </View>
                              )}
                            </View>
                            <Text style={styles.roleCardTitle} numberOfLines={1}>{item.title}</Text>
                            <Text style={styles.roleCardSubtitle} numberOfLines={1}>{item.subtitle}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* Terms & Conditions Checkbox */}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setAgreeTerms(!agreeTerms)}
                    style={styles.termsRow}
                  >
                    <View style={[styles.termsCheckbox, agreeTerms && styles.termsCheckboxActive]}>
                      {agreeTerms && (
                        <View style={styles.termsCheckmark} />
                      )}
                    </View>
                    <Text style={styles.termsText}>
                      I agree to the <Text style={styles.termsBold}>Terms of Service</Text> and <Text style={styles.termsBold}>Privacy Policy</Text>, and to uphold community collaboration standards.
                    </Text>
                  </TouchableOpacity>

                  {/* Submit Button */}
                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={handleSignupSubmit}
                    disabled={isSubmitting}
                    style={[styles.primaryPillBtn, isSubmitting && { opacity: 0.8 }]}
                    accessibilityRole="button"
                    accessibilityLabel="Create Account"
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={AUTH_THEME.ink} size="small" />
                    ) : (
                      <>
                        <Text style={styles.primaryPillBtnText}>Create Account</Text>
                        <RightArrowIcon color={AUTH_THEME.ink} size={16} />
                      </>
                    )}
                  </TouchableOpacity>

                  {/* Switch to Login Link */}
                  <View style={styles.bottomNavRow}>
                    <Text style={styles.bottomNavMuted}>Already have an account? </Text>
                    <TouchableOpacity activeOpacity={0.7} onPress={handleOpenLogin}>
                      <Text style={styles.bottomNavAction}>Log In</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* ============================================================== */}
            {/* SCREEN 3: OTP VERIFICATION (devd/assets/Redesigned-UI/auth/DevDate - OTP Verification@2x.png) */}
            {/* ============================================================== */}
            {currentView === 'otp' && (
              <View style={styles.authViewContainer}>
                {/* Hero Icon */}
                <View style={styles.otpHeroSquircle}>
                  <View style={styles.otpInnerSquircle}>
                    <MailIcon color={AUTH_THEME.ink} size={28} />
                  </View>
                </View>

                {/* Title & Dynamic Email Badge */}
                <Text style={styles.authHeadlineCentered}>Verify your email</Text>
                <Text style={styles.authSubtitleCentered}>We sent a 6-digit verification code to</Text>

                <View style={styles.otpEmailBadge}>
                  <Text style={styles.otpEmailBadgeAt}>@</Text>
                  <Text style={styles.otpEmailBadgeText} numberOfLines={1}>
                    {verificationEmail || signupEmail || loginEmail || 'your email'}
                  </Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setCurrentView(signupEmail ? 'signup' : 'login')}
                  style={styles.changeEmailRow}
                >
                  <Text style={styles.changeEmailText}>Change email address</Text>
                  <Text style={styles.changeEmailPencil}>Edit</Text>
                </TouchableOpacity>

                {/* Elevated Input Card */}
                <View style={styles.otpCard}>
                  <View style={styles.otpCardHeader}>
                    <Text style={styles.otpCardLabel}>ENTER 6-DIGIT CODE</Text>
                    <View style={styles.enteredPill}>
                      <KeyIcon color={AUTH_THEME.ink} size={12} />
                      <Text style={styles.enteredPillText}>
                        {otpDigits.filter((d) => d !== '').length} of 6 entered
                      </Text>
                    </View>
                  </View>

                  {/* 6 Digit Cells */}
                  <View style={styles.otpCellsRow}>
                    {otpDigits.map((digit, idx) => {
                      const isFilled = Boolean(digit);
                      const isCurrent =
                        otpDigits.findIndex((d) => !d) === idx || (idx === 5 && isFilled);
                      return (
                        <View
                          key={idx}
                          style={[
                            styles.otpCell,
                            (isFilled || isCurrent) && styles.otpCellActive,
                          ]}
                        >
                          <TextInput
                            ref={(el) => (otpInputRefs.current[idx] = el)}
                            style={[
                              styles.otpCellInput,
                              isFilled && styles.otpCellInputFilled,
                            ]}
                            value={digit}
                            onChangeText={(val) => handleOtpDigitChange(val, idx)}
                            onKeyPress={(e) => handleOtpKeyPress(e, idx)}
                            maxLength={1}
                            keyboardType="numeric"
                            textAlign="center"
                            placeholder={isFilled ? '' : '-'}
                            placeholderTextColor={AUTH_THEME.textSubtle}
                          />
                        </View>
                      );
                    })}
                  </View>

                  {/* Card Footer: Expiry info & Spam check */}
                  <View style={styles.otpCardFooter}>
                    <Text style={styles.otpExpiryText}>
                      Expires in 15 minutes
                    </Text>
                    <Text style={styles.otpSpamText}>Spam folder?</Text>
                  </View>
                </View>

                {/* Resend Cooldown Section */}
                <View style={styles.resendCenterRow}>
                  <Text style={styles.didntGetText}>Didn't get the email?</Text>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleResendOtp}
                    disabled={otpCountdown > 0 || isSubmitting}
                    style={[
                      styles.resendBadgeBtn,
                      (otpCountdown > 0 || isSubmitting) && { opacity: 0.75 },
                    ]}
                  >
                    <Text style={styles.resendBadgeText}>
                      {otpCountdown > 0 ? `Resend in 0:${otpCountdown < 10 ? '0' : ''}${otpCountdown}` : 'Resend Code'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Verify Button */}
                <TouchableOpacity
                  activeOpacity={0.88}
                  onPress={handleVerifyOtp}
                  disabled={isSubmitting}
                  style={[styles.primaryPillBtn, { marginTop: 24 }, isSubmitting && { opacity: 0.8 }]}
                  accessibilityRole="button"
                  accessibilityLabel="Verify and Continue"
                >
                  {isSubmitting ? (
                    <ActivityIndicator color={AUTH_THEME.ink} size="small" />
                  ) : (
                    <>
                      <Text style={styles.primaryPillBtnText}>Verify & Continue</Text>
                      <RightArrowIcon color={AUTH_THEME.ink} size={16} />
                    </>
                  )}
                </TouchableOpacity>

                {/* Security Footer Note */}
                <View style={styles.securityAuditFooter}>
                  <View style={styles.securityLockRow}>
                    <LockIcon color={AUTH_THEME.green} size={13} />
                    <Text style={styles.securityLockText}>256-bit encrypted authentication</Text>
                  </View>
                  <View style={styles.securityDivider} />
                  <Text style={styles.protocolText}>{'<> DevDate Security Protocol'}</Text>
                </View>
              </View>
            )}

            {/* ============================================================== */}
            {/* SCREEN 4: FORGOT PASSWORD (devd/assets/Redesigned-UI/Others/DevDate - Forgot Password@2x.png) */}
            {/* ============================================================== */}
            {currentView === 'forgot_password' && (
              <View style={styles.authViewContainer}>
                {/* Hero Badge */}
                <View style={styles.forgotHeroCircle}>
                  <KeyIcon color={AUTH_THEME.ink} size={28} />
                  <View style={styles.forgotGreenDot} />
                </View>

                {/* Titles */}
                <Text style={styles.authHeadline}>Forgot password?</Text>
                <Text style={styles.authSubtitle}>
                  Enter your registered email address and we'll send you a verification link or recovery code to reset your password.
                </Text>

                {/* Card Container */}
                <View style={styles.forgotCard}>
                  <View style={styles.forgotLabelRow}>
                    <Text style={styles.fieldLabel}>Email Address</Text>
                    <Text style={styles.forgotHint}>Work or personal</Text>
                  </View>

                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <MailIcon color={AUTH_THEME.textSubtle} size={18} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={forgotEmail}
                      onChangeText={(t) => {
                        setForgotEmail(t);
                        setErrorMessage(null);
                      }}
                      placeholder="alex@builder.dev"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>

                  <Text style={styles.forgotHelperNote}>
                    Connected to your GitHub or DevDate builder profile.
                  </Text>

                  {/* Send Button */}
                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={handleForgotPasswordSubmit}
                    disabled={isSubmitting}
                    style={[styles.primaryPillBtn, { marginTop: 16 }, isSubmitting && { opacity: 0.8 }]}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={AUTH_THEME.ink} size="small" />
                    ) : (
                      <>
                        <Text style={styles.primaryPillBtnText}>Send Reset Instructions</Text>
                        <RightArrowIcon color={AUTH_THEME.ink} size={16} />
                      </>
                    )}
                  </TouchableOpacity>
                </View>

                {/* Security Timeline Box */}
                <View style={styles.securityTimelineCard}>
                  <View style={styles.timelineHeader}>
                    
                    <Text style={styles.timelineTitle}>Security Timeline</Text>
                  </View>
                  <Text style={styles.timelineDesc}>
                    Reset links expire in 15 minutes. Check spam or junk folders if not received within a minute.
                  </Text>
                </View>

                {/* Return link */}
                <View style={styles.bottomNavRow}>
                  <Text style={styles.bottomNavMuted}>Remember your password? </Text>
                  <TouchableOpacity activeOpacity={0.7} onPress={handleOpenLogin}>
                    <Text style={styles.bottomNavAction}>Log In</Text>
                  </TouchableOpacity>
                </View>

                {/* Footer Protected badge */}
                <View style={styles.bottomVerifiedWrap}>
                  <Text style={styles.bottomVerifiedText}>Protected by DevDate Security & Auth</Text>
                  <Text style={styles.bottomVersionText}>v2.4.0 | END-TO-END VERIFIED</Text>
                </View>
              </View>
            )}

            {/* ============================================================== */}
            {/* SCREEN 5: RESET PASSWORD (devd/assets/Redesigned-UI/Others/DevDate - Reset Password@2x.png) */}
            {/* ============================================================== */}
            {currentView === 'reset_password' && (
              <View style={styles.authViewContainer}>
                {/* Top Callout Box */}
                <View style={styles.resetCalloutBox}>
                  <View style={styles.resetCalloutIcon}>
                    <KeyIcon color={AUTH_THEME.ink} size={20} />
                  </View>
                  <View style={styles.resetCalloutCol}>
                    <Text style={styles.resetCalloutTitle}>Set new password</Text>
                    <Text style={styles.resetCalloutDesc}>
                      Create a strong new password for {forgotEmail || 'your account'}. Ensure it meets all security requirements below.
                    </Text>
                  </View>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                  <View style={styles.tokenLabelRow}>
                    <Text style={styles.fieldLabel}>Recovery Token / Code</Text>
                    <View style={styles.verifiedTokenBadge}>
                      <Text style={styles.verifiedTokenText}>Verified</Text>
                    </View>
                  </View>

                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <KeyIcon color={AUTH_THEME.ink} size={16} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={resetToken}
                      onChangeText={(t) => {
                        setResetToken(t);
                        setErrorMessage(null);
                      }}
                      placeholder="DEV-8942-X"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                      autoCapitalize="none"
                    />
                  </View>

                  <Text style={[styles.fieldLabel, { marginTop: 16 }]}>New Password</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <LockIcon color={AUTH_THEME.textSubtle} size={18} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={resetPassword}
                      onChangeText={(t) => {
                        setResetPassword(t);
                        setErrorMessage(null);
                      }}
                      placeholder="************"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                      secureTextEntry={!showResetPassword}
                    />
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setShowResetPassword(!showResetPassword)}
                      style={styles.passwordToggleBtn}
                    >
                      <EyeIcon isClosed={!showResetPassword} color={AUTH_THEME.textSubtle} size={18} />
                    </TouchableOpacity>
                  </View>

                  {/* Password Requirements Checklist */}
                  <View style={styles.passwordChecklist}>
                    <View style={styles.checkItemRow}>
                      <CheckCircleIcon checked={isResetLengthValid} size={16} />
                      <Text style={[styles.checkItemText, isResetLengthValid && styles.checkItemTextActive]}>
                        At least 8 characters
                      </Text>
                    </View>
                    <View style={styles.checkItemRow}>
                      <CheckCircleIcon checked={isResetLetterValid} size={16} />
                      <Text style={[styles.checkItemText, isResetLetterValid && styles.checkItemTextActive]}>
                        Contains at least one letter
                      </Text>
                    </View>
                    <View style={styles.checkItemRow}>
                      <CheckCircleIcon checked={isResetNumberValid} size={16} />
                      <Text style={[styles.checkItemText, isResetNumberValid && styles.checkItemTextActive]}>
                        Contains at least one number
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Confirm New Password</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputIconWrap}>
                      <LockIcon color={AUTH_THEME.textSubtle} size={18} />
                    </View>
                    <TextInput
                      style={styles.textInputField}
                      value={confirmResetPassword}
                      onChangeText={(t) => {
                        setConfirmResetPassword(t);
                        setErrorMessage(null);
                      }}
                      placeholder="************"
                      placeholderTextColor={AUTH_THEME.textSubtle}
                      secureTextEntry={!showResetPassword}
                    />
                    {confirmResetPassword.length >= 8 && confirmResetPassword === resetPassword && (
                      <View style={styles.passwordToggleBtn}>
                        <CheckCircleIcon checked size={18} />
                      </View>
                    )}
                  </View>

                  {confirmResetPassword.length >= 8 && confirmResetPassword === resetPassword && (
                    <Text style={styles.matchSuccessText}>Passwords match successfully</Text>
                  )}

                  {/* Reset Password Button */}
                  <TouchableOpacity
                    activeOpacity={0.88}
                    onPress={handleResetPasswordSubmit}
                    disabled={isSubmitting}
                    style={[styles.primaryPillBtn, { marginTop: 20 }, isSubmitting && { opacity: 0.8 }]}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color={AUTH_THEME.ink} size="small" />
                    ) : (
                      <>
                        <Text style={styles.primaryPillBtnText}>Reset Password</Text>
                        <RightArrowIcon color={AUTH_THEME.ink} size={16} />
                      </>
                    )}
                  </TouchableOpacity>

                  {/* Return to Log In Link */}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleOpenLogin}
                    style={styles.returnLoginBtn}
                  >
                    <Text style={styles.returnLoginBtnText}>{'<- Return to Log In'}</Text>
                  </TouchableOpacity>

                  {/* Security Footer Pill */}
                  <View style={styles.securityPillRow}>
                    <LockIcon color={AUTH_THEME.textSubtle} size={13} />
                    <Text style={styles.securityPillText}>256-bit encrypted credential sync</Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Dynamic OTP Success Modal */}
        {showSuccessModal && (
          <OtpSuccessModal
            visible={showSuccessModal}
            onClose={handleOtpSuccessModalDone}
            onProceed={handleOtpSuccessModalDone}
            email={verificationEmail || signupEmail || loginEmail}
            primaryButtonText="Proceed ->"
          />
        )}
      </SafeAreaView>
    </View>
  );
}

/* ========================================================================= */
/* STYLES - Exact Alignment with Redesigned Authentication Images            */
/* ========================================================================= */

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AUTH_THEME.canvas,
  },
  safeAreaContainer: {
    flex: 1,
    backgroundColor: AUTH_THEME.canvas,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },

  // ========= VIDEO BACKGROUND (LANDING) =========
  videoBgContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  videoBg: {
    width: SCREEN_W,
    height: SCREEN_H,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  landingCtaContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    zIndex: 10,
  },
  actionButtonsWrap: {
    width: '100%',
    gap: 12,
  },
  primaryLandingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: AUTH_THEME.yellow,
    borderRadius: 28,
    height: 56,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryLandingBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: AUTH_THEME.ink,
    letterSpacing: 0.5,
  },
  secondaryLandingBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    borderRadius: 28,
    height: 52,
    width: '100%',
  },
  secondaryLandingBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },

  // ========= UNIVERSAL TOP BAR =========
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: AUTH_THEME.white,
    borderWidth: 1,
    borderColor: AUTH_THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  brandCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoCircle: {
    backgroundColor: AUTH_THEME.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlyph: {
    color: AUTH_THEME.ink,
    fontWeight: '900',
    letterSpacing: -1,
  },
  brandText: {
    fontSize: 18,
    fontWeight: '700',
    color: AUTH_THEME.ink,
    letterSpacing: -0.3,
  },
  stepBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  stepBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#92400E',
  },

  // ========= AUTH VIEW CONTENT =========
  authViewContainer: {
    paddingTop: 12,
  },
  authBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AUTH_THEME.tint,
    borderWidth: 1,
    borderColor: AUTH_THEME.tintBorder,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
    gap: 12,
  },
  bannerIconSquare: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: AUTH_THEME.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerPill: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  bannerPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#4338CA',
    letterSpacing: 0.5,
  },
  bannerPromptText: {
    fontSize: 13,
    fontWeight: '600',
    color: AUTH_THEME.ink,
  },
  authHeadline: {
    fontSize: 30,
    fontWeight: '700',
    color: AUTH_THEME.ink,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  authSubtitle: {
    fontSize: 14.5,
    lineHeight: 21,
    color: AUTH_THEME.textMuted,
    marginBottom: 24,
  },
  authHeadlineCentered: {
    fontSize: 26,
    fontWeight: '700',
    color: AUTH_THEME.ink,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  authSubtitleCentered: {
    fontSize: 14.5,
    color: AUTH_THEME.textMuted,
    textAlign: 'center',
    marginBottom: 12,
  },

  // ========= FORM FIELDS =========
  formSection: {
    width: '100%',
  },
  fieldLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: AUTH_THEME.ink,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AUTH_THEME.white,
    borderWidth: 1,
    borderColor: AUTH_THEME.border,
    borderRadius: 14,
    height: 52,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  inputIconWrap: {
    marginRight: 10,
  },
  textInputField: {
    flex: 1,
    fontSize: 15,
    color: AUTH_THEME.ink,
    paddingVertical: 0,
  },
  passwordToggleBtn: {
    padding: 6,
  },

  // ========= LOGIN SPECIFICS =========
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 14,
    marginBottom: 24,
  },
  forgotPasswordLink: {
    fontSize: 13,
    color: AUTH_THEME.textMuted,
    fontWeight: '500',
  },

  // ========= BUTTONS & LINKS =========
  primaryPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: AUTH_THEME.yellow,
    borderRadius: 28,
    height: 54,
    width: '100%',
    shadowColor: AUTH_THEME.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryPillBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: AUTH_THEME.ink,
    letterSpacing: 0.2,
  },
  bottomNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  bottomNavMuted: {
    fontSize: 14,
    color: AUTH_THEME.textMuted,
  },
  bottomNavAction: {
    fontSize: 14,
    fontWeight: '700',
    color: AUTH_THEME.ink,
    textDecorationLine: 'underline',
  },

  // ========= SIGN UP SPECIFICS =========
  matchmakingPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  matchmakingPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  passwordChecklist: {
    marginTop: 10,
    gap: 6,
  },
  checkItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkItemText: {
    fontSize: 12.5,
    color: AUTH_THEME.textSubtle,
  },
  checkItemTextActive: {
    color: AUTH_THEME.green,
    fontWeight: '500',
  },
  roleSectionWrap: {
    marginTop: 20,
    marginBottom: 16,
  },
  roleSubtext: {
    fontSize: 12.5,
    color: AUTH_THEME.textMuted,
    marginBottom: 12,
  },
  roleGrid2x2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  roleCard: {
    width: (SCREEN_W - 60) / 2,
    backgroundColor: AUTH_THEME.white,
    borderWidth: 1,
    borderColor: AUTH_THEME.border,
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  roleCardSelected: {
    borderColor: AUTH_THEME.yellow,
    borderWidth: 2,
    backgroundColor: '#FFFDF7',
  },
  roleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  roleIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleCheckedCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#78350F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleCheckmarkStem: {
    width: 8,
    height: 4.5,
    borderLeftWidth: 1.8,
    borderBottomWidth: 1.8,
    borderColor: '#FFFFFF',
    transform: [{ rotate: '-45deg' }, { translateY: -0.5 }],
  },
  roleCardTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: AUTH_THEME.ink,
    marginBottom: 2,
  },
  roleCardSubtitle: {
    fontSize: 11.5,
    color: AUTH_THEME.textSubtle,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 14,
  },
  termsCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: AUTH_THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  termsCheckboxActive: {
    backgroundColor: '#78350F',
    borderColor: '#78350F',
  },
  termsCheckmark: {
    width: 8,
    height: 4.5,
    borderLeftWidth: 1.8,
    borderBottomWidth: 1.8,
    borderColor: '#FFFFFF',
    transform: [{ rotate: '-45deg' }, { translateY: -0.5 }],
  },
  termsText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: AUTH_THEME.textMuted,
  },
  termsBold: {
    fontWeight: '700',
    color: AUTH_THEME.ink,
  },

  // ========= OTP SPECIFICS =========
  otpHeroSquircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: AUTH_THEME.yellow,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    backgroundColor: '#FFFDF5',
  },
  otpInnerSquircle: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: AUTH_THEME.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpEmailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AUTH_THEME.tint,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'center',
    marginBottom: 8,
  },
  otpEmailBadgeAt: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5',
    marginRight: 4,
  },
  otpEmailBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: AUTH_THEME.ink,
  },
  changeEmailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
    gap: 4,
  },
  changeEmailText: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '600',
  },
  changeEmailPencil: {
    fontSize: 13,
    color: '#2563EB',
  },
  otpCard: {
    backgroundColor: AUTH_THEME.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: AUTH_THEME.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  otpCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  otpCardLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: AUTH_THEME.textSubtle,
    letterSpacing: 0.8,
  },
  enteredPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  enteredPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#92400E',
  },
  otpCellsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  otpCell: {
    width: 44,
    height: 48,
    borderRadius: 22,
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: AUTH_THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpCellActive: {
    borderColor: AUTH_THEME.yellow,
    backgroundColor: '#FFFFFF',
  },
  otpCellInput: {
    fontSize: 20,
    fontWeight: '700',
    color: AUTH_THEME.ink,
    width: '100%',
    height: '100%',
    textAlign: 'center',
  },
  otpCellInputFilled: {
    color: AUTH_THEME.ink,
  },
  otpCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  otpExpiryText: {
    fontSize: 12,
    color: AUTH_THEME.textMuted,
  },
  otpSpamText: {
    fontSize: 12,
    color: AUTH_THEME.textMuted,
    textDecorationLine: 'underline',
  },
  resendCenterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    gap: 8,
  },
  didntGetText: {
    fontSize: 13,
    color: AUTH_THEME.textMuted,
  },
  resendBadgeBtn: {
    backgroundColor: AUTH_THEME.tint,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  resendBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5',
  },
  securityAuditFooter: {
    alignItems: 'center',
    marginTop: 28,
  },
  securityLockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  securityLockText: {
    fontSize: 12,
    fontWeight: '500',
    color: AUTH_THEME.textMuted,
  },
  securityDivider: {
    width: 120,
    height: 1,
    backgroundColor: AUTH_THEME.border,
    marginVertical: 10,
  },
  protocolText: {
    fontSize: 11,
    fontWeight: '600',
    color: AUTH_THEME.textSubtle,
    letterSpacing: 0.3,
  },

  // ========= FORGOT PASSWORD SPECIFICS =========
  forgotHeroCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  forgotGreenDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: AUTH_THEME.green,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  forgotCard: {
    backgroundColor: AUTH_THEME.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: AUTH_THEME.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
    marginBottom: 16,
  },
  forgotLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  forgotHint: {
    fontSize: 12,
    color: AUTH_THEME.textSubtle,
  },
  forgotHelperNote: {
    fontSize: 11.5,
    color: AUTH_THEME.textSubtle,
    marginTop: 8,
  },
  securityTimelineCard: {
    backgroundColor: AUTH_THEME.tint,
    borderWidth: 1,
    borderColor: AUTH_THEME.tintBorder,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  timelineClock: {
    fontSize: 14,
  },
  timelineTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: AUTH_THEME.ink,
  },
  timelineDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: AUTH_THEME.textMuted,
  },
  bottomVerifiedWrap: {
    alignItems: 'center',
    marginTop: 32,
  },
  bottomVerifiedText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: AUTH_THEME.textMuted,
    marginBottom: 2,
  },
  bottomVersionText: {
    fontSize: 10,
    color: AUTH_THEME.textSubtle,
    letterSpacing: 0.5,
  },

  // ========= RESET PASSWORD SPECIFICS =========
  resetCalloutBox: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: AUTH_THEME.border,
    gap: 12,
  },
  resetCalloutIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetCalloutCol: {
    flex: 1,
  },
  resetCalloutTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: AUTH_THEME.ink,
    marginBottom: 4,
  },
  resetCalloutDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: AUTH_THEME.textMuted,
  },
  tokenLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  verifiedTokenBadge: {
    backgroundColor: AUTH_THEME.greenBg,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  verifiedTokenText: {
    fontSize: 11,
    fontWeight: '700',
    color: AUTH_THEME.green,
  },
  matchSuccessText: {
    fontSize: 12,
    fontWeight: '600',
    color: AUTH_THEME.green,
    marginTop: 6,
  },
  returnLoginBtn: {
    alignSelf: 'center',
    marginTop: 18,
    padding: 6,
  },
  returnLoginBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563EB',
  },
  securityPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'center',
    marginTop: 16,
    gap: 6,
  },
  securityPillText: {
    fontSize: 11.5,
    color: AUTH_THEME.textSubtle,
    fontWeight: '500',
  },

  // ========= FEEDBACK BANNERS =========
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AUTH_THEME.redBg,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: AUTH_THEME.red,
    marginRight: 8,
  },
  errorBoxText: {
    flex: 1,
    fontSize: 13,
    color: AUTH_THEME.red,
    fontWeight: '500',
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AUTH_THEME.greenBg,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  successDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: AUTH_THEME.green,
    marginRight: 8,
  },
  successBoxText: {
    flex: 1,
    fontSize: 13,
    color: AUTH_THEME.green,
    fontWeight: '500',
  },
});
