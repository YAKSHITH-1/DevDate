import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { DoodleCheck } from './DoodleElements';

// Auth design system tokens local to authentication
const AUTH_COLORS = {
  canvas: '#FFFDF1',
  ink: '#1A1A1A',
  yellow: '#F5A623',
  amber: '#EBA83A',
  tint: '#EEF2FF',
  green: '#16A34A',
  subtext: '#666666',
  border: '#E5E7EB',
  white: '#FFFFFF',
};

/**
 * DevDate OTP Success Modal
 * Redesigned to exact specifications of:
 * assets/Redesigned-UI/Others/DevDate - OTP Success Modal@2x.png
 * 100% Dynamic database-driven data. Zero mock profiles, zero emojis.
 */
export default function OtpSuccessModal({
  visible,
  onClose,
  onProceed,
  email,
  primaryButtonText = 'Proceed ->',
}) {
  const handleAction = onProceed || onClose;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          {/* Top Yellow Accent Bar */}
          <View style={styles.topAccentBar} />

          {/* Close Button (Top Right) */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClose}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Text style={styles.closeBtnText}>X</Text>
          </TouchableOpacity>

          <View style={styles.contentWrap}>
            {/* Center Yellow Checkmark Badge with Halo */}
            <View style={styles.haloRing}>
              <View style={styles.yellowCircle}>
                <DoodleCheck size={30} color={AUTH_COLORS.ink} />
              </View>
            </View>

            {/* Headline */}
            <Text style={styles.headline}>Email verified successfully</Text>

            {/* Subtitle / Description */}
            <Text style={styles.description}>
              Your DevDate account credentials and security keys have been authenticated. You can now log in to connect with fellow builders and join squads.
            </Text>

            {/* Verified Email Pill Badge (Dynamic User Data) */}
            <View style={styles.emailPill}>
              <View style={styles.greenDot} />
              <Text style={styles.emailText} numberOfLines={1}>
                Email: {email || 'Verified Account'}
              </Text>
              <View style={styles.pillDot} />
              <View style={styles.verifiedRow}>
                <DoodleCheck size={12} color={AUTH_COLORS.green} style={{ marginRight: 4 }} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            </View>

            {/* Primary Action Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleAction}
              style={styles.proceedBtn}
              accessibilityRole="button"
              accessibilityLabel={primaryButtonText}
            >
              <Text style={styles.proceedBtnText}>{primaryButtonText}</Text>
            </TouchableOpacity>

            {/* Security Footer Note */}
            <View style={styles.securityFooter}>
              <View style={styles.lockIconBox}>
                <View style={styles.lockShackle} />
                <View style={styles.lockBody} />
              </View>
              <Text style={styles.securityFooterText}>256-bit encrypted credential sync</Text>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(26, 26, 26, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: AUTH_COLORS.white,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(26, 26, 26, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  topAccentBar: {
    height: 6,
    backgroundColor: AUTH_COLORS.yellow,
    width: '100%',
  },
  closeBtn: {
    position: 'absolute',
    top: 18,
    right: 18,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeBtnText: {
    fontSize: 14,
    color: AUTH_COLORS.ink,
    fontWeight: '700',
  },
  contentWrap: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 28,
    alignItems: 'center',
  },
  haloRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(245, 166, 35, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  yellowCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: AUTH_COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: AUTH_COLORS.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  headline: {
    fontSize: 22,
    fontWeight: '700',
    color: AUTH_COLORS.ink,
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: AUTH_COLORS.subtext,
    textAlign: 'center',
    marginBottom: 24,
  },
  emailPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AUTH_COLORS.tint,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginBottom: 24,
    maxWidth: '100%',
  },
  greenDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: AUTH_COLORS.green,
    marginRight: 6,
  },
  emailText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: AUTH_COLORS.ink,
    maxWidth: 180,
  },
  pillDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#9CA3AF',
    marginHorizontal: 8,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: AUTH_COLORS.green,
  },
  proceedBtn: {
    width: '100%',
    height: 54,
    backgroundColor: AUTH_COLORS.yellow,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: AUTH_COLORS.yellow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 16,
  },
  proceedBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: AUTH_COLORS.ink,
    letterSpacing: 0.2,
  },
  securityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIconBox: {
    width: 11,
    height: 12,
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockShackle: {
    width: 7,
    height: 5,
    borderTopLeftRadius: 3.5,
    borderTopRightRadius: 3.5,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    borderBottomWidth: 0,
  },
  lockBody: {
    width: 9,
    height: 7,
    borderRadius: 1.5,
    backgroundColor: '#9CA3AF',
  },
  securityFooterText: {
    fontSize: 11.5,
    color: '#888888',
    fontWeight: '500',
  },
});
