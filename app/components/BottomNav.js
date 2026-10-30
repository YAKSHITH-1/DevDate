import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SHELL } from '../styles/theme';

// Pure React Native Outlined Vector Icons for Bottom Navigation
function NavCompassIcon({ size = 20, color = '#92400E' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.8,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Compass Needle */}
        <View
          style={{
            width: size * 0.44,
            height: size * 0.44,
            backgroundColor: color,
            transform: [{ rotate: '45deg' }],
            borderRadius: 1.5,
          }}
        />
      </View>
    </View>
  );
}

function NavHeartIcon({ size = 20, color = '#6B7280' }) {
  const d = size * 0.52;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size, height: size * 0.9, position: 'relative' }}>
        <View
          style={{
            position: 'absolute',
            width: d,
            height: d,
            borderRadius: d / 2,
            borderWidth: 1.8,
            borderColor: color,
            top: 1,
            left: 1,
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: d,
            height: d,
            borderRadius: d / 2,
            borderWidth: 1.8,
            borderColor: color,
            top: 1,
            right: 1,
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: 2.5,
            left: (size - d) / 2,
            width: d,
            height: d,
            borderBottomWidth: 1.8,
            borderRightWidth: 1.8,
            borderColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    </View>
  );
}

function NavProjectsIcon({ size = 20, color = '#6B7280' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Primary Person */}
      <View
        style={{
          width: size * 0.36,
          height: size * 0.36,
          borderRadius: size * 0.18,
          borderWidth: 1.6,
          borderColor: color,
          marginBottom: 1,
        }}
      />
      <View
        style={{
          width: size * 0.65,
          height: size * 0.35,
          borderTopLeftRadius: size * 0.3,
          borderTopRightRadius: size * 0.3,
          borderWidth: 1.6,
          borderColor: color,
        }}
      />
      {/* Secondary mini person offset */}
      <View
        style={{
          position: 'absolute',
          top: 1,
          right: 0,
          width: size * 0.28,
          height: size * 0.28,
          borderRadius: size * 0.14,
          borderWidth: 1.4,
          borderColor: color,
        }}
      />
    </View>
  );
}

function NavProfileIcon({ size = 20, color = '#6B7280' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.44,
          height: size * 0.44,
          borderRadius: size * 0.22,
          borderWidth: 1.8,
          borderColor: color,
          marginBottom: 2,
        }}
      />
      <View
        style={{
          width: size * 0.76,
          height: size * 0.36,
          borderTopLeftRadius: size * 0.35,
          borderTopRightRadius: size * 0.35,
          borderWidth: 1.8,
          borderColor: color,
        }}
      />
    </View>
  );
}

export default function BottomNav({ activeTab, onTabChange, matchesCount = 0 }) {
  const insets = useSafeAreaInsets();

  const tabs = [
    {
      id: 'discover',
      label: 'Discover',
      renderIcon: (active) => <NavCompassIcon size={19} color={active ? '#92400E' : '#6B7280'} />,
    },
    {
      id: 'matches',
      label: 'Matches',
      renderIcon: (active) => <NavHeartIcon size={19} color={active ? '#92400E' : '#6B7280'} />,
      badge: matchesCount,
    },
    {
      id: 'projects',
      label: 'Projects',
      renderIcon: (active) => <NavProjectsIcon size={19} color={active ? '#92400E' : '#6B7280'} />,
    },
    {
      id: 'profile',
      label: 'Profile',
      renderIcon: (active) => <NavProfileIcon size={19} color={active ? '#92400E' : '#6B7280'} />,
    },
  ];

  return (
    <View
      style={[
        styles.navContainer,
        {
          paddingBottom: Math.max(insets.bottom, 6),
          height: SHELL.navHeight + insets.bottom,
        },
      ]}
    >
      {/* Clean top divider line */}
      <View style={styles.topDivider} />

      <View style={styles.tabRow}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.7}
              onPress={() => onTabChange(tab.id)}
              style={styles.tabTouch}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <View style={[styles.tabContentWrap, isActive && styles.tabContentActive]}>
                <View style={styles.iconWrap}>
                  {tab.renderIcon(isActive)}

                  {/* Badge sticker for matches */}
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <View style={styles.badgeIndicator}>
                      <Text style={styles.badgeText}>{tab.badge}</Text>
                    </View>
                  )}
                </View>

                <Text
                  style={[
                    styles.tabLabel,
                    isActive ? styles.tabLabelActive : styles.tabLabelInactive,
                  ]}
                >
                  {tab.label}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  navContainer: {
    backgroundColor: '#FFFDF1',
    height: SHELL.navHeight,
  },
  topDivider: {
    height: 1,
    backgroundColor: 'rgba(24, 24, 27, 0.08)',
    width: '100%',
  },
  tabRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  tabTouch: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 2,
  },
  tabContentWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  tabContentActive: {
    backgroundColor: '#FEF3C7',
    borderRadius: 25,
    overflow: 'hidden',
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  tabLabel: {
    fontSize: 10.5,
    letterSpacing: 0.2,
    marginTop: 1,
  },
  tabLabelActive: {
    fontWeight: '700',
    color: '#92400E',
  },
  tabLabelInactive: {
    fontWeight: '500',
    color: '#6B7280',
  },
  badgeIndicator: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 15,
    height: 15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});
