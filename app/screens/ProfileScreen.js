import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  Switch,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  COLORS,
  FONTS,
  BRUTAL_SHADOWS,
} from '../styles/theme';
import {
  DoodleStar,
  DoodleSparkle,
  DoodleCode,
  DoodleArrow,
  DoodleCheck,
  DoodleCross,
  DoodleUser,
} from '../components/DoodleElements';
import { useApp } from '../context/AppContext';
import { getDiceBearAvatar, resolveProfileAvatar, DICEBEAR_STYLES } from '../utils/avatar';

// ─── Pure Vector Graphic Icons (Zero Unicode Emojis) ─────────────────

function VectorTerminalIcon({ size = 18, color = '#18181B' }) {
  return (
    <View
      style={{
        width: size,
        height: size * 0.85,
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: color,
        padding: 2,
        justifyContent: 'center',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: 4,
            borderTopWidth: 3,
            borderBottomWidth: 3,
            borderLeftColor: color,
            borderTopColor: 'transparent',
            borderBottomColor: 'transparent',
            marginRight: 2,
          }}
        />
        <View style={{ width: 4, height: 1.5, backgroundColor: color }} />
      </View>
    </View>
  );
}

function VectorSlidersIcon({ size = 16, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, justifyContent: 'space-around', paddingVertical: 2 }}>
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1, position: 'relative' }}>
        <View
          style={{
            position: 'absolute',
            left: 2,
            top: -2.5,
            width: 7,
            height: 7,
            borderRadius: 3.5,
            backgroundColor: color,
          }}
        />
      </View>
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1, position: 'relative' }}>
        <View
          style={{
            position: 'absolute',
            right: 2,
            top: -2.5,
            width: 7,
            height: 7,
            borderRadius: 3.5,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

function VectorPencilIcon({ size = 15, color = '#18181B' }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotate: '45deg' }],
      }}
    >
      <View
        style={{
          width: size * 0.35,
          height: size * 0.75,
          backgroundColor: color,
          borderTopLeftRadius: 1,
          borderTopRightRadius: 1,
        }}
      />
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: size * 0.175,
          borderRightWidth: size * 0.175,
          borderTopWidth: size * 0.25,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: color,
        }}
      />
    </View>
  );
}

function VectorLocationPin({ size = 14, color = '#6B7280' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.7,
          height: size * 0.7,
          borderRadius: (size * 0.7) / 2,
          borderWidth: 1.5,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: size * 0.22,
            height: size * 0.22,
            borderRadius: (size * 0.22) / 2,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

function VectorBackIcon({ size = 16, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.65, height: 2, backgroundColor: color }} />
      <View
        style={{
          position: 'absolute',
          left: 2,
          width: size * 0.38,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: '-45deg' }, { translateY: -size * 0.12 }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 2,
          width: size * 0.38,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: '45deg' }, { translateY: size * 0.12 }],
        }}
      />
    </View>
  );
}

function VectorChevronRight({ size = 14, color = '#9CA3AF' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.45,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: '45deg' }, { translateY: -size * 0.15 }],
        }}
      />
      <View
        style={{
          width: size * 0.45,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: '-45deg' }, { translateY: size * 0.15 }],
        }}
      />
    </View>
  );
}

function VectorVerifiedBadge({ size = 18 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#0EA5E9',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
      }}
    >
      <DoodleCheck size={size * 0.6} color="#FFFFFF" />
    </View>
  );
}

function VectorCameraBadge({ size = 26 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#F5B731',
        borderWidth: 2,
        borderColor: '#18181B',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: size * 0.52,
          height: size * 0.38,
          backgroundColor: '#18181B',
          borderRadius: 2,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: size * 0.22,
            height: size * 0.22,
            borderRadius: (size * 0.22) / 2,
            backgroundColor: '#F5B731',
          }}
        />
      </View>
    </View>
  );
}

function VectorUploadIcon({ size = 15, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 2, height: size * 0.5, backgroundColor: color }} />
      <View
        style={{
          position: 'absolute',
          top: 1,
          width: size * 0.32,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: '-45deg' }, { translateX: -size * 0.08 }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 1,
          width: size * 0.32,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: '45deg' }, { translateX: size * 0.08 }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 1,
          width: size * 0.7,
          height: 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function VectorPaletteIcon({ size = 15, color = '#18181B' }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: size * 0.2,
          height: size * 0.2,
          borderRadius: (size * 0.2) / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function VectorUserIcon({ size = 15, color = '#6B7280' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.44,
          height: size * 0.44,
          borderRadius: (size * 0.44) / 2,
          borderWidth: 1.5,
          borderColor: color,
          marginBottom: 1,
        }}
      />
      <View
        style={{
          width: size * 0.75,
          height: size * 0.3,
          borderTopLeftRadius: size * 0.35,
          borderTopRightRadius: size * 0.35,
          borderWidth: 1.5,
          borderBottomWidth: 0,
          borderColor: color,
        }}
      />
    </View>
  );
}

function VectorCodeIcon({ size = 15, color = '#6B7280' }) {
  return (
    <View style={{ width: size, height: size, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      <View style={{ width: 4, height: 2, backgroundColor: color, transform: [{ rotate: '-45deg' }] }} />
      <View style={{ width: 4, height: 2, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
    </View>
  );
}

function VectorMailIcon({ size = 16, color = '#2563EB' }) {
  return (
    <View
      style={{
        width: size,
        height: size * 0.75,
        borderRadius: 3,
        borderWidth: 1.5,
        borderColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: size * 0.55,
          height: 1.5,
          backgroundColor: color,
          transform: [{ rotate: '25deg' }, { translateY: -1 }],
        }}
      />
    </View>
  );
}

function VectorCalendarIcon({ size = 16, color = '#6B7280' }) {
  return (
    <View
      style={{
        width: size,
        height: size * 0.88,
        borderRadius: 3,
        borderWidth: 1.5,
        borderColor: color,
        paddingTop: 3,
        alignItems: 'center',
      }}
    >
      <View style={{ width: '85%', height: 1.5, backgroundColor: color }} />
    </View>
  );
}

function VectorLockIcon({ size = 16, color = '#6B7280' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.5,
          height: size * 0.45,
          borderWidth: 1.5,
          borderColor: color,
          borderTopLeftRadius: size * 0.25,
          borderTopRightRadius: size * 0.25,
          borderBottomWidth: 0,
        }}
      />
      <View
        style={{
          width: size * 0.75,
          height: size * 0.45,
          backgroundColor: color,
          borderRadius: 2,
        }}
      />
    </View>
  );
}

function VectorBellIcon({ size = 16, color = '#2563EB' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.65,
          height: size * 0.55,
          borderTopLeftRadius: size * 0.35,
          borderTopRightRadius: size * 0.35,
          borderWidth: 1.5,
          borderColor: color,
        }}
      />
      <View style={{ width: size * 0.8, height: 1.5, backgroundColor: color }} />
      <View
        style={{
          width: 3,
          height: 2,
          backgroundColor: color,
          borderBottomLeftRadius: 1.5,
          borderBottomRightRadius: 1.5,
        }}
      />
    </View>
  );
}

function VectorSpeakerIcon({ size = 16, color = '#2563EB' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}>
      <View style={{ width: size * 0.3, height: size * 0.4, backgroundColor: color, borderRadius: 1 }} />
      <View
        style={{
          width: 0,
          height: 0,
          borderTopWidth: size * 0.3,
          borderBottomWidth: size * 0.3,
          borderRightWidth: size * 0.35,
          borderTopColor: 'transparent',
          borderBottomColor: 'transparent',
          borderRightColor: color,
        }}
      />
    </View>
  );
}

