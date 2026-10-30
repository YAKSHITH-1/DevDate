import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  COLORS,
  BORDER_RADIUS,
  BRUTAL_SHADOWS,
  FONTS,
  SPACING,
} from '../styles/theme';
import ComicBadge from '../components/ComicBadge';
import ProjectCard from '../components/ProjectCard';
import BrutalButton from '../components/BrutalButton';
import BrutalModal from '../components/BrutalModal';
import BrutalInput from '../components/BrutalInput';
import SkillTag from '../components/SkillTag';
import EmptyStateCard from '../components/EmptyStateCard';
import {
  DoodleStar,
  DoodleSparkle,
  DoodleCode,
  DoodleArrow,
  DoodleUnderline,
  DoodleCross,
} from '../components/DoodleElements';
import { useApp } from '../context/AppContext';
import { getSkillLabels } from '../data/skillsDatabase';

// Code-split heavy form loaded on-demand when user opens create/edit modal
const CreateProjectForm = React.lazy(() => import('../components/CreateProjectForm'));

const SKILL_THEMES = ['blue', 'green', 'yellow', 'coral', 'purple', 'orange'];

/**
 * ProjectsScreen — High-Fidelity Neo-Brutalist Projects Hub & Details
 * Conforms to:
 * - devd/assets/Redesigned-UI/Main-screens/DevDate - Projects@2x.png
 * - devd/assets/Redesigned-UI/Project/DevDate - Project Details@2x.png
 * - devd/assets/Redesigned-UI/Project/DevDate - Close Project Confirmation@2x.png
 * - devd/assets/Redesigned-UI/Project/DevDate - Delete Project Confirmation@2x.png
 * - devd/assets/Redesigned-UI/Others/DevDate - Express Interest Modal@2x.png
 * ZERO Unicode emojis.
 */
