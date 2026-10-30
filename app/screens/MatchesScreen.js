import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  RefreshControl,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  COLORS,
  BRUTAL_SHADOWS,
} from '../styles/theme';
import BrutalButton from '../components/BrutalButton';
import SkillTag from '../components/SkillTag';
import EmptyStateCard from '../components/EmptyStateCard';
import DevDateLogo from '../components/DevDateLogo';
import {
  DoodleSparkle,
  DoodleArrow,
  DoodleCheck,
  DoodleCross,
  DoodleFolder,
} from '../components/DoodleElements';
import { useApp } from '../context/AppContext';
import { INITIAL_DEVELOPERS } from '../data/projectsData';

// ─── Pure Vector Graphic Icons (Zero Unicode Emojis) ─────────────────

function VectorHeart({ size = 16, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: size * 0.58,
          height: size * 0.9,
          backgroundColor: color,
          borderTopLeftRadius: size * 0.3,
          borderTopRightRadius: size * 0.3,
          transform: [{ rotate: '-45deg' }, { translateX: -size * 0.12 }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.58,
          height: size * 0.9,
          backgroundColor: color,
          borderTopLeftRadius: size * 0.3,
          borderTopRightRadius: size * 0.3,
          transform: [{ rotate: '45deg' }, { translateX: size * 0.12 }],
        }}
      />
    </View>
  );
}

function VectorMessageIcon({ size = 16, color = '#FFFFFF' }) {
  return (
    <View style={{ width: size, height: size * 0.85, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size,
          height: size * 0.72,
          backgroundColor: color,
          borderRadius: size * 0.22,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: size * 0.2,
          width: 0,
          height: 0,
          borderLeftWidth: size * 0.15,
          borderRightWidth: size * 0.15,
          borderTopWidth: size * 0.2,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: color,
        }}
      />
    </View>
  );
}

function VectorUserIcon({ size = 15, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.44,
          height: size * 0.44,
          borderRadius: (size * 0.44) / 2,
          backgroundColor: color,
          marginBottom: 2,
        }}
      />
      <View
        style={{
          width: size * 0.82,
          height: size * 0.42,
          borderTopLeftRadius: (size * 0.82) / 2,
          borderTopRightRadius: (size * 0.82) / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function VectorFilterIcon({ size = 18, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, justifyContent: 'space-around', paddingVertical: 2 }}>
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1, position: 'relative' }}>
        <View style={{ position: 'absolute', left: 3, top: -2.5, width: 7, height: 7, borderRadius: 3.5, backgroundColor: color }} />
      </View>
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1, position: 'relative' }}>
        <View style={{ position: 'absolute', right: 3, top: -2.5, width: 7, height: 7, borderRadius: 3.5, backgroundColor: color }} />
      </View>
    </View>
  );
}

function VectorVerifiedBadge({ size = 16 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#2563EB',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: '#FFFFFF',
      }}
    >
      <DoodleCheck size={size * 0.65} color="#FFFFFF" />
    </View>
  );
}

function OnlineDot({ size = 12 }) {
  return (
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#22C55E',
        borderWidth: 2,
        borderColor: '#FFFFFF',
      }}
    />
  );
}