function VectorLogoutIcon({ size = 16, color = '#DC2626' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          left: 0,
          width: size * 0.5,
          height: size * 0.8,
          borderWidth: 1.5,
          borderColor: color,
          borderRightWidth: 0,
          borderRadius: 2,
        }}
      />
      <View style={{ width: size * 0.55, height: 2, backgroundColor: color, marginLeft: 4 }} />
      <View
        style={{
          position: 'absolute',
          right: 0,
          width: size * 0.28,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: '45deg' }, { translateY: -size * 0.1 }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 0,
          width: size * 0.28,
          height: 2,
          backgroundColor: color,
          transform: [{ rotate: '-45deg' }, { translateY: size * 0.1 }],
        }}
      />
    </View>
  );
}

function VectorRocketIcon({ size = 16, color = '#F43F5E' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.45,
          height: size * 0.7,
          backgroundColor: color,
          borderTopLeftRadius: size * 0.3,
          borderTopRightRadius: size * 0.3,
          borderBottomLeftRadius: 2,
          borderBottomRightRadius: 2,
        }}
      />
    </View>
  );
}

function VectorWrenchIcon({ size = 16, color = '#2563EB' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.65,
          height: size * 0.25,
          borderRadius: 2,
          borderWidth: 1.5,
          borderColor: color,
          transform: [{ rotate: '-45deg' }],
        }}
      />
    </View>
  );
}

function VectorClockIcon({ size = 16, color = '#10B981' }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ width: 1.5, height: size * 0.3, backgroundColor: color, position: 'absolute', top: 2 }} />
      <View style={{ width: size * 0.25, height: 1.5, backgroundColor: color, position: 'absolute', right: 2 }} />
    </View>
  );
}

function VectorShieldCheck({ size = 15, color = '#10B981' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.8,
          height: size * 0.85,
          borderRadius: 3,
          borderBottomLeftRadius: size * 0.4,
          borderBottomRightRadius: size * 0.4,
          borderWidth: 1.5,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <DoodleCheck size={size * 0.5} color={color} />
      </View>
    </View>
  );
}

// ─── Skill Categorization Helper ──────────────────────────────────────

const TECH_CATEGORIES = {
  Languages: [
    'typescript', 'javascript', 'python', 'rust', 'go', 'golang', 'java', 'c++', 'c#', 'ruby', 'php', 'swift', 'kotlin'
  ],
  Frameworks: [
    'react', 'next.js', 'react native', 'node.js', 'fastapi', 'django', 'express', 'vue', 'angular', 'svelte', 'flask', 'rails', 'flutter'
  ],
  'Infrastructure & Cloud': [
    'docker', 'kubernetes', 'aws', 'gcp', 'cloudflare', 'postgresql', 'postgres', 'mongodb', 'redis', 'graphql', 'git', 'linux', 'supabase'
  ],
};

function categorizeSkills(skillList = []) {
  if (!skillList || skillList.length === 0) return [];

  const categorized = {
    Languages: [],
    Frameworks: [],
    'Infrastructure & Cloud': [],
    'Specializations & Tools': [],
  };

  skillList.forEach((skill) => {
    const sLower = skill.trim().toLowerCase();
    let placed = false;

    for (const [catName, keywords] of Object.entries(TECH_CATEGORIES)) {
      if (keywords.some((kw) => sLower === kw || sLower.includes(kw))) {
        categorized[catName].push(skill.trim());
        placed = true;
        break;
      }
    }

    if (!placed) {
      categorized['Specializations & Tools'].push(skill.trim());
    }
  });

  return Object.entries(categorized)
    .filter(([_, list]) => list.length > 0)
    .map(([category, skills]) => ({ category, skills }));
}

function formatMemberSince(dateStr) {
  if (!dateStr) return 'Active Member';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'Active Member';
  return 'Member since ' + d.toLocaleDateString([], { month: 'long', year: 'numeric' });
}

// ─── Main ProfileScreen Component (100% Dynamic Database-Driven) ──────

