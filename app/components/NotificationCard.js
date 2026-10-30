import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { DoodleStar, DoodleCheck, DoodleCross, DoodleCode, DoodleArrow } from './DoodleElements';
import { resolveProfileAvatar } from '../utils/avatar';

/**
 * Modern Notification Card
 * Direct implementation of devd/assets/Redesigned-UI/Modals-notification/DevDate - Notifications Sheet@2x.png
 * ZERO Unicode emojis.
 */
function NotificationCard({ notification, onPress }) {
  if (!notification) return null;

  const { id, title, message, time, read, readAt, type, actor, project } = notification;
  const isRead = Boolean(read || readAt);

  const getTypeMeta = () => {
    switch (type) {
      case 'INVITATION_RECEIVED':
        return {
          label: 'INVITATION',
          actionText: 'View invitation',
          badgeBg: '#FEF3C7',
          badgeColor: '#92400E',
          icon: <DoodleStar size={11} color="#92400E" />,
        };
      case 'INVITATION_ACCEPTED':
        return {
          label: 'ACCEPTED',
          actionText: 'View squad',
          badgeBg: '#DCFCE7',
          badgeColor: '#166534',
          icon: <DoodleCheck size={11} color="#166534" />,
        };
      case 'INVITATION_REJECTED':
      case 'INVITATION_WITHDRAWN':
        return {
          label: 'DECLINED',
          actionText: 'View details',
          badgeBg: '#FEE2E2',
          badgeColor: '#991B1B',
          icon: <DoodleCross size={11} color="#991B1B" />,
        };
      case 'MATCH':
      case 'MATCH_CREATED':
        return {
          label: 'MUTUAL MATCH',
          actionText: 'Start conversation',
          badgeBg: '#FEF9C3',
          badgeColor: '#854D0E',
          icon: <DoodleStar size={11} color="#854D0E" />,
        };
      case 'MESSAGE':
      case 'NEW_MESSAGE':
        return {
          label: 'MESSAGE',
          actionText: 'Open conversation',
          badgeBg: '#E0F2FE',
          badgeColor: '#0369A1',
          icon: <DoodleCode symbol="//" bgColor="#BAE6FD" color="#0369A1" style={{ paddingHorizontal: 2 }} />,
        };
      default:
        return {
          label: 'ALERT',
          actionText: 'View details',
          badgeBg: '#F3F4F6',
          badgeColor: '#374151',
          icon: <DoodleStar size={11} color="#374151" />,
        };
    }
  };

  const meta = getTypeMeta();

  // Determine if notification has an actionable navigation destination
  const hasDestination =
    Boolean(
      type &&
        [
          'INVITATION_RECEIVED',
          'INVITATION_ACCEPTED',
          'INVITATION_REJECTED',
          'INVITATION_WITHDRAWN',
          'INVITATION',
          'MATCH',
          'MATCH_CREATED',
          'MESSAGE',
          'NEW_MESSAGE',
        ].includes(type.toUpperCase())
    ) || Boolean(notification.matchId || notification.projectId);

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onPress && onPress(notification)}
      style={[
        styles.card,
        !isRead && styles.cardUnread,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${message}`}
    >
      {/* Top Header Row: Category Badge + Project Tag + Time */}
      <View style={styles.topRow}>
        <View style={styles.leftBadges}>
          <View style={[styles.typeBadge, { backgroundColor: meta.badgeBg }]}>
            {meta.icon}
            <Text style={[styles.typeBadgeText, { color: meta.badgeColor }]}>{meta.label}</Text>
          </View>

          {project?.title ? (
            <View style={styles.projectPill}>
              <Text style={styles.projectPillText} numberOfLines={1}>
                {project.title}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.timeWrap}>
          {!isRead && <View style={styles.unreadDot} />}
          <Text style={[styles.timeText, !isRead && styles.timeTextUnread]}>
            {time || 'Just now'}
          </Text>
        </View>
      </View>

      {/* Main Content Row: Actor Avatar + Title & Description */}
      <View style={styles.bodyRow}>
        {actor ? (
          <Image
            source={{ uri: resolveProfileAvatar(actor.avatar, actor.name || 'Dev', 'voxel-bot') }}
            style={styles.actorAvatar}
          />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <DoodleCode symbol="DD" bgColor="#F3F4F6" color="#4B5563" />
          </View>
        )}

        <View style={styles.textColumn}>
          <Text style={[styles.titleText, !isRead && styles.titleTextUnread]} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[styles.messageText, !isRead && styles.messageTextUnread]}>
            {message}
          </Text>
        </View>
      </View>

      {/* Bottom Action Link (Only rendered when a valid destination exists; non-nested view) */}
      {hasDestination && (
        <View style={styles.footerRow}>
          <View style={styles.actionBtn}>
            <Text style={styles.actionBtnText}>{meta.actionText}</Text>
            <DoodleArrow direction="right" size={10} color="#2563EB" />
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.07)',
    padding: 14,
    marginBottom: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
    }),
  },
  cardUnread: {
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(245, 183, 49, 0.45)',
    borderLeftWidth: 3.5,
    borderLeftColor: '#F5B731',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  leftBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    marginRight: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  projectPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    maxWidth: 130,
  },
  projectPillText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#4B5563',
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
  },
  timeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  timeTextUnread: {
    color: '#6B7280',
    fontWeight: '700',
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  actorAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
  },
  avatarPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  textColumn: {
    flex: 1,
  },
  titleText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 3,
  },
  titleTextUnread: {
    fontWeight: '800',
    color: '#111827',
  },
  messageText: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 17,
  },
  messageTextUnread: {
    color: '#374151',
  },
  footerRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.04)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  actionBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2563EB',
    letterSpacing: 0.2,
  },
});

export default React.memo(NotificationCard);
