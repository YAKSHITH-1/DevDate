import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { DoodleCheck, DoodleSparkle } from './DoodleElements';
import NotificationCard from './NotificationCard';
import { useApp } from '../context/AppContext';

/**
 * Modern Notifications Feed with All / Unread Segmented Filters
 * Direct implementation of devd/assets/Redesigned-UI/Modals-notification/DevDate - Notifications Sheet@2x.png
 * ZERO Unicode emojis.
 */
export default function NotificationsList({
  onSelectNotification,
  onOpenPreferences = null,
  contentContainerStyle,
  style,
}) {
  const {
    notifications = [],
    unreadNotificationsCount = 0,
    notificationsLoading = false,
    loadNotifications,
    markNotificationAsRead,
    markAllNotificationsRead,
    setActiveChatId,
  } = useApp();

  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'UNREAD'

  // Ensure fresh notifications are loaded whenever the feed mounts
  useEffect(() => {
    if (loadNotifications) {
      loadNotifications();
    }
  }, []);

  // Dynamic counter calculations from actual notification documents
  const actualUnreadCount = useMemo(() => {
    const calculated = notifications.filter((n) => !n.read && !n.readAt).length;
    return Math.max(calculated, unreadNotificationsCount || 0);
  }, [notifications, unreadNotificationsCount]);

  const allCount = notifications.length;

  // Filtered dispatches based on active segment
  const displayedNotifications = useMemo(() => {
    if (activeTab === 'UNREAD') {
      return notifications.filter((n) => !n.read && !n.readAt);
    }
    return notifications;
  }, [notifications, activeTab]);

  const handlePress = async (n) => {
    if (markNotificationAsRead && n?.id) {
      await markNotificationAsRead(n.id);
    }
    if (onSelectNotification) {
      onSelectNotification(n);
    } else if (n?.matchId && setActiveChatId) {
      setActiveChatId(n.matchId);
    }
  };

  return (
    <View style={[styles.container, style]}>
      {/* ── Subheader Controls: Segmented Filter & Mark All Read ── */}
      <View style={styles.filterBar}>
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('ALL')}
            style={[styles.segmentBtn, activeTab === 'ALL' && styles.segmentBtnActive]}
          >
            <Text style={[styles.segmentText, activeTab === 'ALL' && styles.segmentTextActive]}>
              All ({allCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab('UNREAD')}
            style={[styles.segmentBtn, activeTab === 'UNREAD' && styles.segmentBtnActive]}
          >
            <Text style={[styles.segmentText, activeTab === 'UNREAD' && styles.segmentTextActive]}>
              Unread ({actualUnreadCount})
            </Text>
          </TouchableOpacity>
        </View>

        {actualUnreadCount > 0 && (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={markAllNotificationsRead}
            style={styles.markAllBtn}
          >
            <DoodleCheck size={11} color="#4B5563" />
            <Text style={styles.markAllText}>Mark all as read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── Notifications Scroll Feed ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(notificationsLoading)}
            onRefresh={() => {
              if (loadNotifications) loadNotifications();
            }}
            tintColor="#4B5563"
            colors={['#F5B731', '#2563EB']}
          />
        }
      >
        {notificationsLoading && notifications.length === 0 ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color="#2563EB" />
            <Text style={styles.loadingText}>Fetching dispatches...</Text>
          </View>
        ) : displayedNotifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <DoodleSparkle size={26} color="#F5B731" />
            </View>

            <Text style={styles.emptyTitle}>
              {activeTab === 'UNREAD' ? 'Zero Unread Dispatches' : 'All Caught Up!'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === 'UNREAD'
                ? 'You have reviewed all incoming notifications. Switch to "All" to view previous dispatches.'
                : 'Incoming squad invitations, mutual matches, and messages will appear here in real-time.'}
            </Text>
          </View>
        ) : (
          displayedNotifications.map((notif) => (
            <NotificationCard
              key={notif.id}
              notification={notif}
              onPress={handlePress}
            />
          ))
        )}
      </ScrollView>

      {/* Optional Notification Preferences Footer (only when destination exists) */}
      {onOpenPreferences ? (
        <View style={styles.footerWrap}>
          <TouchableOpacity
            activeOpacity={0.84}
            onPress={onOpenPreferences}
            style={styles.prefBtn}
            accessibilityRole="button"
            accessibilityLabel="Notification Preferences"
          >
            <DoodleSparkle size={14} color="#92400E" />
            <Text style={styles.prefBtnText}>Notification Preferences</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    minHeight: 380,
    backgroundColor: '#FFFFFF',
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
    backgroundColor: '#FFFFFF',
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    padding: 3,
  },
  segmentBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  segmentBtnActive: {
    backgroundColor: '#F5B731',
    ...Platform.select({
      ios: {
        shadowColor: '#F5B731',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.25,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
      default: {
        shadowColor: '#F5B731',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.25,
        shadowRadius: 3,
      },
    }),
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  segmentTextActive: {
    color: '#111827',
    fontWeight: '800',
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  markAllText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#4B5563',
  },
  scroll: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    flexGrow: 1,
  },
  loadingBox: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  emptyContainer: {
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 280,
  },
  footerWrap: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.06)',
    backgroundColor: '#FFFFFF',
  },
  prefBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5B731',
    borderRadius: 22,
    paddingVertical: 11,
    paddingHorizontal: 16,
    gap: 8,
  },
  prefBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: 0.2,
  },
});