export default function ProfileScreen({
  onBackToDiscover,
  onOpenChat,
  onLogout,
}) {
  const {
    currentUser,
    logout,
    updateProfile,
    pushNotificationsEnabled,
    setPushNotificationsEnabled,
    soundEnabled,
    setSoundEnabled,
    selectedDeveloperForProfile,
    setSelectedDeveloperForProfile,
    inviteDeveloper,
    skipDeveloper,
    projects = [],
    matches = [],
    invitations = [],
  } = useApp();

  const insets = useSafeAreaInsets();
  const isThirdParty = Boolean(selectedDeveloperForProfile);
  const dev = selectedDeveloperForProfile || currentUser || {};

  // Avatar Resolution
  const ownAvatarUri = resolveProfileAvatar(
    currentUser?.avatar,
    currentUser?.name || currentUser?.email || 'Developer',
    'voxel-bot'
  );
  const devAvatarUri = resolveProfileAvatar(
    dev?.avatar,
    dev?.name || dev?.id || 'Developer',
    'voxel-bot'
  );

  // Screen Modals
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);

  // Edit Profile Form State (100% Dynamic: zero default mock interests)
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatar || '');
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editRole, setEditRole] = useState(currentUser?.role || currentUser?.preferredRole || '');
  const [editExperience, setEditExperience] = useState(currentUser?.experience || '');
  const [editAvailability, setEditAvailability] = useState(currentUser?.availability || '');
  const [editLocation, setEditLocation] = useState(currentUser?.location || '');
  const [editBio, setEditBio] = useState(currentUser?.bio || currentUser?.introduction || '');
  const [skillsList, setSkillsList] = useState(currentUser?.skills || []);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [interestsList, setInterestsList] = useState(currentUser?.interests || []);
  const [editGithub, setEditGithub] = useState(currentUser?.github || '');
  const [editLinkedin, setEditLinkedin] = useState(currentUser?.linkedin || '');
  const [editPortfolio, setEditPortfolio] = useState(currentUser?.portfolio || '');
  const [isSaving, setIsSaving] = useState(false);
  const [showDicebearPicker, setShowDicebearPicker] = useState(false);

  // Safe area bottom padding to prevent BottomNav occlusion
  const bottomPadding = 28;

  

  const handleBack = () => {
    if (setSelectedDeveloperForProfile) {
      setSelectedDeveloperForProfile(null);
    }
    if (onBackToDiscover) {
      onBackToDiscover();
    }
  };

  // Open Edit Modal with refreshed state from currentUser
  const handleOpenEditModal = () => {
    setEditAvatar(currentUser?.avatar || '');
    setEditName(currentUser?.name || '');
    setEditRole(currentUser?.role || currentUser?.preferredRole || '');
    setEditExperience(currentUser?.experience || '');
    setEditAvailability(currentUser?.availability || '');
    setEditLocation(currentUser?.location || '');
    setEditBio(currentUser?.bio || currentUser?.introduction || '');
    setSkillsList(currentUser?.skills || []);
    setInterestsList(currentUser?.interests || []);
    setEditGithub(currentUser?.github || '');
    setEditLinkedin(currentUser?.linkedin || '');
    setEditPortfolio(currentUser?.portfolio || '');
    setEditModalVisible(true);
  };

  // Image Picker Upload
  const handlePickProfileImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets[0]?.uri) {
        setEditAvatar(result.assets[0].uri);
      }
    } catch (err) {
      console.warn('Profile image pick error:', err);
    }
  };

  // Skill Management
  const handleAddSkill = () => {
    if (!newSkillInput.trim()) return;
    const trimmed = newSkillInput.trim();
    if (!skillsList.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkillsList((prev) => [...prev, trimmed]);
    }
    setNewSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkillsList((prev) => prev.filter((s) => s !== skillToRemove));
  };

  // Toggle Interest Pill
  const handleToggleInterest = (interestName) => {
    if (interestsList.includes(interestName)) {
      setInterestsList((prev) => prev.filter((i) => i !== interestName));
    } else {
      setInterestsList((prev) => [...prev, interestName]);
    }
  };

  // Save Profile Handler
  const handleSaveProfile = async () => {
    if (isSaving) return;
    setIsSaving(true);

    const res = await updateProfile({
      name: editName.trim() || currentUser?.name || '',
      role: editRole.trim() || currentUser?.role || '',
      preferredRole: editRole.trim() || currentUser?.preferredRole || '',
      experience: editExperience.trim(),
      availability: editAvailability.trim(),
      location: editLocation.trim(),
      bio: editBio.trim(),
      avatar: editAvatar.trim(),
      skills: skillsList,
      interests: interestsList,
      github: editGithub.trim(),
      linkedin: editLinkedin.trim(),
      portfolio: editPortfolio.trim(),
    });

    setIsSaving(false);

    if (res?.success) {
      setEditModalVisible(false);
      showToast('PROFILE UPDATED!', COLORS.btnYellow);
    } else {
      showToast(res?.error || 'FAILED TO SAVE PROFILE', '#F87171');
    }
  };

  // Grouped skills for clean categorized display
  const categorizedSkills = useMemo(() => {
    return categorizeSkills(dev?.skills || []);
  }, [dev?.skills]);

  // Statistics derived from real records
  const userProjectsCount = useMemo(() => {
    const userId = currentUser?._id || currentUser?.id;
    if (!userId) return projects.length;
    return projects.filter(
      (p) => p.owner === userId || p.owner?._id === userId || p.ownerId === userId
    ).length;
  }, [projects, currentUser]);

  return (
    <View style={styles.container}>
      {/* ── Top Header ── */}
      <View
        style={[
          styles.headerBar,
          { paddingTop: Math.max(insets.top + 8, 16) },
        ]}
      >
        <View style={styles.headerLeft}>
          {isThirdParty ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleBack}
              style={[styles.headerIconBtn, BRUTAL_SHADOWS.xs]}
              accessibilityRole="button"
              accessibilityLabel="Back to Discover"
            >
              <VectorBackIcon size={16} color={COLORS.ink} />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerTerminalWrap}>
              <VectorTerminalIcon size={18} color={COLORS.ink} />
            </View>
          )}
          <Text style={styles.headerTitle}>Developer Profile</Text>
        </View>

        {!isThirdParty ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setSettingsModalVisible(true)}
            style={[styles.headerIconBtn, BRUTAL_SHADOWS.xs]}
            accessibilityRole="button"
            accessibilityLabel="Settings & Preferences"
          >
            <VectorSlidersIcon size={16} color={COLORS.ink} />
          </TouchableOpacity>
        ) : dev?.matchScore ? (
          <View style={[styles.matchScorePill, BRUTAL_SHADOWS.xs]}>
            <DoodleStar size={11} color="#065F46" />
            <Text style={styles.matchScoreText}>{dev.matchScore}% MATCH</Text>
          </View>
        ) : null}
      </View>

      {/* Global toast handled at App root */}

      {/* ── Scrollable Profile Feed ── */}
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── CARD 1: HERO DEVELOPER IDENTITY CARD ── */}
        <View style={[styles.heroCard, BRUTAL_SHADOWS.sm]}>
          {/* Subtle warm banner background */}
          <View style={styles.heroTopBanner} />

          {/* Centered Avatar with Verified Badge */}
          <View style={styles.heroAvatarContainer}>
            <Image
              source={{ uri: isThirdParty ? devAvatarUri : ownAvatarUri }}
              style={styles.heroAvatar}
            />
            <View style={styles.heroVerifiedBadgeWrap}>
              <VectorVerifiedBadge size={22} />
            </View>
          </View>

          {/* Developer Name & Role (Zero hardcoded mockup fallbacks) */}
          <Text style={styles.heroName} numberOfLines={1}>
            {dev?.name || 'Developer'}
          </Text>
          <Text style={styles.heroRole} numberOfLines={1}>
            {dev?.role || dev?.preferredRole || 'Developer'}
          </Text>

          {/* Location & Availability Pill (Conditional on real database values) */}
          {(dev?.location || dev?.availability) ? (
            <View style={styles.heroLocationPill}>
              {dev?.location ? (
                <View style={styles.locItem}>
                  <VectorLocationPin size={13} color="#6B7280" />
                  <Text style={styles.locText}>{dev.location}</Text>
                </View>
              ) : null}

              {dev?.location && dev?.availability ? (
                <View style={styles.locDotDivider} />
              ) : null}

              {dev?.availability ? (
                <View style={styles.activeStatusItem}>
                  <View style={styles.activeGreenDot} />
                  <Text style={styles.activeStatusText}>
                    {dev.availability}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}

          {/* Real Record Statistics (Only on Own Profile) */}
          {!isThirdParty && (
            <View style={styles.statsContainer}>
              <View style={styles.statCol}>
                <Text style={[styles.statValue, { color: '#EF4444' }]}>
                  {userProjectsCount}
                </Text>
                <Text style={styles.statLabel}>PROJECTS</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCol}>
                <Text style={[styles.statValue, { color: '#2563EB' }]}>
                  {matches.length}
                </Text>
                <Text style={styles.statLabel}>MATCHES</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCol}>
                <Text style={[styles.statValue, { color: '#D97706' }]}>
                  {invitations.length}
                </Text>
                <Text style={styles.statLabel}>INVITES</Text>
              </View>
            </View>
          )}

          {/* Candidate Experience Meta (Only on 3rd Party) */}
          {isThirdParty && dev?.experience ? (
            <View style={styles.candidateExpWrap}>
              <Text style={styles.candidateExpLabel}>EXPERIENCE LEVEL</Text>
              <Text style={styles.candidateExpValue}>{dev.experience}</Text>
            </View>
          ) : null}
        </View>

        {/* ── CARD 2: BUILDER PHILOSOPHY / BIO ── */}
        {(Boolean(dev?.bio) || Boolean(dev?.introduction)) && (
          <View style={[styles.sectionCard, BRUTAL_SHADOWS.xs]}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.headerDot, { backgroundColor: '#8B5CF6' }]} />
              <Text style={styles.sectionHeading}>Builder Philosophy</Text>
            </View>
            <Text style={styles.bioBodyText}>
              {dev.bio || dev.introduction}
            </Text>
          </View>
        )}

        {/* ── CARD 3: CORE TECH & PROFICIENCY ── */}
        <View style={[styles.sectionCard, BRUTAL_SHADOWS.xs]}>
          <View style={styles.sectionHeaderRow}>
            <View style={[styles.headerDot, { backgroundColor: '#2563EB' }]} />
            <Text style={styles.sectionHeading}>Core Tech & Proficiency</Text>
          </View>

          {categorizedSkills.length > 0 ? (
            categorizedSkills.map((catGroup, idx) => (
              <View key={catGroup.category} style={idx > 0 && styles.categoryGroupMargin}>
                <Text style={styles.categorySubheading}>{catGroup.category}</Text>
                <View style={styles.skillsTagRow}>
                  {catGroup.skills.map((skill) => (
                    <View
                      key={skill}
                      style={[
                        styles.skillPill,
                        catGroup.category === 'Languages' && styles.skillPillBlue,
                        catGroup.category === 'Frameworks' && styles.skillPillRose,
                        catGroup.category === 'Infrastructure & Cloud' && styles.skillPillTeal,
                        catGroup.category === 'Specializations & Tools' && styles.skillPillAmber,
                      ]}
                    >
                      <Text
                        style={[
                          styles.skillPillText,
                          catGroup.category === 'Languages' && styles.skillPillTextBlue,
                          catGroup.category === 'Frameworks' && styles.skillPillTextRose,
                          catGroup.category === 'Infrastructure & Cloud' && styles.skillPillTextTeal,
                          catGroup.category === 'Specializations & Tools' && styles.skillPillTextAmber,
                        ]}
                      >
                        {skill}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyStackText}>
              No skills listed yet. Tap Edit Profile to showcase your stack.
            </Text>
          )}
        </View>

        {/* ── CARD 4: LOOKING TO COLLABORATE (100% Dynamic Database-Driven) ── */}
        {((dev?.interests && dev.interests.length > 0) || (dev?.lookingTo && (Array.isArray(dev.lookingTo) ? dev.lookingTo.length > 0 : Boolean(dev.lookingTo)))) ? (
          <View style={[styles.sectionCard, BRUTAL_SHADOWS.xs]}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.headerDot, { backgroundColor: '#F97316' }]} />
              <Text style={styles.sectionHeading}>Looking to Collaborate</Text>
            </View>

            <View style={styles.collabList}>
              {(dev?.interests && dev.interests.length > 0
                ? dev.interests
                : (Array.isArray(dev?.lookingTo)
                    ? dev.lookingTo.map((i) => (typeof i === 'string' ? i : i.label))
                    : typeof dev?.lookingTo === 'string'
                      ? [dev.lookingTo]
                      : []
                  )
              )
                .filter(Boolean)
                .map((interest, idx) => {
                  const iLower = String(interest).toLowerCase();
                  const isRocket = iLower.includes('mvp') || iLower.includes('startup') || idx % 3 === 0;
                  const isWrench = iLower.includes('tool') || iLower.includes('open') || idx % 3 === 1;

                  return (
                    <View key={interest + idx} style={styles.collabItemCard}>
                      <View
                        style={[
                          styles.collabIconWrap,
                          { backgroundColor: isRocket ? '#FFE4E6' : isWrench ? '#EFF6FF' : '#ECFDF5' },
                        ]}
                      >
                        {isRocket ? (
                          <VectorRocketIcon size={16} color="#E11D48" />
                        ) : isWrench ? (
                          <VectorWrenchIcon size={16} color="#2563EB" />
                        ) : (
                          <VectorClockIcon size={16} color="#059669" />
                        )}
                      </View>
                      <Text style={styles.collabItemText}>{interest}</Text>
                    </View>
                  );
                })}
            </View>
          </View>
        ) : null}

        {/* ── CARD 5: PUBLIC LINKS & PORTFOLIO ── */}
        {(Boolean(dev?.github) || Boolean(dev?.linkedin) || Boolean(dev?.portfolio)) && (
          <View style={[styles.sectionCard, BRUTAL_SHADOWS.xs]}>
            <View style={styles.sectionHeaderRow}>
              <View style={[styles.headerDot, { backgroundColor: '#10B981' }]} />
              <Text style={styles.sectionHeading}>Public Links & Portfolio</Text>
            </View>

            <View style={styles.linksCol}>
              {Boolean(dev?.github) && (
                <View style={styles.linkRowItem}>
                  <View style={styles.linkIconCircle}>
                    <Text style={styles.linkIconCircleText}>gh</Text>
                  </View>
                  <Text style={styles.linkUrlText} numberOfLines={1}>
                    {dev.github}
                  </Text>
                </View>
              )}

              {Boolean(dev?.linkedin) && (
                <View style={styles.linkRowItem}>
                  <View style={styles.linkIconCircle}>
                    <Text style={styles.linkIconCircleText}>in</Text>
                  </View>
                  <Text style={styles.linkUrlText} numberOfLines={1}>
                    {dev.linkedin}
                  </Text>
                </View>
              )}

              {Boolean(dev?.portfolio) && (
                <View style={styles.linkRowItem}>
                  <View style={styles.linkIconCircle}>
                    <Text style={styles.linkIconCircleText}>web</Text>
                  </View>
                  <Text style={styles.linkUrlText} numberOfLines={1}>
                    {dev.portfolio}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* ── BOTTOM ACTIONS: OWN PROFILE ── */}
        {!isThirdParty ? (
          <View style={styles.bottomActionsWrap}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleOpenEditModal}
              style={[styles.editProfileBtn, BRUTAL_SHADOWS.sm]}
              accessibilityRole="button"
              accessibilityLabel="Edit Profile"
            >
              <VectorPencilIcon size={15} color={COLORS.ink} />
              <Text style={styles.editProfileBtnText}>Edit Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setSettingsModalVisible(true)}
              style={[styles.settingsPrefBtn, BRUTAL_SHADOWS.xs]}
              accessibilityRole="button"
              accessibilityLabel="Settings & Preferences"
            >
              <VectorSlidersIcon size={15} color={COLORS.ink} />
              <Text style={styles.settingsPrefBtnText}>Settings & Preferences</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* ── BOTTOM ACTIONS: CANDIDATE PROFILE ── */
          <View style={styles.bottomActionsWrap}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                if (inviteDeveloper && dev) {
                  inviteDeveloper(dev);
                  showToast(
                    `INVITATION SENT TO ${dev.name?.toUpperCase() || 'DEVELOPER'}!`,
                    '#10B981'
                  );
                }
              }}
              style={[styles.editProfileBtn, BRUTAL_SHADOWS.sm]}
            >
              <Text style={styles.editProfileBtnText}>Invite to Collaborate</Text>
              <DoodleArrow direction="right" size={13} color={COLORS.ink} style={{ marginLeft: 6 }} />
            </TouchableOpacity>

            {skipDeveloper ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  skipDeveloper(dev);
                  showToast('PASSED DEVELOPER', '#F87171');
                  handleBack();
                }}
                style={[styles.passCandidateBtn, BRUTAL_SHADOWS.xs]}
              >
                <DoodleCross size={13} color="#DC2626" />
                <Text style={styles.passCandidateBtnText}>Pass Candidate</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleBack}
              style={[styles.settingsPrefBtn, BRUTAL_SHADOWS.xs]}
            >
              <VectorBackIcon size={14} color={COLORS.ink} />
              <Text style={styles.settingsPrefBtnText}>Back to Discover</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* MODAL 1: EDIT PROFILE MODAL                                     */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalFullContainer}
        >
          {/* Modal Header */}
          <View
            style={[
              styles.modalTopNav,
              { paddingTop: Math.max(insets.top + 8, 16) },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setEditModalVisible(false)}
              style={styles.modalBackBtn}
              accessibilityLabel="Cancel edit"
            >
              <VectorBackIcon size={16} color={COLORS.ink} />
            </TouchableOpacity>

            <Text style={styles.modalNavTitle}>Edit Profile</Text>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSaveProfile}
              disabled={isSaving}
              style={styles.modalSaveNavBtn}
            >
              <Text style={styles.modalSaveNavText}>Save</Text>
            </TouchableOpacity>
          </View>

          {/* Form Scroll Area */}
          <ScrollView
            style={styles.modalFormScroll}
            contentContainerStyle={styles.modalFormScrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Card 1: Identity & Role */}
            <View style={[styles.editSectionCard, BRUTAL_SHADOWS.xs]}>
              <View style={styles.editSectionHeader}>
                <DoodleUser size={14} color={COLORS.ink} />
                <Text style={styles.editSectionTitle}>Identity & Role</Text>
              </View>

              {/* Avatar Center with Camera Badge */}
              <View style={styles.editAvatarCenter}>
                <View style={styles.editAvatarWrap}>
                  <Image
                    source={{
                      uri: resolveProfileAvatar(editAvatar, editName || 'Dev', 'voxel-bot'),
                    }}
                    style={styles.editAvatarPreview}
                  />
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handlePickProfileImage}
                    style={styles.cameraBadgeBtn}
                  >
                    <VectorCameraBadge size={28} />
                  </TouchableOpacity>
                </View>

                {/* Avatar Action Buttons */}
                <View style={styles.avatarBtnRow}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handlePickProfileImage}
                    style={[styles.avatarSubBtn, BRUTAL_SHADOWS.xs]}
                  >
                    <VectorUploadIcon size={13} color={COLORS.ink} />
                    <Text style={styles.avatarSubBtnText}>Upload Image</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setShowDicebearPicker(!showDicebearPicker)}
                    style={[styles.avatarSubBtn, BRUTAL_SHADOWS.xs]}
                  >
                    <VectorPaletteIcon size={13} color={COLORS.ink} />
                    <Text style={styles.avatarSubBtnText}>Choose Preset</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.avatarRecommendationText}>
                  Recommended size: 400x400 JPG or PNG. Max 5MB.
                </Text>

                {/* DiceBear Preset Picker Drawer */}
                {showDicebearPicker && (
                  <View style={styles.dicebearDrawer}>
                    <View style={styles.dicebearGrid}>
                      {DICEBEAR_STYLES.map((styleObj) => {
                        const isSelected = editAvatar.includes(`/${styleObj.id}/`);
                        return (
                          <TouchableOpacity
                            key={styleObj.id}
                            activeOpacity={0.8}
                            onPress={() => {
                              const newAv = getDiceBearAvatar(
                                editName || currentUser?.name || 'Developer',
                                styleObj.id
                              );
                              setEditAvatar(newAv);
                            }}
                            style={[
                              styles.dicebearOptionPill,
                              isSelected && styles.dicebearOptionPillActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.dicebearOptionText,
                                isSelected && styles.dicebearOptionTextActive,
                              ]}
                            >
                              {styleObj.name}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => {
                        const randSeed = `dev-${Math.random().toString(36).substring(2, 7)}`;
                        setEditAvatar(getDiceBearAvatar(randSeed, 'voxel-bot'));
                      }}
                      style={[styles.randomDicebearBtn, BRUTAL_SHADOWS.xs]}
                    >
                      <DoodleSparkle size={13} color={COLORS.ink} />
                      <Text style={styles.randomDicebearText}>Randomize Avatar</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Developer Handle / Name */}
              <View style={styles.inputFieldBlock}>
                <Text style={styles.inputFieldLabel}>Developer Handle / Name</Text>
                <View style={styles.iconInputWrap}>
                  <VectorUserIcon size={16} color="#6B7280" />
                  <TextInput
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="e.g. Alex Rivera"
                    placeholderTextColor="#9CA3AF"
                    style={styles.fieldTextInput}
                  />
                </View>
              </View>

              {/* Primary Engineering Role */}
              <View style={styles.inputFieldBlock}>
                <Text style={styles.inputFieldLabel}>Primary Engineering Role</Text>
                <View style={styles.iconInputWrap}>
                  <VectorCodeIcon size={16} color="#6B7280" />
                  <TextInput
                    value={editRole}
                    onChangeText={setEditRole}
                    placeholder="e.g. Full Stack Developer"
                    placeholderTextColor="#9CA3AF"
                    style={styles.fieldTextInput}
                  />
                </View>
              </View>

              {/* Experience Level Selector */}
              <View style={styles.inputFieldBlock}>
                <Text style={styles.inputFieldLabel}>Experience Level</Text>
                <View style={styles.selectorPillsRow}>
                  {['Junior', 'Mid (2-4 yrs)', 'Senior (5+ yrs)', 'Staff / Lead'].map(
                    (level) => {
                      const isSelected = editExperience.toLowerCase() === level.toLowerCase();
                      return (
                        <TouchableOpacity
                          key={level}
                          activeOpacity={0.8}
                          onPress={() => setEditExperience(level)}
                          style={[
                            styles.selectorPill,
                            isSelected && styles.selectorPillActiveYellow,
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectorPillText,
                              isSelected && styles.selectorPillTextActive,
                            ]}
                          >
                            {level}
                          </Text>
                        </TouchableOpacity>
                      );
                    }
                  )}
                </View>
              </View>

              {/* Availability Intent Selector */}
              <View style={styles.inputFieldBlock}>
                <Text style={styles.inputFieldLabel}>Availability Intent</Text>
                <View style={styles.selectorPillsRow}>
                  {[
                    'Full-time',
                    'Part-time (15-20h/w)',
                    'Open to Co-founder',
                    'Weekend Hackathons',
                  ].map((intent) => {
                    const isSelected = editAvailability.toLowerCase() === intent.toLowerCase();
                    return (
                      <TouchableOpacity
                        key={intent}
                        activeOpacity={0.8}
                        onPress={() => setEditAvailability(intent)}
                        style={[
                          styles.selectorPill,
                          isSelected && styles.selectorPillActiveBlue,
                        ]}
                      >
                        <Text
                          style={[
                            styles.selectorPillText,
                            isSelected && styles.selectorPillTextActiveWhite,
                          ]}
                        >
                          {intent}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Base Location & Timezone */}
              <View style={styles.inputFieldBlock}>
                <Text style={styles.inputFieldLabel}>Base Location & Timezone</Text>
                <View style={styles.iconInputWrap}>
                  <VectorLocationPin size={16} color="#6B7280" />
                  <TextInput
                    value={editLocation}
                    onChangeText={setEditLocation}
                    placeholder="e.g. Berlin (UTC+2) / Remote"
                    placeholderTextColor="#9CA3AF"
                    style={styles.fieldTextInput}
                  />
                </View>
              </View>
            </View>

            {/* Card 2: Builder Philosophy (Bio) */}
            <View style={[styles.editSectionCard, BRUTAL_SHADOWS.xs]}>
              <View style={styles.editSectionHeaderBetween}>
                <View style={styles.editSectionHeader}>
                  <DoodleCode symbol="//" color={COLORS.ink} bgColor="#FEF08A" style={{ borderWidth: 0, padding: 0 }} textStyle={{ fontSize: 11 }} />
                  <Text style={styles.editSectionTitle}>Builder Philosophy</Text>
                </View>
                <Text style={styles.charCounterText}>{editBio.length} / 280</Text>
              </View>

              <TextInput
                value={editBio}
                onChangeText={setEditBio}
                maxLength={280}
                multiline
                numberOfLines={4}
                placeholder="Write what drives your technical decisions and what problems you love solving together..."
                placeholderTextColor="#9CA3AF"
                style={styles.bioTextarea}
              />
              <Text style={styles.bioHelperText}>
                Write what drives your technical decisions and what problems you love solving together.
              </Text>
            </View>

            {/* Card 3: Tech Stack & Interests */}
            <View style={[styles.editSectionCard, BRUTAL_SHADOWS.xs]}>
              <View style={styles.editSectionHeader}>
                <VectorTerminalIcon size={16} color={COLORS.ink} />
                <Text style={styles.editSectionTitle}>Tech Stack & Interests</Text>
              </View>

              <Text style={styles.subFieldLabel}>Core Skills</Text>
              <View style={styles.editSkillsWrap}>
                {skillsList.map((skill) => (
                  <View key={skill} style={styles.editableSkillPill}>
                    <Text style={styles.editableSkillText}>{skill}</Text>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleRemoveSkill(skill)}
                      style={styles.removeSkillBtn}
                    >
                      <DoodleCross size={9} color={COLORS.ink} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              {/* Add Skill Inline Form */}
              <View style={styles.addSkillRow}>
                <TextInput
                  value={newSkillInput}
                  onChangeText={setNewSkillInput}
                  placeholder="+ Add Skill (e.g. GraphQL, Kubernetes)"
                  placeholderTextColor="#9CA3AF"
                  style={styles.addSkillInput}
                  onSubmitEditing={handleAddSkill}
                />
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleAddSkill}
                  style={styles.addSkillBtn}
                >
                  <Text style={styles.addSkillBtnText}>Add</Text>
                </TouchableOpacity>
              </View>

              {/* Collaboration Interests (Starts empty unless user already has interests) */}
              <Text style={[styles.subFieldLabel, { marginTop: 16 }]}>
                Collaboration Interests
              </Text>
              {interestsList.length > 0 ? (
                <View style={styles.interestsPillGrid}>
                  {interestsList.map((interest) => (
                    <View key={interest} style={[styles.interestTogglePill, styles.interestTogglePillActive]}>
                      <DoodleCheck size={11} color={COLORS.ink} />
                      <Text style={[styles.interestToggleText, styles.interestToggleTextActive]}>
                        {interest}
                      </Text>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => handleToggleInterest(interest)}
                        style={{ marginLeft: 4 }}
                      >
                        <DoodleCross size={9} color={COLORS.ink} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={[styles.emptyStackText, { marginBottom: 8 }]}>
                  No collaboration interests added yet. Choose options below or add custom interests:
                </Text>
              )}

              {/* Suggestions Grid */}
              <View style={[styles.interestsPillGrid, { marginTop: 8 }]}>
                {[
                  'Early-Stage MVPs',
                  'Open Source Tooling',
                  'Weekend Hackathons',
                  'AI & LLM Apps',
                  'Developer Tooling',
                  'Indie Products',
                ]
                  .filter((item) => !interestsList.includes(item))
                  .map((interest) => (
                    <TouchableOpacity
                      key={interest}
                      activeOpacity={0.8}
                      onPress={() => handleToggleInterest(interest)}
                      style={styles.interestTogglePill}
                    >
                      <View style={styles.interestPlusIcon}>
                        <Text style={styles.interestPlusText}>+</Text>
                      </View>
                      <Text style={styles.interestToggleText}>{interest}</Text>
                    </TouchableOpacity>
                  ))}
              </View>
            </View>

            {/* Card 4: Public Links & Portfolio */}
            <View style={[styles.editSectionCard, BRUTAL_SHADOWS.xs]}>
              <View style={styles.editSectionHeader}>
                <DoodleCode symbol="<>" color={COLORS.ink} bgColor="#E0F2FE" style={{ borderWidth: 0, padding: 0 }} textStyle={{ fontSize: 10 }} />
                <Text style={styles.editSectionTitle}>Public Links & Portfolio</Text>
              </View>

              <View style={styles.inputFieldBlock}>
                <Text style={styles.inputFieldLabel}>GitHub Profile</Text>
                <View style={styles.iconInputWrap}>
                  <Text style={styles.linkPrefixText}>gh</Text>
                  <TextInput
                    value={editGithub}
                    onChangeText={setEditGithub}
                    placeholder="https://github.com/username"
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="none"
                    style={styles.fieldTextInput}
                  />
                </View>
              </View>

              <View style={styles.inputFieldBlock}>
                <Text style={styles.inputFieldLabel}>LinkedIn Profile</Text>
                <View style={styles.iconInputWrap}>
                  <Text style={styles.linkPrefixText}>in</Text>
                  <TextInput
                    value={editLinkedin}
                    onChangeText={setEditLinkedin}
                    placeholder="https://linkedin.com/in/username"
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="none"
                    style={styles.fieldTextInput}
                  />
                </View>
              </View>

              <View style={styles.inputFieldBlock}>
                <Text style={styles.inputFieldLabel}>Personal Website / Blog</Text>
                <View style={styles.iconInputWrap}>
                  <Text style={styles.linkPrefixText}>web</Text>
                  <TextInput
                    value={editPortfolio}
                    onChangeText={setEditPortfolio}
                    placeholder="https://yourdomain.dev"
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="none"
                    style={styles.fieldTextInput}
                  />
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Sticky Bottom Bar */}
          <View
            style={[
              styles.modalStickyFooter,
              { paddingBottom: Math.max(insets.bottom, 14) },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setEditModalVisible(false)}
              style={[styles.footerCancelBtn, BRUTAL_SHADOWS.xs]}
            >
              <Text style={styles.footerCancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleSaveProfile}
              disabled={isSaving}
              style={[styles.footerSaveBtn, BRUTAL_SHADOWS.xs]}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color={COLORS.ink} />
              ) : (
                <>
                  <Text style={styles.footerSaveText}>Save Changes</Text>
                  <DoodleArrow direction="right" size={13} color={COLORS.ink} style={{ marginLeft: 6 }} />
                </>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* MODAL 2: SETTINGS & ACCOUNT MODAL                               */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <Modal
        visible={settingsModalVisible}
        animationType="slide"
        onRequestClose={() => setSettingsModalVisible(false)}
      >
        <View style={styles.modalFullContainer}>
          {/* Header */}
          <View
            style={[
              styles.modalTopNav,
              { paddingTop: Math.max(insets.top + 8, 16) },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSettingsModalVisible(false)}
              style={styles.modalBackBtn}
              accessibilityLabel="Back"
            >
              <VectorBackIcon size={16} color={COLORS.ink} />
            </TouchableOpacity>

            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.modalNavTitle}>Settings & Account</Text>
              <Text style={styles.modalNavSubtitle}>Manage preferences & credentials</Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSettingsModalVisible(false)}
              style={styles.modalCloseCircleBtn}
              accessibilityLabel="Close"
            >
              <DoodleCross size={14} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          {/* Settings Feed */}
          <ScrollView
            style={styles.modalFormScroll}
            contentContainerStyle={[
              styles.modalFormScrollContent,
              { paddingBottom: bottomPadding },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* ── SECTION 1: ACCOUNT INFORMATION ── */}
            <View style={styles.settingsSectionHeaderRow}>
              <Text style={styles.settingsSectionLabel}>ACCOUNT INFORMATION</Text>
              <View style={styles.authBadgePill}>
                <VectorShieldCheck size={14} color="#059669" />
                <Text style={styles.authBadgeText}>Authenticated</Text>
              </View>
            </View>

            <View style={[styles.settingsGroupCard, BRUTAL_SHADOWS.xs]}>
              {/* Primary Email */}
              <View style={styles.settingsRowItem}>
                <View style={styles.settingsIconCircle}>
                  <VectorMailIcon size={16} color="#2563EB" />
                </View>
                <View style={styles.settingsTextCol}>
                  <Text style={styles.settingsItemLabel}>Primary Email</Text>
                  <Text style={styles.settingsItemValue}>
                    {currentUser?.email || 'user@builder.dev'}
                  </Text>
                </View>
                {currentUser?.isVerified ? (
                  <View style={styles.verifiedPill}>
                    <DoodleCheck size={10} color="#15803D" />
                    <Text style={styles.verifiedPillText}>Verified</Text>
                  </View>
                ) : null}
              </View>

              {/* Linked GitHub (Only if available) */}
              {currentUser?.github ? (
                <>
                  <View style={styles.settingsRowDivider} />
                  <View style={styles.settingsRowItem}>
                    <View style={styles.settingsIconCircle}>
                      <Text style={{ fontSize: 11, fontWeight: '900', color: '#18181B' }}>gh</Text>
                    </View>
                    <View style={styles.settingsTextCol}>
                      <Text style={styles.settingsItemLabel}>Linked GitHub</Text>
                      <Text style={styles.settingsItemValue}>{currentUser.github}</Text>
                    </View>
                    <View style={styles.syncedPill}>
                      <Text style={styles.syncedPillText}>Synced</Text>
                    </View>
                  </View>
                </>
              ) : null}

              <View style={styles.settingsRowDivider} />

              {/* DevDate Status */}
              <View style={styles.settingsRowItem}>
                <View style={styles.settingsIconCircle}>
                  <VectorCalendarIcon size={16} color="#6B7280" />
                </View>
                <View style={styles.settingsTextCol}>
                  <Text style={styles.settingsItemLabel}>DevDate Status</Text>
                  <Text style={styles.settingsItemValue}>
                    {formatMemberSince(currentUser?.createdAt)}
                  </Text>
                </View>
              </View>

              <View style={styles.settingsRowDivider} />

              {/* Change Password */}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() =>
                  Alert.alert(
                    'Change Password',
                    'Password reset requests can be dispatched from the login screen or via auth settings.'
                  )
                }
                style={styles.settingsRowItem}
              >
                <View style={styles.settingsIconCircle}>
                  <VectorLockIcon size={16} color="#6B7280" />
                </View>
                <View style={styles.settingsTextCol}>
                  <Text style={styles.settingsItemLabel}>Change Password</Text>
                  <Text style={styles.settingsItemSubtext}>Tap to update credentials</Text>
                </View>
                <VectorChevronRight size={14} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* ── SECTION 2: PREFERENCES (Genuine local persistence across restarts) ── */}
            <Text style={[styles.settingsSectionLabel, { marginTop: 18 }]}>PREFERENCES</Text>

            <View style={[styles.settingsGroupCard, BRUTAL_SHADOWS.xs]}>
              {/* Push Notifications */}
              <View style={styles.settingsRowItem}>
                <View style={styles.settingsIconCircle}>
                  <VectorBellIcon size={16} color="#2563EB" />
                </View>
                <View style={styles.settingsTextCol}>
                  <Text style={styles.settingsItemLabel}>Push Notifications</Text>
                  <Text style={styles.settingsItemSubtext}>
                    Alerts for invitations, new mutual matches, and direct messages
                  </Text>
                </View>
                <Switch
                  value={pushNotificationsEnabled}
                  onValueChange={(val) => {
                    setPushNotificationsEnabled(val);
                    showToast(val ? 'NOTIFICATIONS ON' : 'NOTIFICATIONS MUTED');
                  }}
                  trackColor={{ false: '#E5E7EB', true: '#F5B731' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.settingsRowDivider} />

              {/* Sound Effects */}
              <View style={styles.settingsRowItem}>
                <View style={styles.settingsIconCircle}>
                  <VectorSpeakerIcon size={16} color="#2563EB" />
                </View>
                <View style={styles.settingsTextCol}>
                  <Text style={styles.settingsItemLabel}>Sound Effects</Text>
                  <Text style={styles.settingsItemSubtext}>
                    In-app audio cues for incoming messages and match reveals
                  </Text>
                </View>
                <Switch
                  value={soundEnabled}
                  onValueChange={(val) => {
                    setSoundEnabled(val);
                    showToast(val ? 'SOUND EFFECTS ON' : 'SOUND MUTED');
                  }}
                  trackColor={{ false: '#E5E7EB', true: '#F5B731' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>

            {/* ── SECTION 3: PRIVACY & DATA ── */}
            <Text style={[styles.settingsSectionLabel, { marginTop: 18 }]}>PRIVACY & DATA</Text>

            <View style={[styles.settingsGroupCard, BRUTAL_SHADOWS.xs]}>
              {/* Terms & Privacy Notice */}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() =>
                  Alert.alert(
                    'DevDate Terms & Privacy',
                    'DevDate protects developer identity, communication confidentiality, and open-source project safety.'
                  )
                }
                style={styles.settingsRowItem}
              >
                <View style={styles.settingsIconCircle}>
                  <VectorShieldCheck size={16} color="#6B7280" />
                </View>
                <View style={styles.settingsTextCol}>
                  <Text style={styles.settingsItemLabel}>Privacy Policy & Terms</Text>
                  <Text style={styles.settingsItemSubtext}>
                    Compliance, cookie policy, legal
                  </Text>
                </View>
                <VectorChevronRight size={14} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            {/* ── SECTION 4: ACCOUNT ACTIONS ── */}
            <Text style={[styles.settingsSectionLabel, { marginTop: 18 }]}>ACCOUNT ACTIONS</Text>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                setSettingsModalVisible(false);
                if (onLogout) onLogout();
                else logout();
              }}
              style={[styles.logoutBtnCard, BRUTAL_SHADOWS.xs]}
            >
              <VectorLogoutIcon size={16} color="#DC2626" />
              <Text style={styles.logoutBtnText}>Log Out</Text>
            </TouchableOpacity>

            {/* Footer */}
            <View style={styles.settingsFooterWrap}>
              <Text style={styles.settingsVersionText}>DevDate Mobile v2.4.0 (Build 418)</Text>
              <Text style={styles.settingsSubFooterText}>
                Crafted with care for builder communities
              </Text>
            </View>
          </ScrollView>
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

  // ── Header Bar ──
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: COLORS.canvas,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTerminalWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#18181B',
    letterSpacing: -0.3,
  },
  matchScorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    borderWidth: 1.5,
    borderColor: '#10B981',
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  matchScoreText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#065F46',
  },

  // ── Toast ──
  toastContainer: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    zIndex: 999,
    borderWidth: 1.5,
    borderColor: '#18181B',
    borderRadius: 9999,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  toastText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#18181B',
  },

  // ── Scroll Content ──
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },

  // ── Card 1: Hero Identity Card ──
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  heroTopBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#FFF7ED',
    borderBottomWidth: 1,
    borderBottomColor: '#FFEDD5',
  },
  heroAvatarContainer: {
    position: 'relative',
    marginTop: 10,
    marginBottom: 12,
  },
  heroAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2.5,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  heroVerifiedBadgeWrap: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  heroName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#18181B',
    marginBottom: 4,
    textAlign: 'center',
  },
  heroRole: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
    marginBottom: 12,
    textAlign: 'center',
  },
  heroLocationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 18,
    gap: 8,
  },
  locItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  locDotDivider: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#D1D5DB',
  },
  activeStatusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  activeGreenDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  activeStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },

  // Stats Box
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#F9FAFB',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    width: '100%',
    paddingVertical: 14,
  },
  statCol: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#E5E7EB',
  },
  candidateExpWrap: {
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    width: '100%',
  },
  candidateExpLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    marginBottom: 2,
  },
  candidateExpValue: {
    fontSize: 13,
    fontWeight: '900',
    color: '#18181B',
  },

  // ── Section Card General ──
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 16,
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  headerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '900',
    color: '#18181B',
  },
  bioBodyText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: '#374151',
  },

  // Core Tech & Proficiency
  categoryGroupMargin: {
    marginTop: 12,
  },
  categorySubheading: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  skillsTagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillPill: {
    borderRadius: 9999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderWidth: 1,
  },
  skillPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  skillPillBlue: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  skillPillTextBlue: {
    color: '#1D4ED8',
  },
  skillPillRose: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
  },
  skillPillTextRose: {
    color: '#BE123C',
  },
  skillPillTeal: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  skillPillTextTeal: {
    color: '#047857',
  },
  skillPillAmber: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  skillPillTextAmber: {
    color: '#B45309',
  },
  emptyStackText: {
    fontSize: 12.5,
    color: '#6B7280',
    fontStyle: 'italic',
  },

  // Looking to Collaborate
  collabList: {
    gap: 8,
  },
  collabItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 10,
    gap: 12,
  },
  collabIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collabItemText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#18181B',
  },

  // Public Links & Portfolio
  linksCol: {
    gap: 8,
  },
  linkRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  linkIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkIconCircleText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#18181B',
  },
  linkUrlText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
    flex: 1,
  },

  // Bottom Buttons
  bottomActionsWrap: {
    gap: 10,
    marginTop: 4,
    marginBottom: 16,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5B731',
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 14,
    gap: 8,
  },
  editProfileBtnText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#18181B',
  },
  settingsPrefBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 13,
    gap: 8,
  },
  settingsPrefBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#18181B',
  },
  passCandidateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF1F2',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#DC2626',
    paddingVertical: 12,
    gap: 6,
  },
  passCandidateBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#DC2626',
  },

  // ═══════════════════════════════════════════════════════════════
  // MODAL SHARED STYLES
  // ═══════════════════════════════════════════════════════════════
  modalFullContainer: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  modalTopNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: COLORS.canvas,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalNavTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#18181B',
  },
  modalNavSubtitle: {
    fontSize: 11.5,
    color: '#6B7280',
    marginTop: 1,
  },
  modalSaveNavBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#FEF08A',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#18181B',
  },
  modalSaveNavText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#18181B',
  },

  // Modal Form Scroll
  modalFormScroll: {
    flex: 1,
  },
  modalFormScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 30,
  },

  // Edit Sections
  editSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 16,
    marginBottom: 16,
  },
  editSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  editSectionHeaderBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  editSectionTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#18181B',
  },
  charCounterText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
  },

  // Avatar Center
  editAvatarCenter: {
    alignItems: 'center',
    marginBottom: 16,
  },
  editAvatarWrap: {
    position: 'relative',
    marginBottom: 10,
  },
  editAvatarPreview: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  cameraBadgeBtn: {
    position: 'absolute',
    bottom: -2,
    right: -2,
  },
  avatarBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  avatarSubBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  avatarSubBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#18181B',
  },
  avatarRecommendationText: {
    fontSize: 10.5,
    color: '#6B7280',
    textAlign: 'center',
  },

  // DiceBear Drawer
  dicebearDrawer: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 10,
    marginTop: 10,
  },
  dicebearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  dicebearOptionPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dicebearOptionPillActive: {
    backgroundColor: '#F5B731',
    borderColor: '#18181B',
  },
  dicebearOptionText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#374151',
  },
  dicebearOptionTextActive: {
    color: '#18181B',
    fontWeight: '900',
  },
  randomDicebearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF08A',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingVertical: 6,
  },
  randomDicebearText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#18181B',
  },

  // Inputs
  inputFieldBlock: {
    marginBottom: 12,
  },
  inputFieldLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#374151',
    marginBottom: 6,
  },
  iconInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
    gap: 8,
  },
  fieldTextInput: {
    flex: 1,
    fontSize: 13,
    color: '#18181B',
  },
  linkPrefixText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#18181B',
    fontFamily: FONTS.mono,
  },

  // Selector Pills
  selectorPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  selectorPill: {
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  selectorPillActiveYellow: {
    backgroundColor: '#F5B731',
    borderColor: '#18181B',
    borderWidth: 1.5,
  },
  selectorPillActiveBlue: {
    backgroundColor: '#2563EB',
    borderColor: '#18181B',
    borderWidth: 1.5,
  },
  selectorPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#4B5563',
  },
  selectorPillTextActive: {
    color: '#18181B',
    fontWeight: '900',
  },
  selectorPillTextActiveWhite: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  // Textarea
  bioTextarea: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#18181B',
    padding: 12,
    fontSize: 13,
    color: '#18181B',
    minHeight: 90,
    textAlignVertical: 'top',
    marginBottom: 6,
  },
  bioHelperText: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 15,
  },

  // Skills Editing
  subFieldLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#4B5563',
    marginBottom: 8,
  },
  editSkillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  editableSkillPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 4,
    gap: 5,
  },
  editableSkillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E40AF',
  },
  removeSkillBtn: {
    padding: 2,
  },
  addSkillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addSkillInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 12.5,
    color: '#18181B',
  },
  addSkillBtn: {
    backgroundColor: '#FEF08A',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addSkillBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#18181B',
  },

  // Interests Grid
  interestsPillGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  interestTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  interestTogglePillActive: {
    backgroundColor: '#FEF08A',
    borderColor: '#18181B',
    borderWidth: 1.5,
  },
  interestPlusIcon: {
    width: 12,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  interestPlusText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#6B7280',
    lineHeight: 12,
  },
  interestToggleText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#4B5563',
  },
  interestToggleTextActive: {
    color: '#18181B',
    fontWeight: '900',
  },

  // Modal Sticky Footer
  modalStickyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 2,
    borderTopColor: '#18181B',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  footerCancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingVertical: 12,
  },
  footerCancelText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#18181B',
  },
  footerSaveBtn: {
    flex: 1.6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5B731',
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#18181B',
    paddingVertical: 12,
  },
  footerSaveText: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#18181B',
  },

  // ═══════════════════════════════════════════════════════════════
  // SETTINGS MODAL STYLES
  // ═══════════════════════════════════════════════════════════════
  settingsSectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  settingsSectionLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: '#6B7280',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  authBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  authBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#059669',
  },
  settingsGroupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#18181B',
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  settingsRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingsRowDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  settingsIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingsTextCol: {
    flex: 1,
  },
  settingsItemLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#18181B',
    marginBottom: 2,
  },
  settingsItemValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  settingsItemSubtext: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 15,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  verifiedPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#15803D',
  },
  syncedPill: {
    backgroundColor: '#EFF6FF',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  syncedPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#2563EB',
  },
  logoutBtnCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#DC2626',
    paddingVertical: 14,
    marginTop: 4,
  },
  logoutBtnText: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#DC2626',
  },
  settingsFooterWrap: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 10,
  },
  settingsVersionText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    marginBottom: 2,
  },
  settingsSubFooterText: {
    fontSize: 10,
    color: '#9CA3AF',
  },
  passCandidateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF1F2',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#DC2626',
    paddingVertical: 12,
    gap: 6,
  },
  passCandidateBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#DC2626',
  },
});
