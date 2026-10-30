import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from 'react-native';
import {
  COLORS,
  BORDER_RADIUS,
  BORDERS,
  BRUTAL_SHADOWS,
  FONTS,
  SPACING,
} from '../styles/theme';
import DeveloperCard from '../components/DeveloperCard';
import SwipeableCard from '../components/SwipeableCard';
import SwipeControls from '../components/SwipeControls';
import BrutalButton from '../components/BrutalButton';
import BrutalModal from '../components/BrutalModal';
import BrutalInput from '../components/BrutalInput';
import SkillTag from '../components/SkillTag';
import EmptyStateCard from '../components/EmptyStateCard';
import ProjectPickerSheet from '../components/ProjectPickerSheet';
import {
  DoodleStar,
  DoodleSparkle,
  DoodleCode,
  DoodleCross,
} from '../components/DoodleElements';
import { useApp } from '../context/AppContext';
import DevDateLogo from '../components/DevDateLogo';

// Code-split NotificationsList loaded on-demand when notifications modal opens
const NotificationsList = React.lazy(() => import('../components/NotificationsList'));
import { recordSwipeApi, createInvitationApi } from '../utils/api';

// Pure React Native Bell Icon for Activity Feed / Notifications
function BellIcon({ size = 18, color = '#4B5563' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.72,
          height: size * 0.65,
          borderTopLeftRadius: size * 0.36,
          borderTopRightRadius: size * 0.36,
          borderWidth: 1.8,
          borderColor: color,
          borderBottomWidth: 0,
        }}
      />
      <View
        style={{
          width: size * 0.95,
          height: 1.8,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
      <View
        style={{
          width: 4,
          height: 2.5,
          borderBottomLeftRadius: 2,
          borderBottomRightRadius: 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

// DevDate Logo Badge (icon.svg)
function TerminalLogoBadge({ size = 38 }) {
  return (
    <DevDateLogo
      size={size}
      borderRadius={11}
      style={styles.logoSquircle}
    />
  );
}

/**
 * HomeScreen — High-Fidelity Redesigned Discover Deck
 * Conforms to devd/assets/Redesigned-UI/Main-screens/DevDate - Discover@2x.png
 * and devd/assets/Redesigned-UI/Others/DevDate - Discover Deck Exhausted@2x.png.
 * ZERO Unicode emojis.
 */
export default function HomeScreen({
  onNavigateToProjects,
  onNavigateToMatches,
  onNavigateToProfile,
  onOpenChat,
}) {
  const {
    activeProject,
    projects,
    currentUser,
    setActiveProjectId,
    availableDevelopersForActiveProject,
    discoveryLoading,
    discoveryError,
    loadDiscoveryDevelopers,
    skipDeveloper,
    unskipDeveloper,
    uninviteDeveloper,
    inviteDeveloper,
    resetDiscoveryForProject,
    unreadNotificationsCount,
    loadNotifications,
    markNotificationAsRead,
    setSelectedDeveloperForProfile,
    showToast,
  } = useApp();

  const handleNotificationPress = async (n) => {
    if (!n) return;

    // 1. Mark as read on backend & update local state
    if (markNotificationAsRead && n.id) {
      await markNotificationAsRead(n.id);
    }

    // 2. Close modal
    setNotificationsVisible(false);

    // 3. Perform relevant action / navigation
    const type = (n.type || '').toUpperCase();
    if (
      type === 'INVITATION_RECEIVED' ||
      type === 'INVITATION_ACCEPTED' ||
      type === 'INVITATION_REJECTED' ||
      type === 'INVITATION_WITHDRAWN' ||
      type === 'INVITATION'
    ) {
      if (onNavigateToMatches) {
        onNavigateToMatches();
      }
    } else if (
      type === 'MESSAGE' ||
      type === 'NEW_MESSAGE' ||
      type === 'MATCH_CREATED' ||
      type === 'MATCH'
    ) {
      if (n.matchId && onOpenChat) {
        onOpenChat(n.matchId);
      } else if (onNavigateToMatches) {
        onNavigateToMatches();
      }
    } else if (n.projectId && onNavigateToProjects) {
      onNavigateToProjects();
    }
  };

  const [history, setHistory] = useState([]);
  const [inviteModalData, setInviteModalData] = useState(null);
  const [customInviteNote, setCustomInviteNote] = useState('');
  const [isProcessingSwipe, setIsProcessingSwipe] = useState(false);

  // Modals
  const [projectPickerVisible, setProjectPickerVisible] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('ALL');

  // Recruitment Eligibility checks
  const isProjectClosed = activeProject?.status === 'CLOSED';
  const projectMembersCount = activeProject?.membersCount || (Array.isArray(activeProject?.members) ? activeProject.members.length : 1);
  const projectMaxCapacity = activeProject?.maxMembers || activeProject?.teamSize?.max || 4;
  const isProjectFull = projectMembersCount >= projectMaxCapacity;
  const hasNoProjects = !projects || projects.length === 0;
  const canRecruit = !hasNoProjects && !isProjectClosed && !isProjectFull;

  // Filter developers based on selected role filter
  const filteredDevs = availableDevelopersForActiveProject.filter((dev) => {
    if (selectedRoleFilter === 'ALL') return true;
    return (dev.role || '').toLowerCase().includes(selectedRoleFilter.toLowerCase());
  });

  // Top developer of the active project deck
  const currentDev = canRecruit ? filteredDevs[0] : null;

  const handlePass = async () => {
    if (isProcessingSwipe) return;
    if (!canRecruit) {
      showToast(isProjectClosed ? 'PROJECT IS CLOSED' : 'TEAM IS FULL', COLORS.coralHero);
      return;
    }
    if (!currentDev) return;

    const devToPass = currentDev;
    setIsProcessingSwipe(true);

    // 1. Advance deck locally immediately
    skipDeveloper(devToPass.id);
    showToast('PASSED', '#64748B');

    setHistory((prev) => [
      ...prev,
      {
        dev: devToPass,
        action: 'PASS',
        projectId: activeProject?.id,
        invitationId: null,
      },
    ]);

    // 2. Persist to backend asynchronously
    try {
      const isRealProject = activeProject?.id && /^[0-9a-fA-F]{24}$/.test(activeProject.id);
      if (isRealProject) {
        const token = currentUser?.token || null;
        const uid = currentUser?._id || currentUser?.id;
        recordSwipeApi(
          activeProject.id,
          devToPass._id || devToPass.id,
          'PASS',
          token,
          uid
        ).catch((err) => console.error('recordSwipeApi PASS error:', err));
      }
    } catch (err) {
      console.error('handlePass error:', err);
    } finally {
      setIsProcessingSwipe(false);
    }
  };

  const handleLike = async () => {
    if (isProcessingSwipe) return;
    if (!canRecruit) {
      showToast(isProjectClosed ? 'PROJECT IS CLOSED' : 'TEAM IS FULL', COLORS.coralHero);
      return;
    }
    if (!currentDev) return;

    const devToLike = currentDev;
    setIsProcessingSwipe(true);

    // 1. Advance deck locally immediately & open invitation note dialog
    inviteDeveloper(devToLike);
    setInviteModalData({
      id: devToLike.id || devToLike._id,
      name: devToLike.name,
      role: devToLike.role,
      avatar: devToLike.avatar,
      isSuper: false,
    });
    setCustomInviteNote('');

    setHistory((prev) => [
      ...prev,
      {
        dev: devToLike,
        action: 'INVITE',
        projectId: activeProject?.id,
        invitationId: null,
      },
    ]);

    // 2. Persist to backend asynchronously
    try {
      const isRealProject = activeProject?.id && /^[0-9a-fA-F]{24}$/.test(activeProject.id);
      if (isRealProject) {
        const token = currentUser?.token || null;
        const uid = currentUser?._id || currentUser?.id;

        recordSwipeApi(
          activeProject.id,
          devToLike._id || devToLike.id,
          'INTERESTED',
          token,
          uid
        ).catch((err) => console.error('recordSwipeApi LIKE error:', err));

        createInvitationApi(
          activeProject.id,
          devToLike._id || devToLike.id,
          'Hey! Would love to collaborate on this project.',
          token,
          uid
        ).catch((err) => console.error('createInvitationApi error:', err));
      }
    } catch (err) {
      console.error('handleLike error:', err);
    } finally {
      setIsProcessingSwipe(false);
    }
  };

  const handleSuperLike = async () => {
    if (isProcessingSwipe) return;
    if (!canRecruit) {
      showToast(isProjectClosed ? 'PROJECT IS CLOSED' : 'TEAM IS FULL', COLORS.coralHero);
      return;
    }
    if (!currentDev) return;

    const devToLike = currentDev;
    setIsProcessingSwipe(true);

    inviteDeveloper(devToLike, true);
    setInviteModalData({
      id: devToLike.id || devToLike._id,
      name: devToLike.name,
      role: devToLike.role,
      avatar: devToLike.avatar,
      isSuper: true,
    });
    setCustomInviteNote('');

    setHistory((prev) => [
      ...prev,
      {
        dev: devToLike,
        action: 'SUPER',
        projectId: activeProject?.id,
        invitationId: null,
      },
    ]);

    try {
      const isRealProject = activeProject?.id && /^[0-9a-fA-F]{24}$/.test(activeProject.id);
      if (isRealProject) {
        const token = currentUser?.token || null;
        const uid = currentUser?._id || currentUser?.id;

        recordSwipeApi(
          activeProject.id,
          devToLike._id || devToLike.id,
          'INTERESTED',
          token,
          uid
        ).catch((err) => console.error('recordSwipeApi SUPERLIKE error:', err));

        createInvitationApi(
          activeProject.id,
          devToLike._id || devToLike.id,
          'Super-invited you to collaborate on our squad!',
          token,
          uid
        ).catch((err) => console.error('createInvitationApi super error:', err));
      }
    } catch (err) {
      console.error('handleSuperLike error:', err);
    } finally {
      setIsProcessingSwipe(false);
    }
  };

  const handleRewind = async () => {
    if (history.length === 0) {
      showToast('NO ACTIONS TO UNDO', COLORS.coralHero);
      return;
    }
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));

    if (last.action === 'PASS') {
      unskipDeveloper(last.dev.id);
      showToast(`RESTORED ${last.dev.name.toUpperCase()}`, COLORS.yellowHero);
    } else if (last.action === 'INVITE' || last.action === 'SUPER') {
      uninviteDeveloper(last.dev.id);
      showToast(`UNINVITED ${last.dev.name.toUpperCase()}`, COLORS.yellowHero);
    }
  };

  const handleResetDeck = () => {
    if (activeProject) {
      resetDiscoveryForProject(activeProject.id);
      showToast('DISCOVERY DECK RESET', COLORS.yellowHero);
    }
  };

  const handleOpenDevProfile = (dev) => {
    if (setSelectedDeveloperForProfile) {
      setSelectedDeveloperForProfile(dev);
    }
    if (onNavigateToProfile) {
      onNavigateToProfile(dev);
    }
  };

  const handleConfirmCustomInvitation = () => {
    if (inviteModalData && customInviteNote.trim()) {
      showToast(`INVITATION SENT WITH NOTE!`, COLORS.mintGreen);
    }
    setInviteModalData(null);
  };

  return (
    <View style={styles.container}>
      {/* 1. TOP HEADER (DevDate Branding + Sliders Filter strictly matching Screenshot 2) */}
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <TerminalLogoBadge size={38} />
          <Text style={styles.brandTitle}>DevDate</Text>
        </View>

        <View style={styles.headerRightActions}>
          {/* Notifications Feed Button */}
          <TouchableOpacity
            activeOpacity={0.78}
            onPress={() => {
              if (loadNotifications) loadNotifications();
              setNotificationsVisible(true);
            }}
            style={styles.headerCircleBtn}
            accessibilityRole="button"
            accessibilityLabel="Open notifications activity feed"
          >
            <BellIcon size={17} color="#4B5563" />
            {unreadNotificationsCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Sliders Filter Button matching Screenshot 2 */}
          <TouchableOpacity
            activeOpacity={0.78}
            onPress={() => setFilterModalVisible(true)}
            style={[
              styles.headerCircleBtn,
              selectedRoleFilter !== 'ALL' && styles.filterBtnActive,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Filter candidate developers"
          >
            <View style={styles.filterSlidersIcon}>
              <View style={[styles.sliderLine, { width: 16 }]}>
                <View style={[styles.sliderDot, { left: 2 }]} />
              </View>
              <View style={[styles.sliderLine, { width: 16 }]}>
                <View style={[styles.sliderDot, { right: 2 }]} />
              </View>
              <View style={[styles.sliderLine, { width: 16 }]}>
                <View style={[styles.sliderDot, { left: 5 }]} />
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. HEADLINE & SUBTITLE (Matching Screenshot 2) */}
      <View style={styles.headlineSection}>
        <Text style={styles.mainHeadline}>Find your next collaborator</Text>
        <Text style={styles.subHeadline}>Curated matches for thoughtful product building.</Text>

        {/* Subtle Project Context Pill */}
        {activeProject && (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setProjectPickerVisible(true)}
            style={styles.activeProjectContextPill}
            accessibilityRole="button"
            accessibilityLabel="Change recruiting project"
          >
            <Text style={styles.projectContextText}>
              Recruiting for: <Text style={styles.projectContextTitle}>{activeProject.title}</Text> ▾
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Global toast handled at App root */}

      {/* 4. MAIN DISCOVERY CARD AREA */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(discoveryLoading)}
            onRefresh={() => {
              if (loadDiscoveryDevelopers) loadDiscoveryDevelopers();
            }}
            colors={[COLORS.btnYellow || '#F5B731', COLORS.cyberCyan || '#38BDF8']}
            tintColor={COLORS.btnYellow || '#F5B731'}
          />
        }
      >
        {discoveryLoading && availableDevelopersForActiveProject.length === 0 ? (
          <View style={[styles.loadingBox, BRUTAL_SHADOWS.card]}>
            <ActivityIndicator size="large" color={COLORS.ink} style={{ marginBottom: 16 }} />
            <Text style={styles.loadingTitle}>SCANNING BUILDER SQUADS...</Text>
            <Text style={styles.loadingSubtitle}>
              Connecting to real developer database
            </Text>
          </View>
        ) : discoveryError && availableDevelopersForActiveProject.length === 0 ? (
          <EmptyStateCard
            title="DISCOVERY ERROR"
            description={discoveryError || 'Failed to connect to developer registry.'}
            actionLabel="TRY AGAIN"
            onAction={() => {
              if (loadDiscoveryDevelopers) loadDiscoveryDevelopers();
            }}
            iconNode={<DoodleCross size={28} color={COLORS.coral} />}
            iconBg={COLORS.coralLight}
          />
        ) : hasNoProjects ? (
          <EmptyStateCard
            title="NO PROJECTS CREATED"
            description="You must create a project rig before discovering and recruiting developer squad mates."
            actionLabel="+ CREATE PROJECT"
            onAction={() => {
              if (onNavigateToProjects) onNavigateToProjects();
            }}
            iconNode={<DoodleCode symbol="+" bgColor={COLORS.pillYellow} color={COLORS.ink} style={{ alignSelf: 'center' }} />}
            iconBg={COLORS.pillYellow}
          />
        ) : isProjectClosed ? (
          <EmptyStateCard
            title="PROJECT CLOSED"
            description="Recruitment is paused because this project is marked as closed. Reopen it or switch projects to discover builders."
            actionLabel="SWITCH PROJECT"
            onAction={() => setProjectPickerVisible(true)}
            iconNode={<DoodleCross size={28} color={COLORS.ink} />}
            iconBg="#E5E7EB"
          />
        ) : isProjectFull ? (
          <EmptyStateCard
            title="TEAM FULL"
            description="This project has reached its maximum member capacity. Switch projects or edit team size to continue recruiting."
            actionLabel="SWITCH PROJECT"
            onAction={() => setProjectPickerVisible(true)}
            iconNode={<DoodleStar size={28} color={COLORS.ink} />}
            iconBg={COLORS.pillOrange}
          />
        ) : currentDev ? (
          <SwipeableCard
            key={currentDev.id}
            cardKey={currentDev.id}
            onSwipeLeft={handlePass}
            onSwipeRight={handleLike}
          >
            <DeveloperCard
              developer={currentDev}
              onPress={() => handleOpenDevProfile(currentDev)}
            />
          </SwipeableCard>
        ) : (
          /* DECK EXHAUSTED STATE — MATCHES Others/DevDate - Discover Deck Exhausted@2x.png */
          <EmptyStateCard
            title="END OF THE STACK!"
            description="You've reviewed all available candidates for this project squad. Reset your deck or adjust filters."
            actionLabel="RESET DECK"
            onAction={handleResetDeck}
            secondaryActionLabel="ADJUST ROLE FILTERS"
            onSecondaryAction={() => setFilterModalVisible(true)}
            iconNode={<DoodleSparkle size={28} color={COLORS.ink} />}
            iconBg={COLORS.pillYellow}
          />
        )}

        {/* 5. FLOATING SWIPE ACTION BUTTONS */}
        {canRecruit && currentDev && (
          <SwipeControls
            onRewind={handleRewind}
            onPass={handlePass}
            onLike={handleLike}
            onSuperLike={handleSuperLike}
          />
        )}
      </ScrollView>

      {/* 6. INVITE CONFIRMATION DIALOG MODAL */}
      <BrutalModal
        visible={Boolean(inviteModalData)}
        onClose={() => setInviteModalData(null)}
        type="dialog"
        title={inviteModalData?.isSuper ? 'SUPER-INVITE SQUAD' : 'INVITE TO COLLABORATE'}
        headerBg={inviteModalData?.isSuper ? COLORS.cyanLight : COLORS.pillYellow}
      >
        {inviteModalData && (
          <View style={styles.inviteModalContent}>
            <View style={styles.inviteDevSummary}>
              <View style={styles.inviteAvatarFrame}>
                <Image
                  source={{ uri: inviteModalData.avatar }}
                  style={styles.inviteAvatarImg}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.inviteDevDetails}>
                <Text style={styles.inviteDevName}>{inviteModalData.name}</Text>
                <Text style={styles.inviteDevRole}>{inviteModalData.role || 'Developer'}</Text>
                <View style={styles.inviteProjectBadge}>
                  <Text style={styles.inviteProjectText}>
                    FOR: {activeProject?.title || 'Active Project'}
                  </Text>
                </View>
              </View>
            </View>

            <BrutalInput
              label="PERSONAL INVITATION NOTE"
              value={customInviteNote}
              onChangeText={setCustomInviteNote}
              placeholder="Hey! Love your experience, let's build together..."
              multiline
              numberOfLines={3}
              maxLength={180}
              containerStyle={{ marginTop: 12 }}
            />

            <BrutalButton
              title="SEND INVITATION →"
              onPress={handleConfirmCustomInvitation}
              variant="primary"
              size="lg"
              fullWidth
              style={{ marginTop: 8 }}
            />
          </View>
        )}
      </BrutalModal>

      {/* 7. DEDICATED PROJECT PICKER SHEET (Stage 8) */}
      <ProjectPickerSheet
        visible={projectPickerVisible}
        onClose={() => setProjectPickerVisible(false)}
        projects={projects}
        activeProjectId={activeProject?.id}
        onSelectProject={(selectedId) => {
          setActiveProjectId(selectedId);
          const chosen = projects.find((p) => p.id === selectedId);
          if (chosen && showToast) {
            showToast(`DISCOVERING FOR: ${chosen.title}`);
          }
        }}
        onCreateProject={() => {
          if (onNavigateToProjects) onNavigateToProjects();
        }}
      />

      {/* 8. ROLE FILTER BOTTOM SHEET MODAL */}
      <BrutalModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        type="sheet"
        title="DISCOVERY FILTERS"
        subtitle="Narrow developer stack by specialization"
      >
        <View style={styles.filterModalContent}>
          <Text style={styles.filterSectionTitle}>SELECT DEVELOPER ROLE:</Text>
          <View style={styles.filterPillsMatrix}>
            {['ALL', 'Frontend', 'Backend', 'Full Stack', 'AI / ML', 'Mobile', 'UI/UX', 'DevOps'].map((role) => {
              const isSelected = selectedRoleFilter === role;
              return (
                <SkillTag
                  key={role}
                  label={role}
                  theme={isSelected ? 'yellow' : 'neutral'}
                  shape="pill"
                  size="md"
                  selected={isSelected}
                  onPress={() => setSelectedRoleFilter(role)}
                />
              );
            })}
          </View>

          <View style={styles.filterBtnRow}>
            <BrutalButton
              title="RESET"
              onPress={() => setSelectedRoleFilter('ALL')}
              variant="secondary"
              size="md"
              style={{ flex: 1, marginRight: 8 }}
            />
            <BrutalButton
              title="APPLY FILTERS"
              onPress={() => setFilterModalVisible(false)}
              variant="primary"
              size="md"
              style={{ flex: 2 }}
            />
          </View>
        </View>
      </BrutalModal>

      {/* 9. NOTIFICATIONS SHEET MODAL (Stage 8) */}
      <BrutalModal
        visible={notificationsVisible}
        onClose={() => setNotificationsVisible(false)}
        type="sheet"
        variant="modern"
        title="Notifications"
        subtitle="Activity dispatches & squad invites"
        cardStyle={styles.notificationsModalCard}
        contentStyle={styles.notificationsModalContent}
      >
        {notificationsVisible && (
          <React.Suspense
            fallback={
              <View style={{ padding: 32, alignItems: 'center' }}>
                <ActivityIndicator size="small" color={COLORS.ink} />
              </View>
            }
          >
            <NotificationsList
              onSelectNotification={(n) => handleNotificationPress(n)}
            />
          </React.Suspense>
        )}
      </BrutalModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'transparent',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoSquircle: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#F8F5EA',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    ...Platform.select({
      web: { boxShadow: '0px 2px 6px rgba(245, 158, 11, 0.15)' },
      default: { elevation: 2 },
    }),
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#18181B',
    letterSpacing: -0.3,
  },
  headerCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  notificationBadgeText: {
    fontSize: 8,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  filterBtnActive: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#F59E0B',
  },
  filterSlidersIcon: {
    width: 18,
    height: 14,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderLine: {
    height: 2,
    backgroundColor: '#18181B',
    borderRadius: 1,
    position: 'relative',
  },
  sliderDot: {
    position: 'absolute',
    top: -2.5,
    width: 6,
    height: 7,
    borderRadius: 2,
    backgroundColor: '#18181B',
  },
  headlineSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 6,
  },
  mainHeadline: {
    fontSize: 26,
    fontWeight: '800',
    color: '#18181B',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subHeadline: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
    marginBottom: 12,
    lineHeight: 20,
  },
  activeProjectContextPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  projectContextText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },
  projectContextTitle: {
    color: '#18181B',
    fontWeight: '700',
  },
  toastContainer: {
    position: 'absolute',
    top: 96,
    alignSelf: 'center',
    zIndex: 999,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  toastText: {
    fontSize: FONTS.xs + 1,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 32,
    alignItems: 'center',
  },
  loadingBox: {
    backgroundColor: COLORS.white,
    borderWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
    width: '100%',
    maxWidth: 380,
  },
  loadingTitle: {
    fontSize: FONTS.md,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  loadingSubtitle: {
    fontSize: FONTS.xs + 1,
    fontWeight: '500',
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  inviteModalContent: {
    paddingTop: 4,
  },
  inviteDevSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    borderWidth: 1.5,
    borderColor: COLORS.borderBlack,
    borderRadius: BORDER_RADIUS.md,
    padding: 10,
    marginBottom: 8,
  },
  inviteAvatarFrame: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.borderBlack,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    marginRight: 10,
  },
  inviteAvatarImg: {
    width: '100%',
    height: '100%',
  },
  inviteDevDetails: {
    flex: 1,
  },
  inviteDevName: {
    fontSize: FONTS.md,
    fontWeight: '900',
    color: COLORS.ink,
    textTransform: 'uppercase',
  },
  inviteDevRole: {
    fontSize: FONTS.xs + 1,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  inviteProjectBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.pillYellow,
    borderWidth: 1,
    borderColor: COLORS.borderBlack,
    borderRadius: BORDER_RADIUS.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  inviteProjectText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.ink,
    letterSpacing: 0.3,
  },
  pickerContainer: {
    paddingTop: 8,
  },
  pickerScroll: {
    maxHeight: 280,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: BORDERS.regular,
    borderColor: COLORS.borderBlack,
    borderRadius: BORDER_RADIUS.md,
    padding: 12,
    marginBottom: 10,
  },
  pickerItemActive: {
    backgroundColor: '#FEF9C3',
  },
  pickerItemIconWrap: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.cream,
    borderWidth: 1.5,
    borderColor: COLORS.borderBlack,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  pickerItemIconText: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.ink,
  },
  pickerItemInfo: {
    flex: 1,
  },
  pickerItemTitle: {
    fontSize: FONTS.sm + 1,
    fontWeight: '900',
    color: COLORS.ink,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  pickerItemSkills: {
    fontSize: FONTS.xs,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  activePillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mintLight,
    borderWidth: 1.5,
    borderColor: COLORS.borderBlack,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  activePillText: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.4,
  },
  filterModalContent: {
    paddingTop: 8,
  },
  filterSectionTitle: {
    fontSize: FONTS.xs + 1,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  filterPillsMatrix: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  filterBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  notificationsModalCard: {
    height: '80%',
    maxHeight: 640,
  },
  notificationsModalContent: {
    flex: 1,
    padding: 0,
  },
});
