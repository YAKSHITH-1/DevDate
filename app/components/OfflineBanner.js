import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';

function RetryVectorIcon({ size = 12, color = '#BA1A1A' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: color,
          borderTopColor: 'transparent',
          transform: [{ rotate: '-45deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: -1,
          right: 0,
          width: 0,
          height: 0,
          borderLeftWidth: 2.5,
          borderRightWidth: 2.5,
          borderBottomWidth: 3.5,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

/**
 * OfflineBanner — Authoritative Top Connection Status Banner
 * Direct implementation of devd/assets/Redesigned-UI/Others/DevDate - Offline & Toast States@2x.png
 * Only rendered when authenticated and socket is genuinely disconnected.
 * ZERO Unicode emojis.
 */
export default function OfflineBanner() {
  const app = useApp() || {};
  const {
    socketConnected = false,
    socketInitialized = false,
    isAuthenticated = false,
    reconnectSocket,
  } = app;

  // Only display for authenticated users after socket attempt has initialized and connection is down
  if (!isAuthenticated || !socketInitialized || socketConnected) {
    return null;
  }

  const topOffset = 6;

  return (
    <View
      style={[
        styles.bannerContainer,
        {
          top: topOffset,
        },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.card}>
        <View style={styles.leftCol}>
          <View style={styles.headerRow}>
            <View style={styles.indicatorPulse}>
              <View style={styles.indicatorDot} />
            </View>
            <Text style={styles.titleText}>Offline (Reconnecting...)</Text>
          </View>
          <Text style={styles.captionText}>
            Real-time connection paused. Reconnect to resume live chats and matchmaking.
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.78}
          onPress={() => {
            if (reconnectSocket) reconnectSocket();
          }}
          style={styles.retryBtn}
          accessibilityRole="button"
          accessibilityLabel="Retry connection now"
        >
          <RetryVectorIcon size={12} color="#BA1A1A" />
          <Text style={styles.retryText}>Retry Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bannerContainer: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
    zIndex: 9998,
    elevation: 9,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFF8F6',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FFDAD6',
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#BA1A1A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
      default: {
        shadowColor: '#BA1A1A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
    }),
  },
  leftCol: {
    flex: 1,
    marginRight: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  indicatorPulse: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFDAD6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#BA1A1A',
  },
  titleText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#BA1A1A',
    letterSpacing: 0.3,
  },
  captionText: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#7B7366',
    lineHeight: 14,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#BA1A1A',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 10,
    gap: 4,
  },
  retryText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#BA1A1A',
    letterSpacing: 0.3,
  },
});

