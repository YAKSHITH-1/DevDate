import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import BrutalModal from './BrutalModal';
import { DoodleCheck, DoodleSparkle, DoodleCode } from './DoodleElements';
import { getSkillLabels } from '../data/skillsDatabase';

/**
 * ProjectPickerSheet — Dedicated Project Selector Bottom Sheet
 * Direct implementation of devd/assets/Redesigned-UI/Project/DevDate - Project Picker Sheet@2x.png
 * ZERO Unicode emojis. 100% database-driven.
 */
export default function ProjectPickerSheet({
  visible,
  onClose,
  projects = [],
  activeProjectId,
  onSelectProject,
  onCreateProject,
}) {
  // Pending selection state allows user to change candidate project before confirming
  const [selectedId, setSelectedId] = useState(activeProjectId);

  useEffect(() => {
    if (visible) {
      setSelectedId(activeProjectId);
    }
  }, [visible, activeProjectId]);

  const handleConfirm = () => {
    if (selectedId && onSelectProject) {
      onSelectProject(selectedId);
    }
    if (onClose) onClose();
  };

  const selectedProject = projects.find((p) => p.id === selectedId) || null;

  return (
    <BrutalModal
      visible={visible}
      onClose={onClose}
      type="sheet"
      variant="modern"
      title={`Switch Active Project`}
      subtitle={`Select which squad to discover co-builders for (${projects.length} ${projects.length === 1 ? 'squad' : 'squads'})`}
    >
      <View style={styles.container}>
        {projects.length === 0 ? (
          /* Empty Projects State */
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <DoodleSparkle size={28} color="#F5B731" />
            </View>
            <Text style={styles.emptyTitle}>No Projects Created Yet</Text>
            <Text style={styles.emptySubtitle}>
              Assemble a build squad, define your required engineering stack, and find passionate collaborators aligned with your vision.
            </Text>
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => {
                if (onClose) onClose();
                if (onCreateProject) onCreateProject();
              }}
              style={styles.createFirstBtn}
            >
              <Text style={styles.createFirstBtnText}>+ Create Your First Project</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <ScrollView
              style={styles.scrollArea}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {projects.map((proj) => {
                const isSelected = proj.id === selectedId;
                const membersCount =
                  proj.membersCount ||
                  (Array.isArray(proj.members) ? proj.members.length : 1);
                const maxCapacity =
                  proj.maxMembers || proj.teamSize?.max || 4;
                const isClosed = proj.status === 'CLOSED';
                const isFull = membersCount >= maxCapacity;
                const openRolesCount = Math.max(0, maxCapacity - membersCount);

                // Build real member preview strings if member documents are populated
                const memberNames = Array.isArray(proj.members)
                  ? proj.members
                      .map((m) => (typeof m === 'object' && m?.name ? m.name : ''))
                      .filter(Boolean)
                  : [];
                let memberPreviewText = null;
                if (memberNames.length > 0) {
                  if (memberNames.length <= 2) {
                    memberPreviewText = memberNames.join(', ');
                  } else {
                    memberPreviewText = `${memberNames.slice(0, 2).join(', ')} + ${memberNames.length - 2} ${memberNames.length - 2 === 1 ? 'builder' : 'builders'}`;
                  }
                }

                // Strict database-driven synergy score (only rendered if field exists in backend)
                const synergyScore =
                  typeof proj.synergyScore === 'number'
                    ? proj.synergyScore
                    : typeof proj.synergy === 'number'
                    ? proj.synergy
                    : null;

                const categoryLabel = proj.category || 'Engineering Squad';

                return (
                  <TouchableOpacity
                    key={proj.id}
                    activeOpacity={0.85}
                    onPress={() => setSelectedId(proj.id)}
                    style={[
                      styles.projectCard,
                      isSelected && styles.projectCardSelected,
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`Squad: ${proj.title}`}
                  >
                    {/* Header Row: Category Tag & Status Pill */}
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryText}>{categoryLabel}</Text>
                      </View>

                      {isClosed ? (
                        <View style={[styles.statusPill, styles.statusPillClosed]}>
                          <Text style={[styles.statusPillText, styles.statusPillTextClosed]}>
                            Recruitment Paused
                          </Text>
                        </View>
                      ) : isFull ? (
                        <View style={[styles.statusPill, styles.statusPillFull]}>
                          <Text style={[styles.statusPillText, styles.statusPillTextFull]}>
                            Team Full
                          </Text>
                        </View>
                      ) : (
                        <View style={[styles.statusPill, styles.statusPillRecruiting]}>
                          <Text style={[styles.statusPillText, styles.statusPillTextRecruiting]}>
                            Recruiting ({openRolesCount} open {openRolesCount === 1 ? 'role' : 'roles'})
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* Middle Row: Title, Selection Checkmark, Capacity & Synergy */}
                    <View style={styles.cardMainRow}>
                      <View style={styles.titleCol}>
                        <Text style={styles.projectTitle} numberOfLines={1}>
                          {proj.title}
                        </Text>
                        <Text style={styles.capacityText}>
                          {membersCount} / {maxCapacity} members
                        </Text>
                      </View>

                      <View style={styles.cardRightCol}>
                        {synergyScore !== null && (
                          <View style={styles.synergyBadge}>
                            <DoodleSparkle size={10} color="#15803D" />
                            <Text style={styles.synergyText}>{synergyScore}% Synergy</Text>
                          </View>
                        )}
                        <View
                          style={[
                            styles.radioCircle,
                            isSelected && styles.radioCircleSelected,
                          ]}
                        >
                          {isSelected && <DoodleCheck size={12} color="#111827" />}
                        </View>
                      </View>
                    </View>

                    {/* Member Preview Summary (Only if real member names exist) */}
                    {memberPreviewText ? (
                      <View style={styles.membersRow}>
                        <Text style={styles.membersText} numberOfLines={1}>
                          Squad: {memberPreviewText}
                        </Text>
                      </View>
                    ) : null}

                    {/* Tech Stack Chips */}
                    {Array.isArray(proj.techStack) && proj.techStack.length > 0 ? (
                      <View style={styles.techStackRow}>
                        {getSkillLabels(proj.techStack).slice(0, 3).map((skill, sIdx) => (
                          <View key={sIdx} style={styles.skillChip}>
                            <Text style={styles.skillChipText}>{skill}</Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Bottom Actions: New Squad Link & Confirm Button */}
            <View style={styles.footerWrap}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => {
                  if (onClose) onClose();
                  if (onCreateProject) onCreateProject();
                }}
                style={styles.newSquadLink}
              >
                <DoodleCode symbol="+" bgColor="#FEF3C7" color="#92400E" />
                <View>
                  <Text style={styles.newSquadTitle}>Start a new project squad</Text>
                  <Text style={styles.newSquadSub}>Recruit designers, devs, or co-founders</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleConfirm}
                style={styles.confirmBtn}
              >
                <Text style={styles.confirmBtnText}>Confirm Selection</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </BrutalModal>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxHeight: 520,
    backgroundColor: '#FFFFFF',
  },
  scrollArea: {
    maxHeight: 360,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 10,
  },
  projectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    padding: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
    }),
  },
  projectCardSelected: {
    borderColor: '#F5B731',
    backgroundColor: '#FFFDF9',
    borderWidth: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#4B5563',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  statusPill: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
  },
  statusPillRecruiting: {
    backgroundColor: '#DCFCE7',
  },
  statusPillTextRecruiting: {
    fontSize: 10,
    fontWeight: '800',
    color: '#166534',
  },
  statusPillClosed: {
    backgroundColor: '#F3F4F6',
  },
  statusPillTextClosed: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
  },
  statusPillFull: {
    backgroundColor: '#FEF3C7',
  },
  statusPillTextFull: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
  },
  cardMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleCol: {
    flex: 1,
    marginRight: 10,
  },
  projectTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 2,
  },
  capacityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  cardRightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  synergyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    gap: 3,
  },
  synergyText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.8,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  radioCircleSelected: {
    borderColor: '#F5B731',
    backgroundColor: '#F5B731',
  },
  membersRow: {
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.04)',
  },
  membersText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  techStackRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  skillChip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  skillChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#374151',
  },
  footerWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.06)',
    backgroundColor: '#FFFFFF',
    gap: 12,
  },
  newSquadLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  newSquadTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  newSquadSub: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6B7280',
  },
  confirmBtn: {
    backgroundColor: '#F5B731',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#F5B731',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.28,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
      default: {
        shadowColor: '#F5B731',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.28,
        shadowRadius: 6,
      },
    }),
  },
  confirmBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: 0.3,
  },
  emptyContainer: {
    paddingVertical: 48,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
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
    maxWidth: 290,
    marginBottom: 20,
  },
  createFirstBtn: {
    backgroundColor: '#F5B731',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  createFirstBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
});