export default function ProjectsScreen({
  onBackToDiscover,
  onOpenChat,
  onSelectForDiscovery,
}) {
  const {
    projects = [],
    projectsLoading,
    projectsError,
    loadProjects,
    viewedProject,
    activeProjectId,
    setActiveProjectId,
    setViewedProjectId,
    createProject,
    updateProject,
    fetchProjectById,
    deleteProject,
    closeProject,
    currentUser,
    showToast,
  } = useApp();

  // View mode: 'list' = My Projects cards, 'detail' = single project view
  const [viewMode, setViewMode] = useState('list');

  // Modals state
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [closeConfirmVisible, setCloseConfirmVisible] = useState(false);
  const [closeTargetId, setCloseTargetId] = useState(null);
  const [isClosing, setIsClosing] = useState(false);

  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Application & Bookmark state
  const [savedProjectIds, setSavedProjectIds] = useState([]);
  const [interestedModalVisible, setInterestedModalVisible] = useState(false);
  const [selectedApplyRole, setSelectedApplyRole] = useState('');
  const [applyMessage, setApplyMessage] = useState('');
  const [bannerError, setBannerError] = useState(false);

  const insets = useSafeAreaInsets();
  const proj = viewedProject || projects[0];

  const currentUserId = (currentUser?._id || currentUser?.id || '').toString();

  const isProjectOwner = (project) => {
    if (!project || !currentUserId) return false;
    const ownerId = (
      project.owner?._id ||
      project.owner?.id ||
      (typeof project.owner === 'string' ? project.owner : '') ||
      project.ownerId ||
      ''
    ).toString();

    return Boolean(ownerId && currentUserId && ownerId === currentUserId);
  };

  // ─── HANDLERS ─────────────────────────────────────────────
  const handleViewProject = async (project) => {
    if (!project) return;
    setBannerError(false);
    setViewedProjectId(project.id);
    setViewMode('detail');
    if (project.id && /^[0-9a-fA-F]{24}$/.test(project.id)) {
      await fetchProjectById(project.id);
    }
  };

  const handleEditProject = async (project) => {
    if (!project) return;
    if (!isProjectOwner(project)) {
      showToast('ONLY THE PROJECT CREATOR CAN EDIT THIS PROJECT');
      return;
    }
    if (project.id && /^[0-9a-fA-F]{24}$/.test(project.id)) {
      const res = await fetchProjectById(project.id);
      if (res.success && res.project) {
        if (!isProjectOwner(res.project)) {
          showToast('ONLY THE PROJECT CREATOR CAN EDIT THIS PROJECT');
          return;
        }
        setEditingProject(res.project);
        setEditModalVisible(true);
        return;
      }
    }
    setEditingProject(project);
    setEditModalVisible(true);
  };

  const handleCloseProject = (projectId) => {
    const p = projects.find((pr) => pr.id === projectId) || (viewedProject?.id === projectId ? viewedProject : null);
    if (p && !isProjectOwner(p)) {
      showToast('ONLY THE PROJECT CREATOR CAN CLOSE THIS PROJECT');
      return;
    }
    setCloseTargetId(projectId);
    setCloseConfirmVisible(true);
  };

  const confirmCloseProject = async () => {
    if (!closeTargetId || isClosing) return;
    setIsClosing(true);
    try {
      const p = projects.find((pr) => pr.id === closeTargetId);
      const res = await closeProject(closeTargetId);
      if (res && res.success) {
        showToast(`CLOSED "${res.project?.title || p?.title}"`);
        setCloseConfirmVisible(false);
        setCloseTargetId(null);
      } else {
        showToast(`ERROR: ${res?.error || 'Failed to close project'}`);
      }
    } catch (err) {
      showToast(`ERROR: ${err.message || 'Error closing project'}`);
    } finally {
      setIsClosing(false);
    }
  };

  const handleDeleteProject = (projectId) => {
    const p = projects.find((pr) => pr.id === projectId) || (viewedProject?.id === projectId ? viewedProject : null);
    if (p && !isProjectOwner(p)) {
      showToast('ONLY THE PROJECT CREATOR CAN DELETE THIS PROJECT');
      return;
    }
    setDeleteTargetId(projectId);
    setDeleteConfirmVisible(true);
  };

  const confirmDeleteProject = async () => {
    if (!deleteTargetId || isDeleting) return;
    setIsDeleting(true);
    try {
      const p = projects.find((pr) => pr.id === deleteTargetId) || (viewedProject?.id === deleteTargetId ? viewedProject : null);
      const res = await deleteProject(deleteTargetId);
      if (res && res.success) {
        showToast(`DELETED "${p?.title || 'PROJECT'}"`);
        setDeleteConfirmVisible(false);
        const deletedId = deleteTargetId;
        setDeleteTargetId(null);
        if (viewMode === 'detail' && viewedProjectId === deletedId) {
          setViewMode('list');
        }
      } else {
        showToast(`ERROR: ${res?.error || 'Failed to delete project'}`);
      }
    } catch (err) {
      showToast(`ERROR: ${err.message || 'Error deleting project'}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFindMembers = (project) => {
    setActiveProjectId(project.id);
    showToast(`DISCOVERING FOR: ${project.title}`);
    if (onSelectForDiscovery) onSelectForDiscovery();
  };

  const handleBookmark = (projectId) => {
    const targetId = projectId || viewedProjectId || proj?.id;
    if (!targetId) return;
    setSavedProjectIds((prev) => {
      const exists = prev.includes(targetId);
      const updated = exists ? prev.filter((id) => id !== targetId) : [...prev, targetId];
      const p = projects.find((pr) => pr.id === targetId) || (proj?.id === targetId ? proj : null);
      showToast(exists ? 'REMOVED BOOKMARK' : `BOOKMARKED ${p?.title || 'PROJECT'}`);
      return updated;
    });
  };

  const handleCreateSubmit = async (formData) => {
    const result = await createProject(formData);
    if (result && result.success && result.project) {
      showToast(`CREATED "${result.project.title}"`);
      return { success: true };
    } else {
      const errMsg = result?.error || 'Failed to create project';
      showToast(`ERROR: ${errMsg}`);
      return { success: false, error: errMsg };
    }
  };

  const handleEditSubmit = async (formData) => {
    if (!editingProject) return { success: false, error: 'No project selected for editing' };
    const result = await updateProject(editingProject.id, formData);
    if (result && result.success && result.project) {
      showToast('PROJECT UPDATED!');
      setEditingProject(null);
      setEditModalVisible(false);
      return { success: true, project: result.project };
    } else {
      const errMsg = result?.error || 'Failed to update project';
      showToast(`ERROR: ${errMsg}`);
      return { success: false, error: errMsg };
    }
  };

  const handleSendApplication = () => {
    showToast(`APPLICATION SENT FOR ${proj?.title || 'PROJECT'}!`);
    setInterestedModalVisible(false);
    setSelectedApplyRole('');
    setApplyMessage('');
  };

  // Status style helper
  const getStatusStyle = (status, membersCount = 0, maxMembers = 0) => {
    if (status === 'CLOSED') {
      return { bg: '#E5E7EB', color: '#374151', label: 'PROJECT CLOSED' };
    }
    if (maxMembers > 0 && membersCount >= maxMembers) {
      return { bg: '#FED7AA', color: '#9A3412', label: 'TEAM FULL' };
    }
    if (status === 'OPEN' || status === 'Recruiting') {
      return { bg: '#DCFCE7', color: '#166534', label: 'RECRUITING' };
    }
    if (status === 'Active MVP') {
      return { bg: '#E0F2FE', color: '#1E40AF', label: 'ACTIVE MVP' };
    }
    return { bg: '#DCFCE7', color: '#166534', label: status?.toUpperCase() || 'RECRUITING' };
  };

  const activeProject = projects.find((p) => p.id === activeProjectId);

  // ═══════════════════════════════════════════════════════════
  // MODE A: MY PROJECTS LIST
  // ═══════════════════════════════════════════════════════════
  const renderProjectsList = () => (
    <View style={styles.container}>
      {/* Top Header Bar */}
      <View style={styles.listHeader}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onBackToDiscover}
          style={[styles.headerBackBtn, BRUTAL_SHADOWS.xs]}
          accessibilityLabel="Back to Discover deck"
        >
          <Text style={styles.headerBackArrow}>←</Text>
        </TouchableOpacity>

        <View style={styles.listTitleWrap}>
          <Text style={styles.listTitle}>PROJECTS</Text>
          <DoodleStar size={14} color={COLORS.yellow} style={styles.titleStar} />
        </View>

        <BrutalButton
          title="+ NEW"
          size="sm"
          variant="primary"
          onPress={() => setCreateModalVisible(true)}
          accessibilityLabel="Create new project"
        />
      </View>

      {/* Global Toast handled by App root */}

      {/* Main Scroll Content */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[
          styles.listScrollContent,
          { paddingBottom: 28 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(projectsLoading)}
            onRefresh={loadProjects}
            tintColor={COLORS.yellow}
            colors={[COLORS.yellow, COLORS.blue]}
          />
        }
      >
        {/* Active Discovery Indicator Card */}
        {activeProject && (
          <View style={[styles.activeProjectCard, BRUTAL_SHADOWS.card]}>
            <View style={styles.activeProjectHeader}>
              <View style={styles.activeDiscoveryTag}>
                <DoodleStar size={12} color={COLORS.ink} style={{ marginRight: 5 }} />
                <Text style={styles.activeDiscoveryTagText}>ACTIVE FOR DISCOVERY</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleViewProject(activeProject)}
                style={styles.activeProjectViewBtn}
              >
                <Text style={styles.activeProjectViewBtnText}>DETAILS →</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.activeProjectTitle} numberOfLines={1}>
              {activeProject.title}
            </Text>
            <Text style={styles.activeProjectDesc} numberOfLines={1}>
              Currently finding developer candidates for {activeProject.category || 'this project'}.
            </Text>
          </View>
        )}

        {/* Loading / Empty / List states */}
        {projectsLoading && projects.length === 0 ? (
          <EmptyStateCard
            title="FETCHING PROJECTS..."
            description="Connecting to your project database..."
            iconNode={<DoodleSparkle size={36} color={COLORS.yellow} />}
          />
        ) : projects.length === 0 ? (
          <EmptyStateCard
            title="No projects created yet"
            description="Assemble a build squad, define your required engineering stack, and find passionate collaborators aligned with your vision."
            actionLabel="Create Your First Project"
            onAction={() => setCreateModalVisible(true)}
            iconNode={<DoodleCode symbol="</>" bgColor="#FEF3C7" color="#92400E" style={{ alignSelf: 'center' }} />}
          />
        ) : (
          projects.map((project) => {
            const isOwner = isProjectOwner(project);
            return (
              <ProjectCard
                key={project.id}
                project={project}
                isOwner={isOwner}
                isActiveForDiscovery={isOwner && project.id === activeProjectId}
                onView={handleViewProject}
                onEdit={isOwner ? handleEditProject : undefined}
                onClose={isOwner ? handleCloseProject : undefined}
                onDelete={isOwner ? handleDeleteProject : undefined}
                onFindMembers={isOwner ? handleFindMembers : undefined}
                onBookmark={handleBookmark}
                isBookmarked={savedProjectIds.includes(project.id)}
                onApply={() => {
                  setViewedProjectId(project.id);
                  setViewMode('detail');
                  setInterestedModalVisible(true);
                }}
              />
            );
          })
        )}
      </ScrollView>
    </View>
  );

  // ═══════════════════════════════════════════════════════════
  // MODE B: PROJECT DETAIL VIEW
  // ═══════════════════════════════════════════════════════════
  const renderProjectDetail = () => {
    const isSelectedForDiscovery = proj?.id === activeProjectId;
    const isOwner = isProjectOwner(proj);
    const isClosed = proj?.status === 'CLOSED';
    const isCurrentBookmarked = proj?.id ? savedProjectIds.includes(proj.id) : false;
    const displaySkills = getSkillLabels(proj?.techStack);
    const currentMembers =
      proj?.membersCount ||
      (Array.isArray(proj?.members) ? proj.members.length : 1);
    const maxMembers = proj?.maxMembers || proj?.teamSize?.max || 4;
    const statusInfo = getStatusStyle(proj?.status, currentMembers, maxMembers);

    return (
      <View style={styles.container}>
        {/* Detail Header Bar */}
        <View style={styles.detailHeaderBar}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setViewMode('list')}
            style={[styles.headerBackBtn, BRUTAL_SHADOWS.xs]}
            accessibilityLabel="Back to projects list"
          >
            <Text style={styles.headerBackArrow}>←</Text>
          </TouchableOpacity>

          <View style={[styles.headerProjectBadge, BRUTAL_SHADOWS.xs]}>
            <DoodleCode symbol="</>" bgColor={COLORS.yellowHighlight} color={COLORS.ink} style={styles.badgeCodeTag} />
            <Text style={styles.headerProjectBadgeText} numberOfLines={1}>
              {proj?.title || 'Project'}
            </Text>
          </View>

          <View style={styles.headerRightGroup}>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => handleBookmark(proj?.id)}
              style={[styles.detailHeaderIconBtn, BRUTAL_SHADOWS.xs]}
              accessibilityLabel="Bookmark project"
            >
              <Image
                source={require('../assets/bookmark.png')}
                style={[
                  styles.headerBookmarkImg,
                  !isCurrentBookmarked && styles.headerBookmarkInactive,
                ]}
                resizeMode="contain"
              />
            </TouchableOpacity>

            {isOwner && (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleEditProject(proj)}
                style={[styles.detailHeaderIconBtn, styles.detailEditBtn, BRUTAL_SHADOWS.xs]}
                accessibilityLabel="Edit Project"
              >
                <Text style={styles.editShortcutText}>EDIT</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Global Toast handled by App root */}

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={[
            styles.detailScrollContent,
            { paddingBottom: 84 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={Boolean(projectsLoading)}
              onRefresh={() => {
                if (proj?.id && /^[0-9a-fA-F]{24}$/.test(proj.id)) {
                  fetchProjectById(proj.id);
                } else {
                  loadProjects();
                }
              }}
              tintColor={COLORS.yellow}
              colors={[COLORS.yellow, COLORS.blue]}
            />
          }
        >
          {/* Hero Banner Card */}
          <View style={[styles.bannerCard, BRUTAL_SHADOWS.card]}>
            {proj?.title === 'StudySync' ? (
              <Image
                source={require('../assets/studysync_banner_clean.png')}
                style={styles.bannerImage}
                resizeMode="cover"
              />
            ) : proj?.image && (proj.image.startsWith('http') || proj.image.startsWith('data:image/')) && !bannerError ? (
              <Image
                source={{ uri: proj.image }}
                style={styles.bannerImage}
                resizeMode="cover"
                onError={() => setBannerError(true)}
              />
            ) : (
              <View style={styles.customBannerWrap}>
                <DoodleCode
                  symbol={proj?.icon || '</>'}
                  bgColor={COLORS.yellowHighlight}
                  color={COLORS.ink}
                  style={styles.bannerCodeBadge}
                />
                <Text style={styles.customBannerTitle}>{proj?.title}</Text>
                <Text style={styles.customBannerCategory}>{proj?.category || 'DEV VENTURE'}</Text>
              </View>
            )}

            {/* Status overlay badge */}
            <View style={styles.bannerStatusOverlay}>
              <View style={[styles.statusBadgeOverlay, { backgroundColor: statusInfo.bg }, BRUTAL_SHADOWS.xs]}>
                <Text style={[styles.statusBadgeOverlayText, { color: statusInfo.color }]}>
                  {statusInfo.label}
                </Text>
              </View>
            </View>
          </View>

          {/* Active Discovery Notice / Button */}
          {!isClosed && isSelectedForDiscovery && (
            <View style={[styles.activeDiscoveryNotice, BRUTAL_SHADOWS.xs]}>
              <DoodleStar size={14} color={COLORS.ink} style={{ marginRight: 6 }} />
              <Text style={styles.activeDiscoveryNoticeText}>CURRENTLY ACTIVE FOR DEVELOPER DISCOVERY</Text>
            </View>
          )}

          {!isClosed && !isSelectedForDiscovery && isOwner && (
            <BrutalButton
              title="SELECT FOR DISCOVERY DECK →"
              size="md"
              variant="primary"
              fullWidth
              onPress={() => {
                setActiveProjectId(proj.id);
                showToast(`ACTIVATED ${proj.title} FOR DISCOVERY`);
                if (onSelectForDiscovery) onSelectForDiscovery();
              }}
              style={{ marginBottom: SPACING.md }}
            />
          )}

          {/* Meta Stats Row */}
          <View style={styles.projectStatsRow}>
            <View style={[styles.metaStatPill, BRUTAL_SHADOWS.xs]}>
              <Text style={styles.metaStatPillLabel}>CATEGORY</Text>
              <Text style={styles.metaStatPillValue} numberOfLines={1}>{proj?.category || 'Dev Venture'}</Text>
            </View>
            <View style={[styles.metaStatPill, BRUTAL_SHADOWS.xs]}>
              <Text style={styles.metaStatPillLabel}>DURATION</Text>
              <Text style={styles.metaStatPillValue} numberOfLines={1}>{proj?.duration || 'Ongoing'}</Text>
            </View>
            <View style={[styles.metaStatPill, BRUTAL_SHADOWS.xs]}>
              <Text style={styles.metaStatPillLabel}>TEAM SIZE</Text>
              <Text style={styles.metaStatPillValue}>
                {currentMembers}/{maxMembers} Devs
              </Text>
            </View>
          </View>

          {/* Required Skills Section */}
          <View style={[styles.detailSection, BRUTAL_SHADOWS.card]}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>REQUIRED TECH STACK</Text>
              <DoodleStar size={14} color={COLORS.yellow} />
            </View>
            <View style={styles.tagsRow}>
              {displaySkills.length > 0 ? (
                displaySkills.map((skill, i) => (
                  <SkillTag
                    key={`${skill}-${i}`}
                    label={skill}
                    theme={SKILL_THEMES[i % SKILL_THEMES.length]}
                    size="md"
                    shape="pill"
                  />
                ))
              ) : (
                <Text style={styles.emptyFieldText}>No skills specified</Text>
              )}
            </View>
          </View>

          {/* Project Pitch / Description */}
          <View style={[styles.detailSection, BRUTAL_SHADOWS.card]}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>PROJECT PITCH</Text>
              <DoodleUnderline width={60} color={COLORS.yellowHighlight} height={2} />
            </View>
            <Text style={styles.descriptionText}>
              {proj?.description || 'Collaborative development venture looking for ambitious co-founders.'}
            </Text>
          </View>

          {/* Looking For Roles */}
          <View style={[styles.detailSection, BRUTAL_SHADOWS.card]}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>ROLES WANTED</Text>
              <DoodleArrow direction="right" size={14} color={COLORS.inkMuted} />
            </View>
            <View style={styles.rolesGrid}>
              {proj?.wantedRoles && proj.wantedRoles.length > 0 ? (
                proj.wantedRoles.map((role, i) => (
                  <View key={i} style={[styles.roleTagCard, BRUTAL_SHADOWS.xs]}>
                    <View style={styles.roleTagDot} />
                    <Text style={styles.roleTagCardText}>{role}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyFieldText}>No roles specified</Text>
              )}
            </View>
          </View>

          {/* Interests */}
          {proj?.interests && proj.interests.length > 0 && (
            <View style={[styles.detailSection, BRUTAL_SHADOWS.card]}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeader}>PROJECT INTERESTS</Text>
              </View>
              <View style={styles.interestsRow}>
                {proj.interests.map((interest, i) => (
                  <View key={i} style={styles.interestTag}>
                    <Text style={styles.interestTagText}>{interest}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Current Squad */}
          {proj?.members && proj.members.length > 0 && (
            <View style={[styles.detailSection, BRUTAL_SHADOWS.card]}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeader}>CURRENT SQUAD ({proj.members.length})</Text>
              </View>
              <View style={styles.squadRow}>
                {proj.members.map((member, i) => (
                  <View key={member.id || i} style={[styles.squadMemberPill, BRUTAL_SHADOWS.xs]}>
                    <View style={styles.squadAvatarWrap}>
                      {member.avatar ? (
                        <Image source={{ uri: member.avatar }} style={styles.squadAvatar} />
                      ) : (
                        <Text style={styles.squadAvatarInitial}>
                          {(member.name || 'D').charAt(0).toUpperCase()}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.squadMemberName}>{member.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Owner Project Actions */}
          {isOwner && (
            <View style={styles.detailActionCol}>
              <View style={styles.detailActionRow}>
                <BrutalButton
                  title="EDIT PROJECT"
                  size="md"
                  variant="secondary"
                  onPress={() => handleEditProject(proj)}
                  style={styles.detailActionBtnFlex}
                />

                {!isClosed ? (
                  <BrutalButton
                    title="CLOSE PROJECT"
                    size="md"
                    variant="destructive"
                    onPress={() => handleCloseProject(proj.id)}
                    style={styles.detailActionBtnFlex}
                  />
                ) : (
                  <View style={styles.detailActionClosed}>
                    <Text style={styles.detailActionClosedText}>PROJECT CLOSED</Text>
                  </View>
                )}
              </View>

              <BrutalButton
                title="DELETE PROJECT"
                size="md"
                variant="destructive"
                fullWidth
                onPress={() => handleDeleteProject(proj.id)}
              />
            </View>
          )}
        </ScrollView>

        {/* Floating Bottom CTA bar */}
        {!isClosed && (
          <View style={[styles.bottomCtaContainer, { bottom: 14 }]}>
            {isOwner ? (
              <BrutalButton
                title="FIND TEAMMATES ON DISCOVER"
                size="lg"
                variant="primary"
                fullWidth
                onPress={() => handleFindMembers(proj)}
                accessibilityLabel="Find teammates on discover deck"
              />
            ) : (
              <BrutalButton
                title="I'M INTERESTED IN THIS PROJECT"
                size="lg"
                variant="primary"
                fullWidth
                onPress={() => setInterestedModalVisible(true)}
                accessibilityLabel="Express interest in this project"
              />
            )}
          </View>
        )}
      </View>
    );
  };

  // ═══════════════════════════════════════════════════════════
  // MAIN COMPONENT RENDER
  // ═══════════════════════════════════════════════════════════
  return (
    <View style={styles.container}>
      {viewMode === 'list' ? renderProjectsList() : renderProjectDetail()}

      {/* CREATE PROJECT WIZARD MODAL */}
      {createModalVisible && (
        <React.Suspense fallback={null}>
          <CreateProjectForm
            visible={createModalVisible}
            onClose={() => setCreateModalVisible(false)}
            onSubmit={handleCreateSubmit}
            mode="create"
          />
        </React.Suspense>
      )}

      {/* EDIT PROJECT WIZARD MODAL */}
      {editModalVisible && (
        <React.Suspense fallback={null}>
          <CreateProjectForm
            visible={editModalVisible}
            onClose={() => {
              setEditModalVisible(false);
              setEditingProject(null);
            }}
            onSubmit={handleEditSubmit}
            initialData={editingProject}
            mode="edit"
          />
        </React.Suspense>
      )}

      {/* CLOSE PROJECT CONFIRMATION MODAL */}
      <BrutalModal
        visible={closeConfirmVisible}
        onClose={() => !isClosing && setCloseConfirmVisible(false)}
        type="dialog"
        title="CLOSE RECRUITMENT?"
        subtitle="Closing this project will stop new developer discovery and applications. The project remains saved in your portfolio and can be reopened later."
        titleIcon={<DoodleCode symbol="</>" bgColor={COLORS.pillCoral} color={COLORS.ink} />}
        footerNode={
          <View style={styles.modalBtnRow}>
            <BrutalButton
              title="CANCEL"
              size="md"
              variant="secondary"
              onPress={() => !isClosing && setCloseConfirmVisible(false)}
              disabled={isClosing}
              style={{ flex: 1 }}
            />
            <BrutalButton
              title="CLOSE IT"
              size="md"
              variant="destructive"
              loading={isClosing}
              onPress={confirmCloseProject}
              style={{ flex: 1 }}
            />
          </View>
        }
      />

      {/* DELETE PROJECT CONFIRMATION MODAL */}
      <BrutalModal
        visible={deleteConfirmVisible}
        onClose={() => !isDeleting && setDeleteConfirmVisible(false)}
        type="dialog"
        title="DELETE PROJECT?"
        subtitle="This action cannot be undone. All project details, invitations, and squad assignments will be permanently removed."
        titleIcon={<DoodleCross size={18} color={COLORS.redDanger} />}
        footerNode={
          <View style={styles.modalBtnRow}>
            <BrutalButton
              title="CANCEL"
              size="md"
              variant="secondary"
              onPress={() => !isDeleting && setDeleteConfirmVisible(false)}
              disabled={isDeleting}
              style={{ flex: 1 }}
            />
            <BrutalButton
              title="DELETE"
              size="md"
              variant="destructive"
              loading={isDeleting}
              onPress={confirmDeleteProject}
              style={{ flex: 1 }}
            />
          </View>
        }
      />

      {/* EXPRESS INTEREST APPLICATION MODAL */}
      <BrutalModal
        visible={interestedModalVisible}
        onClose={() => setInterestedModalVisible(false)}
        type="dialog"
        title="EXPRESS INTEREST"
        subtitle={`Signal your interest to join ${proj?.title || 'this project'}. The team creator will receive your profile directly.`}
        titleIcon={<DoodleStar size={18} color={COLORS.yellow} />}
        footerNode={
          <View style={styles.modalBtnRow}>
            <BrutalButton
              title="CANCEL"
              size="md"
              variant="secondary"
              onPress={() => setInterestedModalVisible(false)}
              style={{ flex: 1 }}
            />
            <BrutalButton
              title="SUBMIT"
              size="md"
              variant="primary"
              onPress={handleSendApplication}
              style={{ flex: 1 }}
            />
          </View>
        }
      >
        <View style={styles.applyModalContent}>
          {proj?.wantedRoles && proj.wantedRoles.length > 0 && (
            <View style={styles.applyFieldGroup}>
              <Text style={styles.applyFieldLabel}>SELECT TARGET ROLE:</Text>
              <View style={styles.applyRolesRow}>
                {proj.wantedRoles.map((role) => {
                  const isSelected = selectedApplyRole === role;
                  return (
                    <TouchableOpacity
                      key={role}
                      activeOpacity={0.8}
                      onPress={() => setSelectedApplyRole(isSelected ? '' : role)}
                      style={[
                        styles.applyRoleChip,
                        isSelected && styles.applyRoleChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.applyRoleChipText,
                          isSelected && styles.applyRoleChipTextActive,
                        ]}
                      >
                        {role}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          <BrutalInput
            label="QUICK PITCH / NOTE (OPTIONAL)"
            placeholder="Introduce yourself or mention why you'd be a great match..."
            value={applyMessage}
            onChangeText={setApplyMessage}
            multiline
            numberOfLines={3}
          />
        </View>
      </BrutalModal>
    </View>
  );
}

// ─── STYLES ──────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },

  // ─── LIST VIEW HEADER ────────────────────────────────────
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.canvas,
  },
  headerBackBtn: {
    width: 38,
    height: 38,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBackArrow: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.ink,
  },
  listTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  listTitle: {
    fontSize: FONTS.lg,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  titleStar: {
    position: 'absolute',
    top: -6,
    right: -16,
  },

  // ─── ACTIVE PROJECT CARD ─────────────────────────────────
  activeProjectCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  activeProjectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  activeDiscoveryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.btnYellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  activeDiscoveryTagText: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  activeProjectViewBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  activeProjectViewBtnText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.ink,
  },
  activeProjectTitle: {
    fontSize: FONTS.md,
    fontWeight: '900',
    color: COLORS.ink,
    marginBottom: 2,
  },
  activeProjectDesc: {
    fontSize: FONTS.xs + 1,
    fontWeight: '600',
    color: COLORS.textMuted,
  },

  // ─── TOAST ───────────────────────────────────────────────
  toastContainer: {
    position: 'absolute',
    top: 56,
    alignSelf: 'center',
    zIndex: 999,
    backgroundColor: COLORS.btnYellow,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  toastText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
  },

  // ─── SCROLL ──────────────────────────────────────────────
  scrollArea: {
    flex: 1,
  },
  listScrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
  },
  detailScrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs,
  },

  // ─── DETAIL VIEW HEADER ──────────────────────────────────
  detailHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    backgroundColor: COLORS.canvas,
  },
  detailHeaderIconBtn: {
    width: 38,
    height: 38,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailEditBtn: {
    backgroundColor: COLORS.cardCream,
  },
  headerProjectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: 180,
    gap: 6,
  },
  badgeCodeTag: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  headerProjectBadgeText: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.ink,
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBookmarkImg: {
    width: 18,
    height: 18,
  },
  headerBookmarkInactive: {
    opacity: 0.4,
  },
  editShortcutText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.ink,
  },

  // ─── BANNER CARD ─────────────────────────────────────────
  bannerCard: {
    width: '100%',
    height: 190,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    overflow: 'hidden',
    backgroundColor: COLORS.creamDark,
    marginBottom: SPACING.md,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  customBannerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  bannerCodeBadge: {
    marginBottom: 8,
  },
  customBannerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  customBannerCategory: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    marginTop: 4,
    letterSpacing: 0.5,
  },
  bannerStatusOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  statusBadgeOverlay: {
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusBadgeOverlayText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  // ─── ACTIVE DISCOVERY NOTICE ─────────────────────────────
  activeDiscoveryNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.btnYellow,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: SPACING.md,
  },
  activeDiscoveryNoticeText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },

  // ─── META STATS ROW ──────────────────────────────────────
  projectStatsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  metaStatPill: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  metaStatPillLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  metaStatPillValue: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.ink,
  },

  // ─── DETAIL SECTIONS ─────────────────────────────────────
  detailSection: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  descriptionText: {
    fontSize: FONTS.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    lineHeight: 20,
  },

  // ─── ROLES GRID ──────────────────────────────────────────
  rolesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleTagCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  roleTagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.coral,
    marginRight: 6,
  },
  roleTagCardText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
  },
  emptyFieldText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },

  // ─── INTERESTS ───────────────────────────────────────────
  interestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  interestTag: {
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  interestTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.ink,
  },

  // ─── SQUAD ROW ───────────────────────────────────────────
  squadRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  squadMemberPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 6,
  },
  squadAvatarWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.yellowHighlight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  squadAvatar: {
    width: '100%',
    height: '100%',
  },
  squadAvatarInitial: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.ink,
  },
  squadMemberName: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
  },

  // ─── DETAIL ACTIONS ROW ──────────────────────────────────
  detailActionCol: {
    gap: 10,
    marginTop: 4,
    marginBottom: SPACING.lg,
  },
  detailActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  detailActionBtnFlex: {
    flex: 1,
  },
  detailActionClosed: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.cardCream,
    borderWidth: 2,
    borderColor: COLORS.borderMuted,
    borderRadius: BORDER_RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailActionClosedText: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },

  // ─── FLOATING CTA ────────────────────────────────────────
  bottomCtaContainer: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
  },

  // ─── MODAL INNER ELEMENTS ────────────────────────────────
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  applyModalContent: {
    width: '100%',
  },
  applyFieldGroup: {
    marginBottom: SPACING.md,
  },
  applyFieldLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  applyRolesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  applyRoleChip: {
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  applyRoleChipActive: {
    backgroundColor: COLORS.btnYellow,
    borderColor: COLORS.ink,
  },
  applyRoleChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.ink,
  },
  applyRoleChipTextActive: {
    fontWeight: '900',
  },
});
