import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  COLORS,
  BORDER_RADIUS,
  BRUTAL_SHADOWS,
  SPACING,
} from '../styles/theme';
import {
  ALL_SKILLS,
  PROJECT_CATEGORIES,
  PROJECT_DURATIONS,
  TEAM_ROLE_CARDS,
  PROJECT_INTERESTS,
  INTEREST_COLORS,
  PROJECT_ICONS,
  getSkillPresentation,
} from '../data/skillsDatabase';
import {
  DoodleStar,
  DoodleSparkle,
  DoodleCode,
  DoodleCheck,
  DoodleCross,
} from './DoodleElements';
import BrutalButton from './BrutalButton';
import BrutalInput from './BrutalInput';
import SkillTag from './SkillTag';
import { useApp } from '../context/AppContext';
import { resolveSkillToId } from '../utils/api';

const SKILL_THEMES = ['blue', 'green', 'yellow', 'coral', 'purple', 'orange'];

/**
 * CreateProjectForm — Three-Step High-Fidelity Neo-Brutalist Project Wizard
 * Conforms to:
 * - devd/assets/Redesigned-UI/Project/DevDate - Create Project (Step 1_ Basic Details)@2x.png
 * - devd/assets/Redesigned-UI/Project/DevDate - Create Project (Step 2_ Technology Skills)@2x.png
 * - devd/assets/Redesigned-UI/Project/DevDate - Create Project (Step 3_ Team Requirements)@2x.png
 * - devd/assets/Redesigned-UI/Project/DevDate - Edit Project@2x.png
 * ZERO Unicode emojis.
 */