function ChemistryBadgeIcon({ size = 26, color = '#854D0E' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <View style={{ position: 'absolute', top: 1, width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      <View style={{ position: 'absolute', bottom: 1, width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      <View style={{ position: 'absolute', left: 1, width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      <View style={{ position: 'absolute', right: 1, width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
    </View>
  );
}

// ─── Main Matches Screen Component (100% Dynamic Database-Driven) ────

export default function MatchesScreen({
  onOpenChat,
  onNavigateToDiscover,
  onNavigateToSettings,
  onNavigateToProfile,
}) {
  const {
    invitations = [],
    matches = [],
    matchesLoading = false,
    refreshMatchesAndInvitations,
    acceptInvitation,
    rejectInvitation,
    pendingMatchCelebration,
    setPendingMatchCelebration,
    getOrCreateChatForMatch,
    currentUser,
    setSelectedDeveloperForProfile,
    projects = [],
    discoveryDevelopers = [],
  } = useApp();

  const [activeSegment, setActiveSegment] = useState('matches'); // 'matches' | 'invitations'
  const [selectedInviteDetail, setSelectedInviteDetail] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const insets = useSafeAreaInsets();

  // Global toast system (AppContext + ToastBanner) handles timer cleanup.

  

  // ─── Real Database Entity Resolvers (O(1) Map-Optimized) ──────────────
  const developersMap = useMemo(() => {
    const map = new Map();
    if (Array.isArray(INITIAL_DEVELOPERS)) {
      for (let i = 0; i < INITIAL_DEVELOPERS.length; i++) {
        const d = INITIAL_DEVELOPERS[i];
        if (d?.id) map.set(String(d.id), d);
        if (d?.name) map.set(d.name.toLowerCase(), d);
      }
    }
    if (Array.isArray(discoveryDevelopers)) {
      for (let i = 0; i < discoveryDevelopers.length; i++) {
        const d = discoveryDevelopers[i];
        if (d?.id) map.set(String(d.id), d);
        if (d?.name) map.set(d.name.toLowerCase(), d);
      }
    }
    return map;
  }, [discoveryDevelopers]);

  const projectsMap = useMemo(() => {
    const map = new Map();
    if (Array.isArray(projects)) {
      for (let i = 0; i < projects.length; i++) {
        const p = projects[i];
        if (p?.id) map.set(String(p.id), p);
        if (p?.title) map.set(p.title.toLowerCase(), p);
      }
    }
    return map;
  }, [projects]);

  const getDeveloper = useCallback((devId, devName) => {
    if (!devId && !devName) return null;
    if (devId && developersMap.has(String(devId))) return developersMap.get(String(devId));
    if (devName && developersMap.has(devName.toLowerCase())) return developersMap.get(devName.toLowerCase());
    return null;
  }, [developersMap]);

  const getProject = useCallback((projectId, projectName) => {
    if (!projectId && !projectName) return null;
    if (projectId && projectsMap.has(String(projectId))) return projectsMap.get(String(projectId));
    if (projectName && projectsMap.has(projectName.toLowerCase())) return projectsMap.get(projectName.toLowerCase());
    return null;
  }, [projectsMap]);

  // ─── Action Handlers ──────────────────────────────────────────────
  const handleAccept = async (invite) => {
    if (!invite || actionLoadingId) return;
    setActionLoadingId(invite.id);
    setSelectedInviteDetail(null);
    try {
      const res = await acceptInvitation(invite);
      if (res && res.success !== false) {
        const matchData = res.match || res;
        showToast(
          `ACCEPTED INVITATION FOR ${(matchData?.projectName || invite.projectName || 'PROJECT').toUpperCase()}!`,
          COLORS.green
        );
      } else {
        showToast(res?.error || 'Failed to accept invitation', COLORS.coral);
      }
    } catch (err) {
      showToast('Error accepting invitation', COLORS.coral);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (inviteId, devName) => {
    if (!inviteId || actionLoadingId) return;
    setActionLoadingId(inviteId);
    setSelectedInviteDetail(null);
    try {
      await rejectInvitation(inviteId, devName);
      const shortName = (devName || 'Developer').split(' ')[0];
      showToast(`DECLINED INVITATION FROM ${shortName.toUpperCase()}`, COLORS.coral);
    } catch (err) {
      showToast('Error declining invitation', COLORS.coral);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenMatchChat = (match) => {
    if (!match) return;
    const chat = getOrCreateChatForMatch(match);
    if (onOpenChat) {
      onOpenChat(chat?.id || match.id);
    }
  };

  const handleOpenDevProfile = (devId, fallbackData = {}) => {
    const existingDev = getDeveloper(devId, fallbackData.developerName || fallbackData.name);
    const fullDev = existingDev || {
      id: devId,
      name: fallbackData.developerName || fallbackData.name || 'Developer',
      role: fallbackData.developerRole || fallbackData.role || 'Developer',
      avatar: fallbackData.developerAvatar || fallbackData.avatar,
      matchScore: fallbackData.matchScore || undefined,
      skills: Array.isArray(fallbackData.skills) ? fallbackData.skills : [],
      bio: fallbackData.bio || fallbackData.projectDescription || '',
      experience: fallbackData.experience || '',
      location: fallbackData.location || '',
      lookingTo: Array.isArray(fallbackData.lookingTo) ? fallbackData.lookingTo : [],
      interests: Array.isArray(fallbackData.interests) ? fallbackData.interests : [],
    };
    if (setSelectedDeveloperForProfile) {
      setSelectedDeveloperForProfile(fullDev);
    }
    if (onNavigateToProfile) {
      onNavigateToProfile(fullDev);
    }
  };

  // ─── Render Invitation Card Component (100% Dynamic) ──────────────
  const renderInvitationCard = (inv, isPreview = false) => {
    // Resolve the sender (inviter / project owner)
    const sender = getDeveloper(inv.senderId, inv.senderName);
    const senderName = inv.senderName || sender?.name || 'Project Lead';
    const senderRole = inv.senderRole || sender?.role || 'Project Lead';
    const senderAvatar = inv.senderAvatar || sender?.avatar;
    const invitedRole = inv.developerRole || 'Developer';
    const hasMessage = typeof inv.message === 'string' && inv.message.trim().length > 0;

    // Tech stack skills preview
    const cardTechSkills = Array.isArray(inv.skills) && inv.skills.length > 0
      ? inv.skills
      : Array.isArray(inv.requiredSkills) && inv.requiredSkills.length > 0
      ? inv.requiredSkills
      : [];

    return (
      <View key={inv.id} style={[styles.inviteCard, BRUTAL_SHADOWS.sm]}>
        {/* Top Header Row: Sender Avatar + Title + Timestamp */}
        <View style={styles.inviteCardHeader}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleOpenDevProfile(inv.senderId || inv.developerId, {
              id: inv.senderId,
              name: senderName,
              role: senderRole,
              avatar: senderAvatar,
              ...sender,
            })}
            style={styles.avatarWrapper}
          >
            {senderAvatar ? (
              <Image source={{ uri: senderAvatar }} style={styles.devAvatar} />
            ) : (
              <View style={[styles.devAvatar, styles.avatarFallback]}>
                <Text style={styles.avatarFallbackText}>
                  {senderName.charAt(0)?.toUpperCase() || 'P'}
                </Text>
              </View>
            )}
            <View style={styles.avatarBlueBadge}>
              <DoodleFolder size={11} color="#FFFFFF" fillColor="#2563EB" />
            </View>
          </TouchableOpacity>

          <View style={styles.inviteMetaCol}>
            <View style={styles.inviteLabelRow}>
              <Text style={styles.inviteTagText}>NEW PROJECT INVITATION</Text>
              {inv.timeAgo ? <Text style={styles.inviteTimeAgo}>{inv.timeAgo}</Text> : null}
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleOpenDevProfile(inv.senderId || inv.developerId, {
                id: inv.senderId,
                name: senderName,
                role: senderRole,
                avatar: senderAvatar,
                ...sender,
              })}
            >
              <Text style={styles.inviteDevName}>{senderName}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Dynamic Context Block & Conditional Personal Message */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setSelectedInviteDetail(inv)}
          style={styles.inviteQuoteBox}
        >
          <Text style={styles.inviteContextText}>
            Invited you to build{' '}
            <Text style={styles.inviteProjectHighlight}>{inv.projectName || 'Project'}</Text>
            {invitedRole ? (
              <>
                {' '}as a <Text style={styles.inviteRoleHighlight}>{invitedRole}</Text>
              </>
            ) : null}
            .
          </Text>

          {hasMessage ? (
            <Text style={styles.inviteQuoteText}>"{inv.message.trim()}"</Text>
          ) : null}

          {/* Tech Stack Badges Preview */}
          {cardTechSkills.length > 0 ? (
            <View style={styles.inviteCardSkillsWrap}>
              <Text style={styles.inviteCardSkillsLabel}>TECH STACK</Text>
              <View style={styles.inviteCardSkillsRow}>
                {cardTechSkills.slice(0, 4).map((skill, sIdx) => (
                  <SkillTag
                    key={`${skill}-${sIdx}`}
                    label={skill}
                    theme={sIdx % 2 === 0 ? 'blue' : 'green'}
                    size="sm"
                    shape="pill"
                    style={{ marginRight: 5, marginBottom: 4 }}
                  />
                ))}
                {cardTechSkills.length > 4 ? (
                  <View style={styles.moreSkillsPill}>
                    <Text style={styles.moreSkillsText}>+{cardTechSkills.length - 4}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}
        </TouchableOpacity>

        {/* Action Buttons: Decline & Accept */}
        <View style={styles.inviteActionsRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => handleReject(inv.id, senderName)}
            style={styles.inviteDeclineBtn}
            disabled={actionLoadingId === inv.id}
          >
            <Text style={styles.inviteDeclineBtnText}>Decline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => handleAccept(inv)}
            style={styles.inviteAcceptBtn}
            disabled={actionLoadingId === inv.id}
          >
            <Text style={styles.inviteAcceptBtnText}>Accept Invite</Text>
            <DoodleArrow direction="right" size={13} color={COLORS.ink} style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Render Match Card Component (100% Dynamic) ───────────────────
  const renderMatchCard = (m) => {
    const dev = getDeveloper(m.developerId, m.developerName);
    const devName = m.developerName || dev?.name || 'Developer';
    const roleText = m.developerRole || dev?.role || 'Developer';
    const avatarUrl = m.developerAvatar || dev?.avatar;
    const bioText = dev?.bio || m.projectDescription || m.bio || '';
    const skillList =
      Array.isArray(m.skills) && m.skills.length > 0
        ? m.skills
        : Array.isArray(dev?.skills)
        ? dev.skills
        : [];
    const isOnline = m.status === 'Online' || dev?.status === 'Online' || m.online === true;
    const hasMatchScore = typeof m.matchScore === 'number' && m.matchScore > 0;
    const skillThemeMap = ['cyan', 'blue', 'coral', 'purple', 'green'];

    return (
      <View key={m.id} style={[styles.matchCard, BRUTAL_SHADOWS.sm]}>
        {/* Top Row: Avatar + Info + More Button */}
        <View style={styles.matchCardTopRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handleOpenDevProfile(m.developerId, m)}
            style={styles.avatarWrapper}
          >
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.matchAvatar} />
            ) : (
              <View style={[styles.matchAvatar, styles.avatarFallback]}>
                <Text style={styles.avatarFallbackText}>
                  {devName.charAt(0)?.toUpperCase() || 'D'}
                </Text>
              </View>
            )}
            {isOnline ? <OnlineDot size={13} /> : null}
          </TouchableOpacity>

          <View style={styles.matchInfoCol}>
            <View style={styles.matchNameRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleOpenDevProfile(m.developerId, m)}
              >
                <Text style={styles.matchDevName}>{devName}</Text>
              </TouchableOpacity>

              {hasMatchScore ? (
                <View style={styles.matchScoreIndicator}>
                  <View style={styles.matchScoreRedDot} />
                  <Text style={styles.matchScoreText}>{m.matchScore}% Match</Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.matchSubtitle}>
              {roleText}
              {m.projectName ? (
                <>
                  {' '}· matched for <Text style={styles.matchProjectHighlight}>{m.projectName}</Text>
                </>
              ) : null}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => handleOpenDevProfile(m.developerId, m)}
            style={styles.moreOptionsBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="More options"
          >
            <View style={styles.threeDotsWrap}>
              <View style={styles.dotItem} />
              <View style={styles.dotItem} />
              <View style={styles.dotItem} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Real Bio Text (Only when present in database) */}
        {bioText ? (
          <Text style={styles.matchBioText} numberOfLines={3}>
            {bioText}
          </Text>
        ) : null}

        {/* Real Skill Capsules (Only when present in database) */}
        {skillList.length > 0 ? (
          <View style={styles.matchSkillsWrap}>
            {skillList.slice(0, 5).map((skill, sIdx) => (
              <SkillTag
                key={`${skill}-${sIdx}`}
                label={skill}
                theme={skillThemeMap[sIdx % skillThemeMap.length]}
                size="sm"
                shape="pill"
                style={styles.skillPillMargin}
              />
            ))}
          </View>
        ) : null}

        <View style={styles.cardSeparator} />

        {/* Action Buttons: View Profile + Message */}
        <View style={styles.matchActionsRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => handleOpenDevProfile(m.developerId, m)}
            style={styles.viewProfileBtn}
          >
            <VectorUserIcon size={14} color={COLORS.ink} />
            <Text style={styles.viewProfileBtnText}>View Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => handleOpenMatchChat(m)}
            style={styles.messageBtn}
          >
            <VectorMessageIcon size={14} color="#FFFFFF" />
            <Text style={styles.messageBtnText}>Message</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Compute bottom padding dynamically to avoid occlusion behind BottomNav
  const bottomPadding = 28;

  // ─── Main Screen Layout ───────────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* ═══════════════════════════════════════════════════════════════
          1. TOP APP HEADER — Branding + Settings / Sync Action
         ═══════════════════════════════════════════════════════════════ */}
      <View
        style={[
          styles.topHeader,
          { paddingTop: 12 },
        ]}
      >
        <View style={styles.brandingRow}>
          <DevDateLogo size={28} borderRadius={8} />
          <Text style={styles.appName}>DevDate</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (onNavigateToSettings) onNavigateToSettings();
            else if (refreshMatchesAndInvitations) {
              showToast('REFRESHING MATCHES...', COLORS.btnYellow);
              refreshMatchesAndInvitations();
            }
          }}
          style={[styles.filterActionBtn, BRUTAL_SHADOWS.xs]}
          accessibilityLabel="Matches options"
        >
          <VectorFilterIcon size={16} color={COLORS.ink} />
        </TouchableOpacity>
      </View>

      {/* ═══════════════════════════════════════════════════════════════
          2. SECTION TITLE & DYNAMIC SEGMENTED CONTROL
         ═══════════════════════════════════════════════════════════════ */}
      <View style={styles.sectionHeader}>
        <Text style={styles.mainTitle}>Matches & Invites</Text>
        <Text style={styles.mainSubtitle}>Founders & builders looking for chemistry</Text>

        {/* Dynamic Segmented Control: My Matches [count] & Invitations [count] */}
        <View style={styles.segmentedControlWrap}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setActiveSegment('matches')}
            style={[
              styles.segmentPill,
              activeSegment === 'matches' && styles.segmentPillActive,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                activeSegment === 'matches' && styles.segmentLabelActive,
              ]}
            >
              My Matches
            </Text>
            <View
              style={[
                styles.countBadge,
                activeSegment === 'matches' ? styles.countBadgeActive : styles.countBadgeInactive,
              ]}
            >
              <Text
                style={[
                  styles.countBadgeText,
                  activeSegment === 'matches' ? styles.countBadgeTextActive : styles.countBadgeTextInactive,
                ]}
              >
                {matches.length}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setActiveSegment('invitations')}
            style={[
              styles.segmentPill,
              activeSegment === 'invitations' && styles.segmentPillActive,
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                activeSegment === 'invitations' && styles.segmentLabelActive,
              ]}
            >
              Invitations
            </Text>
            <View style={styles.countBadgeCoral}>
              <Text style={styles.countBadgeCoralText}>{invitations.length}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Global toast handled at App root */}

      {/* ═══════════════════════════════════════════════════════════════
          3. SCROLLABLE FEED CONTENT
         ═══════════════════════════════════════════════════════════════ */}
      <ScrollView
        style={styles.feedScroll}
        contentContainerStyle={[
          styles.feedScrollContent,
          { paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(matchesLoading)}
            onRefresh={() => {
              if (refreshMatchesAndInvitations) refreshMatchesAndInvitations();
            }}
            tintColor={COLORS.btnYellow}
          />
        }
      >
        {activeSegment === 'matches' ? (
          <>
            {/* Top Featured Pending Invitation (Rendered from real live invitations) */}
            {invitations.length > 0 ? (
              <View style={styles.pendingInviteSection}>
                {renderInvitationCard(invitations[0], true)}
              </View>
            ) : null}

            {/* Active Mutual Matches Clean Section Header (No fake sort control) */}
            <View style={styles.mutualSectionHeader}>
              <View style={styles.mutualLeftHeader}>
                <Text style={styles.mutualSectionTitle}>Active Mutual Matches</Text>
                <View style={styles.mutualCountPill}>
                  <Text style={styles.mutualCountText}>{matches.length} mutual</Text>
                </View>
              </View>
            </View>

            {/* Matches List or Empty State */}
            {matches.length > 0 ? (
              matches.map((m) => renderMatchCard(m))
            ) : (
              <EmptyStateCard
                title="No Mutual Matches Yet"
                description="Keep swiping in Discover to unlock direct chats with aligned developers."
                actionLabel="Explore in Discover"
                onAction={() => {
                  if (onNavigateToDiscover) {
                    onNavigateToDiscover();
                  } else if (refreshMatchesAndInvitations) {
                    refreshMatchesAndInvitations();
                  }
                }}
                style={{ marginTop: 16 }}
              />
            )}
          </>
        ) : (
          /* ─── INVITATIONS TAB VIEW ─── */
          <>
            <View style={styles.invitesSectionHeader}>
              <Text style={styles.mutualSectionTitle}>Pending Project Invitations</Text>
              <View style={styles.mutualCountPill}>
                <Text style={styles.mutualCountText}>{invitations.length} pending</Text>
              </View>
            </View>

            {invitations.length > 0 ? (
              invitations.map((inv) => renderInvitationCard(inv, false))
            ) : (
              <EmptyStateCard
                title="Zero Pending Invitations"
                description="No pending squad invitations. When leaders invite you to build, they will appear here."
                actionLabel="Find Collaborators"
                onAction={() => {
                  if (onNavigateToDiscover) {
                    onNavigateToDiscover();
                  } else if (refreshMatchesAndInvitations) {
                    refreshMatchesAndInvitations();
                  }
                }}
                style={{ marginTop: 16 }}
              />
            )}
          </>
        )}
      </ScrollView>

      {/* ═══════════════════════════════════════════════════════════════
          4. INVITATION DETAILS MODAL (100% Dynamic Database-Driven)
         ═══════════════════════════════════════════════════════════════ */}
      <Modal
        visible={!!selectedInviteDetail}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedInviteDetail(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.invModalCard, BRUTAL_SHADOWS.md]}>
            {/* Header: Mail icon + PROJECT INVITATION + Close X */}
            <View style={styles.invModalHeader}>
              <View style={styles.invModalTitleRow}>
                <DoodleFolder size={16} color="#854D0E" fillColor="#FEF08A" style={{ marginRight: 6 }} />
                <Text style={styles.invModalTitleText}>PROJECT INVITATION</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => setSelectedInviteDetail(null)}
                style={styles.modalCloseCircle}
              >
                <DoodleCross size={12} color={COLORS.ink} />
              </TouchableOpacity>
            </View>

            {selectedInviteDetail && (() => {
              // Resolve sender (inviter / project owner)
              const sender = getDeveloper(
                selectedInviteDetail.senderId,
                selectedInviteDetail.senderName
              );
              const senderName =
                selectedInviteDetail.senderName || sender?.name || 'Project Lead';
              const senderRole =
                selectedInviteDetail.senderRole || sender?.role || 'Project Lead';
              const senderAvatar =
                selectedInviteDetail.senderAvatar || sender?.avatar;
              const invitedRole =
                selectedInviteDetail.developerRole || 'Developer';
              const hasScore =
                typeof selectedInviteDetail.matchScore === 'number' &&
                selectedInviteDetail.matchScore > 0;
              const isOnline =
                sender?.status === 'Online' || selectedInviteDetail.status === 'Online';

              // Resolve associated real project from database
              const proj = getProject(
                selectedInviteDetail.projectId,
                selectedInviteDetail.projectName
              );
              const projectTitle =
                selectedInviteDetail.projectName || proj?.title || 'Project';
              const projectDescription =
                selectedInviteDetail.projectDescription ||
                proj?.description ||
                '';
              const category =
                selectedInviteDetail.category || proj?.category || null;
              const duration =
                selectedInviteDetail.duration ||
                proj?.duration ||
                proj?.timeline ||
                null;
              const teamCapacity =
                selectedInviteDetail.teamSize
                  ? `${proj?.members?.length || 1}/${selectedInviteDetail.teamSize} members`
                  : proj?.teamSize && proj?.members?.length
                  ? `${proj.members.length}/${proj.teamSize} members`
                  : proj?.members?.length
                  ? `${proj.members.length} members`
                  : null;

              const techSkills =
                Array.isArray(selectedInviteDetail.skills) &&
                selectedInviteDetail.skills.length > 0
                  ? selectedInviteDetail.skills
                  : Array.isArray(selectedInviteDetail.requiredSkills) &&
                    selectedInviteDetail.requiredSkills.length > 0
                  ? selectedInviteDetail.requiredSkills
                  : Array.isArray(proj?.technologies) &&
                    proj.technologies.length > 0
                  ? proj.technologies
                  : Array.isArray(proj?.requiredSkills) &&
                    proj.requiredSkills.length > 0
                  ? proj.requiredSkills
                  : Array.isArray(sender?.skills)
                  ? sender.skills
                  : [];

              const hasMessage =
                typeof selectedInviteDetail.message === 'string' &&
                selectedInviteDetail.message.trim().length > 0;

              const sharedFocus =
                Array.isArray(sender?.interests) && sender.interests.length > 0
                  ? sender.interests.slice(0, 2).join(' & ')
                  : null;

              return (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.invModalScrollContent}>
                  {/* Sender Profile Header Card */}
                  <View style={styles.invDevHeaderCard}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        const d = selectedInviteDetail;
                        setSelectedInviteDetail(null);
                        handleOpenDevProfile(d.senderId || d.developerId, {
                          id: d.senderId,
                          name: senderName,
                          role: senderRole,
                          avatar: senderAvatar,
                          ...sender,
                        });
                      }}
                      style={styles.avatarWrapper}
                    >
                      {senderAvatar ? (
                        <Image source={{ uri: senderAvatar }} style={styles.invDevAvatar} />
                      ) : (
                        <View style={[styles.invDevAvatar, styles.avatarFallback]}>
                          <Text style={styles.avatarFallbackText}>
                            {senderName.charAt(0)?.toUpperCase() || 'P'}
                          </Text>
                        </View>
                      )}
                      {isOnline ? <OnlineDot size={14} /> : null}
                    </TouchableOpacity>

                    <View style={styles.invDevHeaderInfo}>
                      <View style={styles.invDevNameBadgeRow}>
                        <Text style={styles.invDevName}>{senderName}</Text>
                        <VectorVerifiedBadge size={16} />
                      </View>
                      <Text style={styles.invDevRoleText} numberOfLines={1}>
                        Invited by {senderRole}
                      </Text>
                    </View>

                    <View style={styles.invRightScoreCol}>
                      {hasScore ? (
                        <View style={styles.invScoreMintPill}>
                          <View style={styles.scoreGreenDot} />
                          <Text style={styles.invScoreMintText}>{selectedInviteDetail.matchScore}% Match</Text>
                        </View>
                      ) : null}
                      {selectedInviteDetail.timeAgo ? (
                        <Text style={styles.invTimeAgoMuted}>{selectedInviteDetail.timeAgo}</Text>
                      ) : null}
                    </View>
                  </View>

                  {/* Project Info Block (Dynamically rendered with real tech stack) */}
                  <View style={styles.invProjectInfoCard}>
                    <View style={styles.invProjectHeaderLine}>
                      <View style={styles.invProjectTitleWrap}>
                        <View style={styles.goldDot} />
                        <Text style={styles.invProjectTitle}>{projectTitle}</Text>
                      </View>
                      {category ? (
                        <View style={styles.webPlatformPill}>
                          <Text style={styles.webPlatformText}>{category}</Text>
                        </View>
                      ) : null}
                      {duration ? (
                        <Text style={styles.invCommitmentText}>{duration}</Text>
                      ) : null}
                    </View>

                    <View style={styles.invRoleMembersLine}>
                      <Text style={styles.invRoleText}>
                        Role: <Text style={styles.invRoleTextBold}>{invitedRole}</Text>
                      </Text>
                      {teamCapacity ? (
                        <Text style={styles.invMembersCountText}>{teamCapacity}</Text>
                      ) : null}
                    </View>

                    {/* About this build / Project description */}
                    {projectDescription ? (
                      <View style={styles.invProjectDescWrap}>
                        <Text style={styles.invProjectDescTitle}>ABOUT THIS BUILD</Text>
                        <Text style={styles.invProjectDescText}>{projectDescription}</Text>
                      </View>
                    ) : null}

                    {/* Dynamic Tech stack skill pills */}
                    {techSkills.length > 0 ? (
                      <View style={styles.invTechStackWrap}>
                        <Text style={styles.invTechStackTitle}>REQUIRED TECH STACK</Text>
                        <View style={styles.invSkillRow}>
                          {techSkills.map((tag, tIdx) => (
                            <SkillTag
                              key={`${tag}-${tIdx}`}
                              label={tag}
                              theme={tIdx % 2 === 0 ? 'blue' : 'green'}
                              size="sm"
                              shape="pill"
                              style={{ marginRight: 6, marginBottom: 6 }}
                            />
                          ))}
                        </View>
                      </View>
                    ) : null}
                  </View>

                  {/* Dynamic Quote Box (Rendered ONLY when invitation contains a real message) */}
                  {hasMessage ? (
                    <View style={styles.invQuoteCard}>
                      <Text style={styles.bigQuoteMark}>"</Text>
                      <Text style={styles.invFullQuoteMessage}>
                        {selectedInviteDetail.message.trim()}
                      </Text>
                    </View>
                  ) : null}

                  {/* Dynamic Shared Focus Capsule (Rendered ONLY when shared interests exist) */}
                  {sharedFocus ? (
                    <View style={styles.sharedFocusCapsule}>
                      <ChemistryBadgeIcon size={18} color="#1E40AF" />
                      <Text style={styles.sharedFocusText}>
                        Shared interests in {sharedFocus}
                      </Text>
                    </View>
                  ) : null}

                  {/* Bottom Action Buttons */}
                  <View style={styles.invModalActionsRow}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => handleReject(selectedInviteDetail.id, senderName)}
                      style={styles.invModalDeclineBtn}
                      disabled={actionLoadingId === selectedInviteDetail.id}
                    >
                      <Text style={styles.invModalDeclineText}>Decline</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => handleAccept(selectedInviteDetail)}
                      style={styles.invModalAcceptBtn}
                      disabled={actionLoadingId === selectedInviteDetail.id}
                    >
                      <DoodleCheck size={14} color={COLORS.ink} style={{ marginRight: 6 }} />
                      <Text style={styles.invModalAcceptText}>Accept Invite</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              );
            })()}
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════
          5. "IT'S A MATCH!" CELEBRATION MODAL (100% Dynamic Database-Driven)
         ═══════════════════════════════════════════════════════════════ */}
      <Modal
        visible={!!pendingMatchCelebration}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingMatchCelebration(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.celebrationCard, BRUTAL_SHADOWS.md]}>
            {/* Top Close Button */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setPendingMatchCelebration(null)}
              style={styles.celebrationCloseBtn}
            >
              <DoodleCross size={12} color={COLORS.ink} />
            </TouchableOpacity>

            {/* Top Chemistry Node Badge */}
            <View style={styles.chemistryNodeBadge}>
              <ChemistryBadgeIcon size={26} color="#854D0E" />
            </View>

            {/* Dynamic Headline */}
            <Text style={styles.celebrationHeading}>It's a Match!</Text>
            <Text style={styles.celebrationSubtitle}>
              You and{' '}
              <Text style={styles.boldUnderline}>
                {pendingMatchCelebration?.developerName || 'your partner'}
              </Text>{' '}
              are now connected to build together.
            </Text>

            {/* Two Connected Avatars Row (Real authenticated user + real matched developer) */}
            <View style={styles.connectedAvatarsRow}>
              {/* Authenticated User Avatar */}
              <View style={styles.avatarWithLabel}>
                <View style={styles.avatarBorderRing}>
                  {currentUser?.avatar ? (
                    <Image source={{ uri: currentUser.avatar }} style={styles.bigAvatarImg} />
                  ) : (
                    <View style={[styles.bigAvatarImg, styles.avatarFallback]}>
                      <Text style={styles.avatarFallbackText}>
                        {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </Text>
                    </View>
                  )}
                  <View style={styles.greenCheckBadge}>
                    <DoodleCheck size={11} color="#FFFFFF" />
                  </View>
                </View>
                <Text style={styles.avatarNameLabel}>{currentUser?.name || 'You'}</Text>
                {currentUser?.role ? (
                  <Text style={styles.avatarRoleLabel}>{currentUser.role}</Text>
                ) : null}
              </View>

              {/* Center Heart Connector Node */}
              <View style={[styles.heartConnectorNode, BRUTAL_SHADOWS.xs]}>
                <VectorHeart size={14} color="#18181B" />
              </View>

              {/* Matched Developer Avatar */}
              <View style={styles.avatarWithLabel}>
                <View style={styles.avatarBorderRing}>
                  {pendingMatchCelebration?.developerAvatar ? (
                    <Image
                      source={{ uri: pendingMatchCelebration.developerAvatar }}
                      style={styles.bigAvatarImg}
                    />
                  ) : (
                    <View style={[styles.bigAvatarImg, styles.avatarFallback]}>
                      <Text style={styles.avatarFallbackText}>
                        {pendingMatchCelebration?.developerName?.charAt(0)?.toUpperCase() || 'D'}
                      </Text>
                    </View>
                  )}
                  <VectorVerifiedBadge size={16} />
                </View>
                <Text style={styles.avatarNameLabel}>
                  {pendingMatchCelebration?.developerName || 'Partner'}
                </Text>
                {pendingMatchCelebration?.developerRole ? (
                  <Text style={styles.avatarRoleLabel}>
                    {pendingMatchCelebration.developerRole}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Real Match Score Capsule (Rendered ONLY when real score exists) */}
            {typeof pendingMatchCelebration?.matchScore === 'number' &&
            pendingMatchCelebration.matchScore > 0 ? (
              <View style={styles.chemistryScorePill}>
                <DoodleSparkle size={13} color="#854D0E" style={{ marginRight: 6 }} />
                <Text style={styles.chemistryScoreText}>
                  {pendingMatchCelebration.matchScore}% Match Alignment
                </Text>
              </View>
            ) : null}

            {/* Matched Project Box (Dynamically resolved from real project and developer attributes) */}
            {(() => {
              const matchedProject = getProject(
                pendingMatchCelebration?.projectId,
                pendingMatchCelebration?.projectName
              );
              const matchedDev = getDeveloper(
                pendingMatchCelebration?.developerId,
                pendingMatchCelebration?.developerName
              );

              const category =
                matchedProject?.category || pendingMatchCelebration?.category || null;
              const projectTitle =
                pendingMatchCelebration?.projectName || matchedProject?.title || 'Project';
              const description =
                pendingMatchCelebration?.projectDescription ||
                matchedProject?.description ||
                matchedDev?.bio ||
                '';
              const projectSkills =
                Array.isArray(matchedProject?.technologies) && matchedProject.technologies.length > 0
                  ? matchedProject.technologies
                  : Array.isArray(pendingMatchCelebration?.skills) &&
                    pendingMatchCelebration.skills.length > 0
                  ? pendingMatchCelebration.skills
                  : Array.isArray(matchedDev?.skills)
                  ? matchedDev.skills
                  : [];

              return (
                <View style={styles.celebrationProjectBox}>
                  <View style={styles.celebrationProjectHeader}>
                    <View style={styles.projectHeaderLeft}>
                      <DoodleFolder
                        size={14}
                        color="#2563EB"
                        fillColor="#DBEAFE"
                        style={{ marginRight: 6 }}
                      />
                      <Text style={styles.matchedProjectTitle}>
                        Matched on {projectTitle}
                      </Text>
                    </View>
                    {category ? (
                      <View style={styles.aiToolsBadge}>
                        <Text style={styles.aiToolsBadgeText}>{category}</Text>
                      </View>
                    ) : null}
                  </View>

                  {description ? (
                    <Text style={styles.celebrationDescription} numberOfLines={2}>
                      {description}
                    </Text>
                  ) : null}

                  {projectSkills.length > 0 ? (
                    <View style={styles.celebrationSkillsRow}>
                      {projectSkills.slice(0, 4).map((sk) => (
                        <View key={sk} style={styles.whiteSkillCapsule}>
                          <Text style={styles.whiteSkillText}>{sk}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })()}

            {/* Action Buttons */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                const matchToOpen = pendingMatchCelebration;
                setPendingMatchCelebration(null);
                handleOpenMatchChat(matchToOpen);
              }}
              style={[styles.celebrationChatBtn, BRUTAL_SHADOWS.sm]}
            >
              <VectorMessageIcon size={16} color={COLORS.ink} />
              <Text style={styles.celebrationChatBtnText}>Send a Message</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setPendingMatchCelebration(null)}
              style={styles.keepBrowsingBtn}
            >
              <Text style={styles.keepBrowsingBtnText}>Keep Browsing</Text>
            </TouchableOpacity>

            {/* Clean, actionable discussion prompt */}
            <View style={styles.celebrationFooterHint}>
              <Text style={styles.celebrationFooterText}>
                Start the discussion in project chat to kick off collaboration.
              </Text>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Stylesheet ───────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },

  // ── Header ──
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: COLORS.canvas,
  },
  brandingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#18181B',
    letterSpacing: -0.3,
  },
  filterActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Section Title & Segmented Control ──
  sectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 14,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#18181B',
    letterSpacing: -0.5,
  },
  mainSubtitle: {
    fontSize: 13.5,
    color: '#6B7280',
    marginTop: 2,
    marginBottom: 14,
  },
  segmentedControlWrap: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
    padding: 3,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  segmentPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9999,
    gap: 6,
  },
  segmentPillActive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#18181B',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
      web: {
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      },
    }),
  },
  segmentLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
  },
  segmentLabelActive: {
    color: '#18181B',
    fontWeight: '800',
  },
  countBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 9999,
    minWidth: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeActive: {
    backgroundColor: '#F3F4F6',
  },
  countBadgeInactive: {
    backgroundColor: '#E5E7EB',
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  countBadgeTextActive: {
    color: '#18181B',
  },
  countBadgeTextInactive: {
    color: '#6B7280',
  },
  countBadgeCoral: {
    backgroundColor: '#FF4B4B',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 9999,
    minWidth: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeCoralText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  // ── Toast ──
  toastContainer: {
    position: 'absolute',
    top: 70,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#18181B',
    zIndex: 999,
  },
  toastText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#18181B',
  },

  // ── Feed Scroll ──
  feedScroll: {
    flex: 1,
  },
  feedScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },

  // ── Pending Invitation Preview ──
  pendingInviteSection: {
    marginBottom: 16,
  },
  inviteCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 16,
    marginBottom: 12,
  },
  inviteCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  devAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF08A',
  },
  avatarFallbackText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#18181B',
  },
  avatarBlueBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  inviteMetaCol: {
    flex: 1,
  },
  inviteLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  inviteTagText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#2563EB',
    letterSpacing: 0.4,
  },
  inviteTimeAgo: {
    fontSize: 11.5,
    color: '#6B7280',
    fontWeight: '600',
  },
  inviteDevName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#18181B',
  },
  inviteQuoteBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 12,
    marginTop: 12,
    marginBottom: 12,
  },
  inviteContextText: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
    marginBottom: 4,
  },
  inviteProjectHighlight: {
    fontWeight: '800',
    color: '#18181B',
  },
  inviteRoleHighlight: {
    fontWeight: '800',
    color: '#2563EB',
  },
  inviteQuoteText: {
    fontSize: 12.5,
    color: '#1F2937',
    fontStyle: 'italic',
    lineHeight: 18,
    marginTop: 4,
  },
  inviteCardSkillsWrap: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  inviteCardSkillsLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  inviteCardSkillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  moreSkillsPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 9999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginBottom: 4,
  },
  moreSkillsText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
  },
  inviteActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  inviteDeclineBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 9999,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteDeclineBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B5563',
  },
  inviteAcceptBtn: {
    flex: 1.3,
    backgroundColor: '#F5B731',
    borderWidth: 2,
    borderColor: '#18181B',
    borderRadius: 9999,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteAcceptBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#18181B',
  },

  // ── Active Mutual Matches Section (Clean Header, No Fake Sort Button) ──
  mutualSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 14,
  },
  invitesSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  mutualLeftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mutualSectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#18181B',
  },
  mutualCountPill: {
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mutualCountText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4B5563',
  },

  // ── Match Cards ──
  matchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 16,
    marginBottom: 14,
  },
  matchCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  matchAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  matchInfoCol: {
    flex: 1,
    marginRight: 6,
  },
  matchNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  matchDevName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#18181B',
  },
  matchScoreIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  matchScoreRedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF4B4B',
  },
  matchScoreText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#18181B',
  },
  matchSubtitle: {
    fontSize: 12.5,
    color: '#6B7280',
    marginTop: 2,
  },
  matchProjectHighlight: {
    color: '#18181B',
    fontWeight: '700',
  },
  moreOptionsBtn: {
    padding: 4,
  },
  threeDotsWrap: {
    flexDirection: 'row',
    gap: 3,
  },
  dotItem: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#9CA3AF',
  },
  matchBioText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
    marginTop: 10,
    marginBottom: 12,
  },
  matchSkillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillPillMargin: {
    marginRight: 6,
    marginBottom: 6,
  },
  cardSeparator: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 12,
  },
  matchActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  viewProfileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 9999,
    paddingVertical: 9,
    gap: 6,
  },
  viewProfileBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#18181B',
  },
  messageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 9999,
    paddingVertical: 9,
    borderWidth: 1.5,
    borderColor: '#1D4ED8',
    gap: 6,
  },
  messageBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // ── Invitation Details Modal ──
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 9, 11, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  invModalCard: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 20,
  },
  invModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  invModalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  invModalTitleText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#854D0E',
    letterSpacing: 0.5,
  },
  modalCloseCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  invModalScrollContent: {
    paddingTop: 16,
    paddingBottom: 8,
  },
  invDevHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  invDevAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  invDevHeaderInfo: {
    flex: 1,
    marginLeft: 10,
  },
  invDevNameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  invDevName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#18181B',
  },
  invDevRoleText: {
    fontSize: 12.5,
    color: '#6B7280',
    marginTop: 2,
  },
  invRightScoreCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  invScoreMintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#86EFAC',
    gap: 4,
  },
  scoreGreenDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#16A34A',
  },
  invScoreMintText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#166534',
  },
  invTimeAgoMuted: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  invProjectInfoCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  invProjectHeaderLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  invProjectTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  goldDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F5B731',
  },
  invProjectTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#18181B',
  },
  webPlatformPill: {
    backgroundColor: '#E0F2FE',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  webPlatformText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
  },
  invCommitmentText: {
    fontSize: 12,
    color: '#6B7280',
  },
  invRoleMembersLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  invRoleText: {
    fontSize: 12.5,
    color: '#4B5563',
  },
  invRoleTextBold: {
    fontWeight: '800',
    color: '#18181B',
  },
  invMembersCountText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  invProjectDescWrap: {
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  invProjectDescTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  invProjectDescText: {
    fontSize: 12.5,
    color: '#334155',
    lineHeight: 18,
  },
  invTechStackWrap: {
    marginTop: 4,
  },
  invTechStackTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  invSkillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  invQuoteCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    marginBottom: 12,
  },
  bigQuoteMark: {
    fontSize: 28,
    lineHeight: 24,
    fontWeight: '900',
    color: '#F5B731',
    marginBottom: 4,
  },
  invFullQuoteMessage: {
    fontSize: 13,
    color: '#1F2937',
    lineHeight: 19,
  },
  sharedFocusCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    gap: 8,
    marginBottom: 16,
  },
  sharedFocusText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1E40AF',
    flex: 1,
  },
  invModalActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  invModalDeclineBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 9999,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  invModalDeclineText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#374151',
  },
  invModalAcceptBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5B731',
    borderWidth: 2,
    borderColor: '#18181B',
    borderRadius: 9999,
    paddingVertical: 11,
  },
  invModalAcceptText: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#18181B',
  },

  // ── "It's a Match!" Celebration Modal ──
  celebrationCard: {
    width: '100%',
    backgroundColor: COLORS.canvas,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 22,
    alignItems: 'center',
  },
  celebrationCloseBtn: {
    position: 'absolute',
    top: 18,
    right: 18,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  chemistryNodeBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FEF9C3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#FDE047',
  },
  celebrationHeading: {
    fontSize: 26,
    fontWeight: '900',
    color: '#18181B',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  celebrationSubtitle: {
    fontSize: 13.5,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 18,
    lineHeight: 18,
  },
  boldUnderline: {
    fontWeight: '800',
    color: '#18181B',
  },
  connectedAvatarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarWithLabel: {
    alignItems: 'center',
  },
  avatarBorderRing: {
    position: 'relative',
    padding: 3,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: '#F5B731',
  },
  bigAvatarImg: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FFFFFF',
  },
  greenCheckBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  heartConnectorNode: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5B731',
    borderWidth: 2,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: -10,
    zIndex: 5,
  },
  avatarNameLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#18181B',
    marginTop: 6,
  },
  avatarRoleLabel: {
    fontSize: 11.5,
    color: '#6B7280',
  },
  chemistryScorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF9C3',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1.5,
    borderColor: '#FDE047',
    marginBottom: 14,
  },
  chemistryScoreText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#854D0E',
  },
  celebrationProjectBox: {
    width: '100%',
    backgroundColor: '#EFF6FF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    padding: 14,
    marginBottom: 16,
  },
  celebrationProjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  projectHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  matchedProjectTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#18181B',
  },
  aiToolsBadge: {
    backgroundColor: '#E0E7FF',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  aiToolsBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#4338CA',
  },
  celebrationDescription: {
    fontSize: 12.5,
    color: '#374151',
    lineHeight: 17,
    marginBottom: 10,
  },
  celebrationSkillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  whiteSkillCapsule: {
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  whiteSkillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
  },
  celebrationChatBtn: {
    width: '100%',
    backgroundColor: '#F5B731',
    borderRadius: 9999,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: '#18181B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  celebrationChatBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#18181B',
  },
  keepBrowsingBtn: {
    paddingVertical: 8,
  },
  keepBrowsingBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B5563',
  },
  celebrationFooterHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  celebrationFooterText: {
    fontSize: 11.5,
    color: '#6B7280',
    textAlign: 'center',
  },
});
