import React, { useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import {
  COLORS,
  BORDER_RADIUS,
  BRUTAL_SHADOWS,
  FONTS,
  SPACING,
} from '../styles/theme';
import {
  DoodleStar,
  DoodleCode,
  DoodleArrow,
} from './DoodleElements';
import SkillTag from './SkillTag';
import BrutalButton from './BrutalButton';
import { getSkillLabels } from '../data/skillsDatabase';

const SKILL_THEMES = ['blue', 'green', 'yellow', 'coral', 'purple', 'orange'];

function getStatusInfo(status, currentMembers = 0, maxMembers = 0) {
  if (status === 'CLOSED') {
    return { bg: '#E5E7EB', color: '#374151', label: 'PROJECT CLOSED' };
  }
  if (maxMembers > 0 && currentMembers >= maxMembers) {
    return { bg: '#FED7AA', color: '#9A3412', label: 'TEAM FULL' };
  }
  if (status === 'OPEN' || status === 'Recruiting') {
    return { bg: '#DCFCE7', color: '#166534', label: 'RECRUITING' };
  }
  if (status === 'Active MVP') {
    return { bg: '#E0F2FE', color: '#1E40AF', label: 'ACTIVE MVP' };
  }
  return { bg: '#DCFCE7', color: '#166534', label: status?.toUpperCase() || 'RECRUITING' };
}

/**
 * ProjectCard — High-Fidelity Neo-Brutalist Project Card
 * Conforms to devd/assets/Redesigned-UI/Main-screens/DevDate - Projects@2x.png.
 * ZERO Unicode emojis.
 */
function ProjectCard({
  project,
  isActiveForDiscovery = false,
  isOwner = false,
  onView,
  onEdit,
  onClose,
  onDelete,
  onFindMembers,
  onBookmark,
  isBookmarked = false,
  onApply,
}) {
  if (!project) return null;

  const [imgError, setImgError] = useState(false);

  const currentMembers =
    project.membersCount ||
    (Array.isArray(project.members) ? project.members.length : 1);
  const maxMembers = project.maxMembers || project.teamSize?.max || 4;
  const statusInfo = getStatusInfo(project.status, currentMembers, maxMembers);
  const isClosed = project.status === 'CLOSED';

  // Canonical skill labels
  const displaySkills = getSkillLabels(project.techStack);
  const shownSkills = displaySkills.slice(0, 5);
  const extraCount = displaySkills.length - 5;

  const hasImage =
    Boolean(project.image) &&
    (project.image.startsWith('http') || project.image.startsWith('data:image/')) &&
    !imgError;

  return (
    <View style={[styles.cardContainer, BRUTAL_SHADOWS.card]}>
      {/* 1. TOP HEADER: THUMBNAIL/ICON + TITLE + STATUS BADGE */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          {hasImage ? (
            <View style={styles.thumbWrapper}>
              <Image
                source={{ uri: project.image }}
                style={styles.thumbImage}
                resizeMode="cover"
                onError={() => setImgError(true)}
              />
            </View>
          ) : (
            <View style={styles.iconWrapper}>
              <DoodleCode
                symbol={project.icon || '</>'}
                bgColor={COLORS.yellowHighlight}
                color={COLORS.ink}
                style={styles.iconBadge}
              />
            </View>
          )}

          <View style={styles.titleTexts}>
            <Text style={styles.projectTitle} numberOfLines={1}>
              {project.title}
            </Text>
            <Text style={styles.projectCategory}>{project.category || 'DEVELOPMENT'}</Text>
          </View>
        </View>

        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }, BRUTAL_SHADOWS.xs]}>
          <Text style={[styles.statusBadgeText, { color: statusInfo.color }]}>
            {statusInfo.label}
          </Text>
        </View>
      </View>

      {/* 2. ACTIVE FOR DISCOVERY BADGE */}
      {isActiveForDiscovery && !isClosed && (
        <View style={[styles.activeDiscoveryPill, BRUTAL_SHADOWS.xs]}>
          <DoodleStar size={12} color={COLORS.ink} style={{ marginRight: 6 }} />
          <Text style={styles.activeDiscoveryText}>ACTIVE DISCOVERY PROJECT</Text>
        </View>
      )}

      {/* 3. PROJECT DESCRIPTION */}
      <Text style={styles.projectDescription} numberOfLines={2}>
        {project.description || 'Collaborative developer venture looking for motivated teammates.'}
      </Text>

      {/* 4. REQUIRED SKILLS TAGS */}
      {shownSkills.length > 0 && (
        <View style={styles.skillsSection}>
          <View style={styles.skillsRow}>
            {shownSkills.map((skill, index) => (
              <SkillTag
                key={`${skill}-${index}`}
                label={skill}
                theme={SKILL_THEMES[index % SKILL_THEMES.length]}
                size="sm"
                shape="pill"
              />
            ))}
            {extraCount > 0 && (
              <View style={styles.skillExtraBadge}>
                <Text style={styles.skillExtraText}>+{extraCount}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* 5. TEAM SIZE CAPACITY PROGRESS BAR */}
      <View style={styles.teamProgressSection}>
        <View style={styles.teamProgressHeader}>
          <Text style={styles.teamProgressLabel}>TEAM CAPACITY</Text>
          <Text style={styles.teamProgressValue}>
            {currentMembers}/{maxMembers} MEMBERS
          </Text>
        </View>
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${Math.min(100, Math.max(8, (currentMembers / maxMembers) * 100))}%`,
                backgroundColor: isClosed
                  ? COLORS.borderMuted
                  : currentMembers >= maxMembers
                  ? COLORS.orange
                  : COLORS.green,
              },
            ]}
          />
        </View>
      </View>

      {/* 6. WANTED ROLES */}
      {project.wantedRoles && project.wantedRoles.length > 0 && (
        <View style={styles.rolesSection}>
          <View style={styles.rolesHeaderRow}>
            <DoodleArrow direction="right" size={12} color={COLORS.inkMuted} style={{ marginRight: 5 }} />
            <Text style={styles.rolesHeaderLabel}>LOOKING FOR:</Text>
          </View>
          <View style={styles.rolesRow}>
            {project.wantedRoles.slice(0, 3).map((role, idx) => (
              <View key={idx} style={styles.roleBadge}>
                <Text style={styles.roleBadgeText} numberOfLines={1}>
                  {role}
                </Text>
              </View>
            ))}
            {project.wantedRoles.length > 3 && (
              <View style={styles.roleBadgeMore}>
                <Text style={styles.roleBadgeMoreText}>+{project.wantedRoles.length - 3}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* 7. SQUAD MEMBERS PREVIEW */}
      {project.members && project.members.length > 0 && (
        <View style={styles.membersSection}>
          <Text style={styles.membersSectionLabel}>SQUAD:</Text>
          <View style={styles.memberAvatarsRow}>
            {project.members.slice(0, 4).map((member, idx) => (
              <View key={member.id || idx} style={styles.memberAvatarCircle}>
                {member.avatar ? (
                  <Image source={{ uri: member.avatar }} style={styles.memberAvatarImg} />
                ) : (
                  <Text style={styles.memberAvatarInitial}>
                    {(member.name || 'D').charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
            ))}
            {project.members.length > 4 && (
              <View style={styles.memberAvatarMore}>
                <Text style={styles.memberAvatarMoreText}>+{project.members.length - 4}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* 8. CARD ACTIONS */}
      {isOwner ? (
        <View style={styles.ownerActionsWrapper}>
          <View style={styles.actionsRow}>
            {onView && (
              <BrutalButton
                title="VIEW"
                size="sm"
                variant="secondary"
                onPress={() => onView(project)}
                style={styles.actionBtnFlex}
              />
            )}

            {onEdit && (
              <BrutalButton
                title="EDIT"
                size="sm"
                variant="secondary"
                onPress={() => onEdit(project)}
                style={styles.actionBtnFlex}
              />
            )}

            {!isClosed && onFindMembers && (
              <BrutalButton
                title="RECRUIT"
                size="sm"
                variant="primary"
                onPress={() => onFindMembers(project)}
                style={styles.actionBtnFlex}
              />
            )}
          </View>

          <View style={[styles.actionsRow, { marginTop: 8 }]}>
            {!isClosed ? (
              onClose && (
                <BrutalButton
                  title="CLOSE"
                  size="sm"
                  variant="destructive"
                  onPress={() => onClose(project.id)}
                  style={styles.actionBtnFlex}
                />
              )
            ) : (
              <View style={styles.actionBtnClosed}>
                <Text style={styles.actionBtnClosedText}>CLOSED</Text>
              </View>
            )}

            {onDelete && (
              <BrutalButton
                title="DELETE"
                size="sm"
                variant="destructive"
                onPress={() => onDelete(project.id)}
                style={styles.actionBtnFlex}
              />
            )}
          </View>
        </View>
      ) : (
        <View style={styles.actionsRow}>
          {onView && (
            <BrutalButton
              title="VIEW PROJECT"
              size="md"
              variant="secondary"
              fullWidth
              onPress={() => onView(project)}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  titleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  thumbWrapper: {
    width: 44,
    height: 44,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    overflow: 'hidden',
    backgroundColor: COLORS.creamDark,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 2,
    borderColor: COLORS.ink,
    overflow: 'hidden',
    backgroundColor: COLORS.yellowHighlight,
  },
  iconBadge: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleTexts: {
    flex: 1,
  },
  projectTitle: {
    fontSize: FONTS.md,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: -0.2,
  },
  projectCategory: {
    fontSize: FONTS.xs,
    fontWeight: '800',
    color: COLORS.textMuted,
    marginTop: 2,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  statusBadge: {
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  activeDiscoveryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.btnYellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: SPACING.sm,
  },
  activeDiscoveryText: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },

  projectDescription: {
    fontSize: FONTS.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: SPACING.sm,
  },

  skillsSection: {
    marginBottom: SPACING.sm,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
  },
  skillExtraBadge: {
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  skillExtraText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.inkMuted,
  },

  teamProgressSection: {
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    padding: 8,
    marginBottom: SPACING.sm,
  },
  teamProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  teamProgressLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  teamProgressValue: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.ink,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },

  rolesSection: {
    marginBottom: SPACING.sm,
  },
  rolesHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  rolesHeaderLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  rolesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  roleBadge: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.ink,
  },
  roleBadgeMore: {
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  roleBadgeMoreText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
  },

  membersSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: 8,
  },
  membersSectionLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  memberAvatarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberAvatarCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.btnYellow,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginLeft: -4,
  },
  memberAvatarImg: {
    width: '100%',
    height: '100%',
  },
  memberAvatarInitial: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.ink,
  },
  memberAvatarMore: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.cardCream,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -4,
  },
  memberAvatarMoreText: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.textMuted,
  },

  ownerActionsWrapper: {
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtnFlex: {
    flex: 1,
  },
  actionBtnClosed: {
    flex: 1,
    height: 38,
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.borderMuted,
    borderRadius: BORDER_RADIUS.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnClosedText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
});

export default React.memo(ProjectCard);