export default function CreateProjectForm({
  visible,
  onClose,
  onSubmit,
  initialData = null,
  mode = 'create',
}) {
  const isEdit = mode === 'edit';

  // ─── STEP STATE ─────────────────────────────────────────────
  const [step, setStep] = useState(1);

  // ─── STEP 1: Basic Details ──────────────────────────────────
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState(initialData?.category || 'Web Development');
  const [duration, setDuration] = useState(initialData?.duration || '1-2 months');
  const [minDevs, setMinDevs] = useState(
    initialData?.teamSize?.min ?? initialData?.minMembers ?? 2
  );
  const [maxDevs, setMaxDevs] = useState(
    initialData?.teamSize?.max ?? initialData?.maxMembers ?? 5
  );
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showDurationPicker, setShowDurationPicker] = useState(false);

  // ─── STEP 2: Required Skills ────────────────────────────────
  const [selectedSkills, setSelectedSkills] = useState(
    initialData?.techStack || ['javascript', 'react', 'nodejs', 'mongodb']
  );
  const [skillSearch, setSkillSearch] = useState('');
  const [activeCategoryTab, setActiveCategoryTab] = useState('all');

  // ─── STEP 3: Team Requirements ──────────────────────────────
  const [selectedRoles, setSelectedRoles] = useState(
    initialData?.wantedRoles || ['FULL STACK', 'BACKEND DEV']
  );
  const [selectedInterests, setSelectedInterests] = useState(
    initialData?.interests || ['AI & Neural Nets', 'Web Platform', 'Developer Tools']
  );
  const [projectImage, setProjectImage] = useState(initialData?.image || '');
  const [projectIcon, setProjectIcon] = useState(initialData?.icon || '</>');
  const [showIconPicker, setShowIconPicker] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const { canonicalSkills = [] } = useApp ? useApp() : {};

  const handlePickProjectImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets[0]?.uri) {
        setProjectImage(result.assets[0].uri);
      }
    } catch (err) {
      console.warn('Project image pick error:', err);
    }
  };

  // ─── Reset / Sync on Open ───────────────────────────────────
  useEffect(() => {
    if (visible) {
      setStep(1);
      const resolveList = (list) => {
        if (!Array.isArray(list)) return [];
        return list
          .map((item) => {
            if (!item) return null;
            if (typeof item === 'string' && /^[0-9a-fA-F]{24}$/.test(item)) {
              return item;
            }
            if (typeof item === 'object') {
              const objId = (item._id || item.id || '').toString();
              if (objId && /^[0-9a-fA-F]{24}$/.test(objId)) {
                return objId;
              }
              if (item.name) {
                const id = resolveSkillToId(item.name, canonicalSkills);
                if (id) return id;
              }
            }
            const id = resolveSkillToId(item, canonicalSkills);
            return id || (typeof item === 'object' ? (item.id || item._id) : item);
          })
          .filter(Boolean);
      };

      if (initialData) {
        setTitle(initialData.title || '');
        setDescription(initialData.description || '');
        setCategory(initialData.category || 'Web Development');
        setDuration(initialData.duration || '1-2 months');
        setMinDevs(initialData.teamSize?.min ?? initialData.minMembers ?? 2);
        setMaxDevs(initialData.teamSize?.max ?? initialData.maxMembers ?? 5);
        const resolved = resolveList(initialData.requiredSkills || initialData.techStack || ['javascript', 'react']);
        setSelectedSkills([...new Set(resolved)]);
        setSelectedRoles(initialData.wantedRoles || initialData.requiredRoles || ['FULL STACK']);
        setSelectedInterests(initialData.interests || ['Web Platform']);
        setProjectIcon(initialData.icon || (initialData.image && !initialData.image.startsWith('http') ? initialData.image : '</>'));
        setProjectImage(initialData.image || '');
      } else {
        setTitle('');
        setDescription('');
        setCategory('Web Development');
        setDuration('1-2 months');
        setMinDevs(2);
        setMaxDevs(5);
        const resolved = resolveList(['javascript', 'react', 'nodejs', 'mongodb']);
        setSelectedSkills([...new Set(resolved)]);
        setSelectedRoles(['FULL STACK', 'BACKEND DEV']);
        setSelectedInterests(['AI & Neural Nets', 'Web Platform', 'Developer Tools']);
        setProjectIcon('</>');
        setProjectImage('');
      }
      setSkillSearch('');
      setActiveCategoryTab('all');
      setShowCategoryPicker(false);
      setShowDurationPicker(false);
      setShowIconPicker(false);
      setSubmitError(null);
    }
  }, [visible, initialData, canonicalSkills]);

  // Available skills resolution
  const allAvailableSkills = useMemo(() => {
    if (canonicalSkills && canonicalSkills.length > 0) {
      return canonicalSkills.map((cs) => {
        const pres = getSkillPresentation(cs.name);
        return {
          id: (cs.id || cs._id).toString(),
          label: cs.name,
          name: cs.name,
          categories: cs.categories || [],
          aliases: cs.aliases || [],
          badge: pres?.badge || { text: cs.name.slice(0, 2).toUpperCase(), bg: '#38BDF8', color: '#FFF' },
          subtitle: cs.categories?.[0]?.toUpperCase() || 'TECH',
        };
      });
    }
    return ALL_SKILLS;
  }, [canonicalSkills]);

  // Filtered skills
  const filteredSkills = useMemo(() => {
    if (skillSearch.trim()) {
      const q = skillSearch.trim().toLowerCase();
      return allAvailableSkills.filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          (Array.isArray(s.aliases) && s.aliases.some((a) => a.toLowerCase().includes(q))) ||
          (Array.isArray(s.categories) && s.categories.some((c) => c.toLowerCase().includes(q)))
      );
    }
    if (activeCategoryTab === 'all') {
      return allAvailableSkills.slice(0, 24);
    }
    return allAvailableSkills
      .filter((s) =>
        Array.isArray(s.categories)
          ? s.categories.some((c) => c.toLowerCase().includes(activeCategoryTab.toLowerCase()))
          : s.categoryId === activeCategoryTab
      )
      .slice(0, 24);
  }, [skillSearch, activeCategoryTab, allAvailableSkills]);

  const toggleSkill = (skillId) => {
    const targetId = String(skillId);
    setSelectedSkills((prev) =>
      prev.includes(targetId) ? prev.filter((s) => s !== targetId) : [...new Set([...prev, targetId])]
    );
  };

  const toggleRole = (roleTitle) => {
    setSelectedRoles((prev) =>
      prev.includes(roleTitle) ? prev.filter((r) => r !== roleTitle) : [...prev, roleTitle]
    );
  };

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  // Navigation guards
  const canGoNext = () => {
    if (step === 1) return title.trim().length > 0;
    if (step === 2) return selectedSkills.length > 0;
    return true;
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onClose();
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const formData = {
      title: title.trim(),
      description: description.trim() || 'Exciting collaborative project built with passion.',
      category: category || 'Web Development',
      duration: duration || '1-2 months',
      maxMembers: maxDevs,
      minMembers: minDevs,
      teamSize: {
        min: minDevs,
        max: maxDevs,
      },
      techStack: selectedSkills,
      requiredSkills: selectedSkills,
      wantedRoles: selectedRoles.length > 0 ? selectedRoles : ['FULL STACK'],
      requiredRoles: selectedRoles.length > 0 ? selectedRoles : ['FULL STACK'],
      interests: selectedInterests,
      icon: projectIcon,
      image: projectImage.trim() || null,
    };

    try {
      const result = await onSubmit(formData);
      if (result && result.success === false) {
        setSubmitError(result.error || (isEdit ? 'Failed to update project' : 'Failed to create project'));
        setIsSubmitting(false);
        return;
      }
      setIsSubmitting(false);
      onClose();
    } catch (err) {
      setSubmitError(err.message || (isEdit ? 'Failed to update project' : 'Failed to create project'));
      setIsSubmitting(false);
    }
  };

  const categoryTabOptions = [
    { id: 'all', label: 'All Tech' },
    { id: 'fullstack', label: 'Full Stack' },
    { id: 'frontend', label: 'Frontend' },
    { id: 'backend', label: 'Backend' },
    { id: 'mobile', label: 'Mobile' },
    { id: 'ai_ml', label: 'AI / ML' },
    { id: 'database', label: 'Database' },
    { id: 'devops', label: 'DevOps' },
    { id: 'languages', label: 'Languages' },
    { id: 'blockchain', label: 'Web3' },
    { id: 'design', label: 'UI / UX' },
  ];

  // ─── TOP WIZARD HEADER ──────────────────────────────────────
  const renderTopHeader = () => {
    let stepTitle = isEdit ? 'EDIT PROJECT SCOPE' : 'PROJECT SCOPE';
    if (step === 2) stepTitle = isEdit ? 'EDIT TECH STACK' : 'STACK & ARCHITECTURE';
    if (step === 3) stepTitle = isEdit ? 'EDIT TEAM' : 'CO-FOUNDER MATCHING';

    return (
      <View style={styles.topHeader}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleBack}
          style={[styles.headerBackBtn, BRUTAL_SHADOWS.xs]}
          accessibilityLabel="Back"
        >
          <Text style={styles.headerBackArrow}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <View style={styles.headerSubtitleRow}>
            <Text style={styles.headerSubtitleDevDate}>DEVDATE WIZARD</Text>
            <Text style={styles.headerSubtitleSlash}> // </Text>
            <Text style={styles.headerSubtitleDrafting}>{isEdit ? 'EDITING' : 'DRAFTING'}</Text>
          </View>
          <Text style={styles.headerMainTitle} numberOfLines={1}>
            STEP {step}: {stepTitle}
          </Text>
        </View>

        <View style={[styles.headerModeBadge, BRUTAL_SHADOWS.xs]}>
          <Text style={styles.headerModeBadgeText}>{isEdit ? 'EDIT' : 'NEW'}</Text>
        </View>
      </View>
    );
  };

  // ─── STEP PROGRESS TRACKER ──────────────────────────────────
  const renderStepTracker = () => (
    <View style={styles.trackerContainer}>
      {/* STEP 1 */}
      <View style={styles.trackerNode}>
        <View
          style={[
            styles.trackerCircle,
            step === 1 && styles.trackerCircleActive,
            step > 1 && styles.trackerCircleDone,
          ]}
        >
          {step > 1 ? (
            <DoodleCheck size={14} color={COLORS.ink} />
          ) : (
            <Text style={[styles.trackerCircleText, step === 1 && styles.trackerCircleTextActive]}>1</Text>
          )}
        </View>
        <Text style={[styles.trackerLabel, step === 1 && styles.trackerLabelActive]}>
          1. SCOPE
        </Text>
      </View>

      {/* CONNECTOR 1-2 */}
      <View style={[styles.trackerLine, step >= 2 && styles.trackerLineDone]} />

      {/* STEP 2 */}
      <View style={styles.trackerNode}>
        <View
          style={[
            styles.trackerCircle,
            step === 2 && styles.trackerCircleActive,
            step > 2 && styles.trackerCircleDone,
          ]}
        >
          {step > 2 ? (
            <DoodleCheck size={14} color={COLORS.ink} />
          ) : (
            <Text style={[styles.trackerCircleText, step === 2 && styles.trackerCircleTextActive]}>2</Text>
          )}
        </View>
        <Text style={[styles.trackerLabel, step === 2 && styles.trackerLabelActive]}>
          2. STACK
        </Text>
      </View>

      {/* CONNECTOR 2-3 */}
      <View style={[styles.trackerLine, step === 3 && styles.trackerLineDone]} />

      {/* STEP 3 */}
      <View style={styles.trackerNode}>
        <View
          style={[
            styles.trackerCircle,
            step === 3 && styles.trackerCircleActive,
          ]}
        >
          <Text style={[styles.trackerCircleText, step === 3 && styles.trackerCircleTextActive]}>
            3
          </Text>
        </View>
        <Text style={[styles.trackerLabel, step === 3 && styles.trackerLabelActive]}>
          3. TEAM
        </Text>
      </View>
    </View>
  );

  // ─── STEP 1: PROJECT SCOPE ──────────────────────────────────
  const renderStep1 = () => (
    <View style={styles.stepBody}>
      {/* Scope Header Card */}
      <View style={[styles.stepIntroCard, BRUTAL_SHADOWS.card]}>
        <View style={styles.stepIntroRow}>
          <DoodleCode symbol="</>" bgColor={COLORS.btnYellow} color={COLORS.ink} style={styles.stepIntroBadge} />
          <View style={{ flex: 1 }}>
            <Text style={styles.stepIntroTitle}>
              {isEdit ? 'EDIT PROJECT SCOPE' : 'DEFINE YOUR PROJECT'}
            </Text>
            <Text style={styles.stepIntroSubtitle}>
              Tell developers what you're building and set team expectations.
            </Text>
          </View>
        </View>
      </View>

      {/* Field 1: Project Name */}
      <BrutalInput
        label="PROJECT NAME *"
        placeholder="e.g. StudySync, DevDate, CodeCollab"
        value={title}
        onChangeText={setTitle}
        containerStyle={{ marginBottom: SPACING.md }}
      />

      {/* Field 2: Project Description */}
      <BrutalInput
        label="PROJECT PITCH / DESCRIPTION *"
        placeholder="Describe what you're building, target audience, and architecture..."
        value={description}
        onChangeText={(text) => {
          if (text.length <= 500) setDescription(text);
        }}
        multiline
        numberOfLines={4}
        helperText={`${description.length} / 500 characters`}
        containerStyle={{ marginBottom: SPACING.md }}
      />

      {/* Field 3: Category */}
      <View style={[styles.fieldCard, BRUTAL_SHADOWS.card]}>
        <Text style={styles.fieldLabel}>PROJECT CATEGORY</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowCategoryPicker(!showCategoryPicker)}
          style={styles.dropdownTrigger}
        >
          <Text style={styles.dropdownValueText}>{category}</Text>
          <Text style={styles.dropdownChevron}>▾</Text>
        </TouchableOpacity>

        {showCategoryPicker && (
          <View style={styles.dropdownMenu}>
            {PROJECT_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.8}
                onPress={() => {
                  setCategory(cat);
                  setShowCategoryPicker(false);
                }}
                style={[
                  styles.dropdownItem,
                  category === cat && styles.dropdownItemActive,
                ]}
              >
                <Text
                  style={[
                    styles.dropdownItemText,
                    category === cat && styles.dropdownItemTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Field 4: Estimated Duration */}
      <View style={[styles.fieldCard, BRUTAL_SHADOWS.card]}>
        <Text style={styles.fieldLabel}>ESTIMATED DURATION</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setShowDurationPicker(!showDurationPicker)}
          style={styles.dropdownTrigger}
        >
          <Text style={styles.dropdownValueText}>{duration}</Text>
          <Text style={styles.dropdownChevron}>▾</Text>
        </TouchableOpacity>

        {showDurationPicker && (
          <View style={styles.dropdownMenu}>
            {PROJECT_DURATIONS.map((dur) => (
              <TouchableOpacity
                key={dur}
                activeOpacity={0.8}
                onPress={() => {
                  setDuration(dur);
                  setShowDurationPicker(false);
                }}
                style={[
                  styles.dropdownItem,
                  duration === dur && styles.dropdownItemActive,
                ]}
              >
                <Text
                  style={[
                    styles.dropdownItemText,
                    duration === dur && styles.dropdownItemTextActive,
                  ]}
                >
                  {dur}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Field 5: Team Size Steppers */}
      <View style={[styles.fieldCard, BRUTAL_SHADOWS.card]}>
        <View style={styles.fieldHeaderRow}>
          <Text style={styles.fieldLabel}>TEAM CAPACITY RANGE</Text>
          <Text style={styles.fieldHint}>2-10 developers</Text>
        </View>

        <View style={styles.steppersContainer}>
          <View style={styles.stepperCol}>
            <Text style={styles.stepperLabel}>MIN DEV</Text>
            <View style={styles.stepperBox}>
              <Text style={styles.stepperValue}>{minDevs}</Text>
              <View style={styles.stepperButtons}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    if (minDevs < maxDevs) setMinDevs(minDevs + 1);
                  }}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperArrow}>▲</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    if (minDevs > 1) setMinDevs(minDevs - 1);
                  }}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperArrow}>▼</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.stepperCol}>
            <Text style={styles.stepperLabel}>MAX DEV</Text>
            <View style={styles.stepperBox}>
              <Text style={styles.stepperValue}>{maxDevs}</Text>
              <View style={styles.stepperButtons}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    if (maxDevs < 10) setMaxDevs(maxDevs + 1);
                  }}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperArrow}>▲</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    if (maxDevs > minDevs) setMaxDevs(maxDevs - 1);
                  }}
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperArrow}>▼</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Step 1 CTA */}
      <BrutalButton
        title="NEXT: TECH STACK →"
        size="lg"
        variant="primary"
        fullWidth
        disabled={!canGoNext()}
        onPress={handleNext}
        style={{ marginTop: SPACING.md }}
      />
    </View>
  );

  // ─── STEP 2: STACK & ARCHITECTURE ───────────────────────────
  const renderStep2 = () => (
    <View style={styles.stepBody}>
      {/* Intro Card */}
      <View style={[styles.stepIntroCard, BRUTAL_SHADOWS.card]}>
        <View style={styles.stepIntroRow}>
          <DoodleStar size={20} color={COLORS.yellow} style={styles.stepIntroBadge} />
          <View style={{ flex: 1 }}>
            <Text style={styles.stepIntroTitle}>REQUIRED TECH STACK</Text>
            <Text style={styles.stepIntroSubtitle}>
              Select the skills needed. Candidates are recommended based on stack compatibility.
            </Text>
          </View>
        </View>
        <View style={[styles.selectedCountBadge, BRUTAL_SHADOWS.xs]}>
          <Text style={styles.selectedCountText}>{selectedSkills.length} SKILLS SELECTED</Text>
        </View>
      </View>

      {/* Search Input */}
      <BrutalInput
        placeholder="Search technologies, frameworks, tools..."
        value={skillSearch}
        onChangeText={setSkillSearch}
        containerStyle={{ marginBottom: SPACING.sm }}
        rightActionNode={
          skillSearch.length > 0 ? (
            <TouchableOpacity onPress={() => setSkillSearch('')} style={styles.clearSearchBtn}>
              <Text style={styles.clearSearchText}>CLEAR</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      {/* Category Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryTabsScroll}
        contentContainerStyle={styles.categoryTabsContent}
      >
        {categoryTabOptions.map((tab) => {
          const isActive = activeCategoryTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.8}
              onPress={() => setActiveCategoryTab(tab.id)}
              style={[
                styles.categoryTabPill,
                isActive && styles.categoryTabPillActive,
                BRUTAL_SHADOWS.xs,
              ]}
            >
              <Text
                style={[
                  styles.categoryTabPillText,
                  isActive && styles.categoryTabPillTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 2-Column Skills Selection Grid */}
      <View style={styles.skillsGrid}>
        {filteredSkills.map((skill, index) => {
          const isSelected = selectedSkills.includes(String(skill.id));
          const theme = SKILL_THEMES[index % SKILL_THEMES.length];
          const badgeBg = skill.badge?.bg || COLORS.pillBlue;
          const badgeTextColor = skill.badge?.color || COLORS.ink;
          const badgeGlyph = skill.badge?.text || skill.label.slice(0, 2).toUpperCase();

          return (
            <TouchableOpacity
              key={skill.id}
              activeOpacity={0.8}
              onPress={() => toggleSkill(skill.id)}
              style={[
                styles.skillSelectCard,
                isSelected && styles.skillSelectCardActive,
                BRUTAL_SHADOWS.xs,
              ]}
            >
              <View style={styles.skillSelectTop}>
                <View style={[styles.techGlyphBadge, { backgroundColor: badgeBg }]}>
                  <Text style={[styles.techGlyphText, { color: badgeTextColor }]}>
                    {badgeGlyph}
                  </Text>
                </View>
                <View
                  style={[
                    styles.checkCircle,
                    isSelected && styles.checkCircleActive,
                  ]}
                >
                  {isSelected ? (
                    <DoodleCheck size={12} color={COLORS.ink} />
                  ) : (
                    <Text style={styles.checkCircleText}>+</Text>
                  )}
                </View>
              </View>

              <Text style={styles.skillSelectName} numberOfLines={1}>
                {skill.label}
              </Text>
              <Text style={styles.skillSelectSubtitle} numberOfLines={1}>
                {skill.subtitle || 'TECH'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Selected Skills Chips Bar */}
      {selectedSkills.length > 0 && (
        <View style={[styles.selectedDrawer, BRUTAL_SHADOWS.card]}>
          <View style={styles.drawerHeader}>
            <Text style={styles.drawerHeaderTitle}>ACTIVE SELECTION</Text>
            <Text style={styles.drawerHeaderCount}>{selectedSkills.length} selected</Text>
          </View>
          <View style={styles.drawerChipsRow}>
            {selectedSkills.map((sId) => {
              const sk =
                allAvailableSkills.find((s) => s.id === sId) ||
                ALL_SKILLS.find((s) => s.id === sId);
              const label = sk ? (sk.label || sk.name) : sId;
              return (
                <TouchableOpacity
                  key={sId}
                  activeOpacity={0.8}
                  onPress={() => toggleSkill(sId)}
                  style={styles.selectedDrawerChip}
                >
                  <Text style={styles.selectedDrawerChipText}>{label}</Text>
                  <Text style={styles.selectedDrawerChipRemove}>X</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Step 2 Bottom Navigation */}
      <View style={styles.stepNavRow}>
        <BrutalButton
          title="← BACK"
          size="lg"
          variant="secondary"
          onPress={handleBack}
          style={{ flex: 1 }}
        />
        <BrutalButton
          title="NEXT: TEAM →"
          size="lg"
          variant="primary"
          disabled={!canGoNext()}
          onPress={handleNext}
          style={{ flex: 1.4 }}
        />
      </View>
    </View>
  );

  // ─── STEP 3: CO-FOUNDER MATCHING ────────────────────────────
  const renderStep3 = () => (
    <View style={styles.stepBody}>
      {/* Intro Card */}
      <View style={[styles.stepIntroCard, BRUTAL_SHADOWS.card]}>
        <View style={styles.stepIntroRow}>
          <DoodleSparkle size={22} color={COLORS.yellow} style={styles.stepIntroBadge} />
          <View style={{ flex: 1 }}>
            <Text style={styles.stepIntroTitle}>TEAM & CO-FOUNDERS</Text>
            <Text style={styles.stepIntroSubtitle}>
              Specify wanted roles and technical interests for candidate matching.
            </Text>
          </View>
        </View>
      </View>

      {/* Section: Required Roles */}
      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionHeaderTitle}>REQUIRED ROLES</Text>
        <Text style={styles.sectionSubCount}>{selectedRoles.length} selected</Text>
      </View>

      <View style={styles.rolesGrid}>
        {TEAM_ROLE_CARDS.map((rc) => {
          const isSelected = selectedRoles.includes(rc.title);

          return (
            <TouchableOpacity
              key={rc.id}
              activeOpacity={0.8}
              onPress={() => toggleRole(rc.title)}
              style={[
                styles.roleSelectCard,
                isSelected && styles.roleSelectCardActive,
                BRUTAL_SHADOWS.xs,
              ]}
            >
              <Text
                style={[
                  styles.roleSelectTitle,
                  isSelected && styles.roleSelectTitleActive,
                ]}
                numberOfLines={1}
              >
                {rc.title}
              </Text>
              <Text
                style={[
                  styles.roleSelectSubtitle,
                  isSelected && styles.roleSelectSubtitleActive,
                ]}
                numberOfLines={1}
              >
                {rc.subtitle}
              </Text>

              <View
                style={[
                  styles.roleCheckIndicator,
                  isSelected && styles.roleCheckIndicatorActive,
                ]}
              >
                {isSelected ? (
                  <DoodleCheck size={12} color={COLORS.ink} />
                ) : (
                  <Text style={styles.roleCheckIndicatorText}>+</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Section: Themes & Domains */}
      <View style={[styles.fieldCard, BRUTAL_SHADOWS.card]}>
        <Text style={styles.fieldLabel}>PROJECT THEMES & DOMAINS</Text>
        <Text style={styles.fieldHint}>Select topics of interest:</Text>

        <View style={styles.interestsWrap}>
          {PROJECT_INTERESTS.map((interest) => {
            const isSelected = selectedInterests.includes(interest);
            const activeColor = INTEREST_COLORS[interest] || COLORS.btnYellow;

            return (
              <TouchableOpacity
                key={interest}
                activeOpacity={0.8}
                onPress={() => toggleInterest(interest)}
                style={[
                  styles.interestChip,
                  isSelected && { backgroundColor: activeColor },
                  BRUTAL_SHADOWS.xs,
                ]}
              >
                {isSelected && <Text style={styles.interestCheckBullet}>● </Text>}
                <Text
                  style={[
                    styles.interestChipText,
                    isSelected && styles.interestChipTextActive,
                  ]}
                >
                  {interest}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Section: Cover Image & Icon */}
      <View style={[styles.fieldCard, BRUTAL_SHADOWS.card]}>
        <Text style={styles.fieldLabel}>PROJECT BANNER & ICON (OPTIONAL)</Text>

        <View style={styles.coverRow}>
          {projectImage.trim() ? (
            <View style={[styles.coverPreviewFrame, BRUTAL_SHADOWS.xs]}>
              <Image
                source={{ uri: projectImage.trim() }}
                style={styles.coverImagePreview}
                onError={() => {}}
              />
            </View>
          ) : (
            <View style={[styles.coverFallbackFrame, BRUTAL_SHADOWS.xs]}>
              <Text style={styles.coverFallbackIcon}>{projectIcon}</Text>
              <Text style={styles.coverFallbackCaption}>ICON</Text>
            </View>
          )}

          <View style={styles.coverInputsCol}>
            <BrutalButton
              title={projectImage.trim() ? 'CHANGE IMAGE' : 'PICK FROM GALLERY'}
              size="sm"
              variant="secondary"
              onPress={handlePickProjectImage}
              style={{ marginBottom: 6 }}
            />

            <View style={styles.coverActionsRow}>
              <BrutalButton
                title={showIconPicker ? 'HIDE ICONS' : 'SELECT ICON'}
                size="sm"
                variant="outline"
                onPress={() => setShowIconPicker(!showIconPicker)}
                style={{ flex: 1 }}
              />

              {projectImage.trim() ? (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setProjectImage('')}
                  style={styles.clearImageBtn}
                >
                  <Text style={styles.clearImageBtnText}>REMOVE</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>

        {showIconPicker && (
          <View style={styles.iconPickerRow}>
            {PROJECT_ICONS.map((icon) => (
              <TouchableOpacity
                key={icon}
                activeOpacity={0.8}
                onPress={() => {
                  setProjectIcon(icon);
                  setShowIconPicker(false);
                }}
                style={[
                  styles.iconPickerChip,
                  projectIcon === icon && styles.iconPickerChipActive,
                ]}
              >
                <Text style={styles.iconPickerChipText}>{icon}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Verification Summary Banner */}
      <View style={[styles.verificationBanner, BRUTAL_SHADOWS.card]}>
        <View style={styles.verificationTop}>
          <DoodleCheck size={14} color={COLORS.ink} style={{ marginRight: 6 }} />
          <Text style={styles.verificationTitle}>PROJECT SPEC READY</Text>
        </View>
        <Text style={styles.verificationSubtitle}>
          {title || 'Untitled'} • {selectedSkills.length} skills • {selectedRoles.length} open roles
        </Text>
      </View>

      {/* Error Message if Creation Failed */}
      {submitError && (
        <View style={[styles.errorBanner, BRUTAL_SHADOWS.xs]}>
          <DoodleCross size={14} color={COLORS.coral} style={{ marginRight: 6 }} />
          <Text style={styles.errorBannerText}>{submitError}</Text>
        </View>
      )}

      {/* Step 3 Bottom Navigation */}
      <View style={styles.stepNavRow}>
        <BrutalButton
          title="← BACK"
          size="lg"
          variant="secondary"
          onPress={handleBack}
          style={{ flex: 1 }}
        />
        <BrutalButton
          title={isSubmitting ? (isEdit ? 'SAVING...' : 'CREATING...') : isEdit ? 'SAVE CHANGES' : 'CREATE PROJECT'}
          size="lg"
          variant="primary"
          loading={isSubmitting}
          onPress={handleSubmit}
          style={{ flex: 1.4 }}
        />
      </View>
    </View>
  );

  // ─── MAIN MODAL RENDER ──────────────────────────────────────
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.screenContainer} edges={['top', 'bottom', 'left', 'right']}>
        {renderTopHeader()}
        {renderStepTracker()}

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    borderLeftWidth: Platform.OS === 'web' ? 2 : 0,
    borderRightWidth: Platform.OS === 'web' ? 2 : 0,
    borderColor: COLORS.ink,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 40,
  },
  stepBody: {
    width: '100%',
  },

  // ─── TOP HEADER ─────────────────────────────────────────────
  topHeader: {
    backgroundColor: COLORS.canvas,
    borderBottomWidth: 2,
    borderColor: COLORS.ink,
    paddingHorizontal: SPACING.md,
    paddingTop: Platform.OS === 'ios' ? 14 : 10,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBackArrow: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.ink,
  },
  headerCenter: {
    flex: 1,
    paddingHorizontal: 10,
  },
  headerSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerSubtitleDevDate: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  headerSubtitleSlash: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.inkMuted,
  },
  headerSubtitleDrafting: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  headerMainTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.3,
  },
  headerModeBadge: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  headerModeBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.ink,
  },

  // ─── STEP PROGRESS TRACKER ──────────────────────────────────
  trackerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderBottomWidth: 2,
    borderColor: COLORS.ink,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  trackerNode: {
    alignItems: 'center',
  },
  trackerCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.creamDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  trackerCircleActive: {
    backgroundColor: COLORS.btnYellow,
    ...BRUTAL_SHADOWS.xs,
  },
  trackerCircleDone: {
    backgroundColor: COLORS.greenSuccess,
  },
  trackerCircleText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.inkMuted,
  },
  trackerCircleTextActive: {
    color: COLORS.ink,
  },
  trackerLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
  },
  trackerLabelActive: {
    color: COLORS.ink,
    fontWeight: '900',
  },
  trackerLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.borderMuted,
    marginHorizontal: 8,
    marginBottom: 14,
  },
  trackerLineDone: {
    backgroundColor: COLORS.ink,
  },

  // ─── STEP INTRO CARD ────────────────────────────────────────
  stepIntroCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  stepIntroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepIntroBadge: {
    marginRight: 4,
  },
  stepIntroTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  stepIntroSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
    lineHeight: 16,
  },

  // ─── FORM FIELDS ────────────────────────────────────────────
  fieldCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  fieldHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  fieldHint: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },

  // Dropdowns
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.cardCream,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownValueText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.ink,
  },
  dropdownChevron: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.ink,
  },
  dropdownMenu: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: 6,
    maxHeight: 180,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardCream,
  },
  dropdownItemActive: {
    backgroundColor: COLORS.btnYellow,
  },
  dropdownItemText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
  },
  dropdownItemTextActive: {
    fontWeight: '900',
  },

  // Steppers
  steppersContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  stepperCol: {
    flex: 1,
  },
  stepperLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  stepperBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.cardCream,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: 12,
    height: 44,
  },
  stepperValue: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.ink,
  },
  stepperButtons: {
    flexDirection: 'column',
    gap: 2,
  },
  stepperBtn: {
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  stepperArrow: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.ink,
  },

  // ─── STEP 2 STYLES ──────────────────────────────────────────
  selectedCountBadge: {
    backgroundColor: COLORS.btnYellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  selectedCountText: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.ink,
  },
  clearSearchBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearSearchText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.inkMuted,
  },
  categoryTabsScroll: {
    marginBottom: SPACING.md,
  },
  categoryTabsContent: {
    gap: 8,
  },
  categoryTabPill: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryTabPillActive: {
    backgroundColor: COLORS.btnYellow,
  },
  categoryTabPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.ink,
  },
  categoryTabPillTextActive: {
    fontWeight: '900',
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: SPACING.md,
  },
  skillSelectCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: 10,
  },
  skillSelectCardActive: {
    backgroundColor: '#FEF9C3',
    borderColor: COLORS.ink,
  },
  skillSelectTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  techGlyphBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  techGlyphText: {
    fontSize: 9,
    fontWeight: '900',
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.cardCream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleActive: {
    backgroundColor: COLORS.btnYellow,
  },
  checkCircleText: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.ink,
  },
  skillSelectName: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.ink,
  },
  skillSelectSubtitle: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // Selected Drawer
  selectedDrawer: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  drawerHeaderTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  drawerHeaderCount: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  drawerChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  selectedDrawerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.btnYellow,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 5,
  },
  selectedDrawerChipText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
  },
  selectedDrawerChipRemove: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.ink,
  },

  // ─── STEP 3 STYLES ──────────────────────────────────────────
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionHeaderTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  sectionSubCount: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  rolesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: SPACING.md,
  },
  roleSelectCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: 10,
    position: 'relative',
  },
  roleSelectCardActive: {
    backgroundColor: '#FEF9C3',
    borderColor: COLORS.ink,
  },
  roleSelectTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
  },
  roleSelectTitleActive: {
    color: COLORS.ink,
  },
  roleSelectSubtitle: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 8,
  },
  roleSelectSubtitleActive: {
    color: COLORS.textSecondary,
  },
  roleCheckIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.cardCream,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  roleCheckIndicatorActive: {
    backgroundColor: COLORS.btnYellow,
  },
  roleCheckIndicatorText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.ink,
  },

  interestsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  interestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardCream,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  interestCheckBullet: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.ink,
  },
  interestChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.ink,
  },
  interestChipTextActive: {
    fontWeight: '900',
  },

  // Cover & Icon Row
  coverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
  },
  coverPreviewFrame: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 2,
    borderColor: COLORS.ink,
    overflow: 'hidden',
  },
  coverImagePreview: {
    width: '100%',
    height: '100%',
  },
  coverFallbackFrame: {
    width: 64,
    height: 64,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.btnYellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverFallbackIcon: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.ink,
  },
  coverFallbackCaption: {
    fontSize: 8,
    fontWeight: '900',
    color: COLORS.ink,
  },
  coverInputsCol: {
    flex: 1,
  },
  coverActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clearImageBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  clearImageBtnText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.coral,
  },
  iconPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardCream,
  },
  iconPickerChip: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.cardCream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPickerChipActive: {
    backgroundColor: COLORS.btnYellow,
  },
  iconPickerChipText: {
    fontSize: 12,
    fontWeight: '900',
  },

  // Verification & Error Banners
  verificationBanner: {
    backgroundColor: '#DCFCE7',
    borderWidth: 2,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: 12,
    marginBottom: SPACING.md,
  },
  verificationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  verificationTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#166534',
    letterSpacing: 0.5,
  },
  verificationSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#166534',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    borderRadius: BORDER_RADIUS.card,
    padding: 10,
    marginBottom: SPACING.md,
  },
  errorBannerText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DC2626',
    flex: 1,
  },

  // Navigation rows
  stepNavRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: SPACING.sm,
  },
});
