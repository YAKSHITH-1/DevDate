import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';

// Pastel themes for CORE TOOLKIT skill chips strictly matching Screenshot 2
const TOOLKIT_THEMES = [
  { bg: '#EFF6FF', text: '#2563EB', border: '#DBEAFE' }, // Blue
  { bg: '#DCFCE7', text: '#15803D', border: '#BBF7D0' }, // Mint Green
  { bg: '#F3E8FF', text: '#7E22CE', border: '#E9D5FF' }, // Purple
  { bg: '#FEE2E2', text: '#B91C1C', border: '#FECACA' }, // Coral
];

// Pure React Native Location Pin Vector
function LocationPinIcon({ size = 12, color = '#3B82F6' }) {
  return (
    <View style={{ width: size, height: size * 1.2, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.8,
          height: size * 0.8,
          borderRadius: (size * 0.8) / 2,
          borderWidth: 1.5,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: size * 0.28,
            height: size * 0.28,
            borderRadius: (size * 0.28) / 2,
            backgroundColor: color,
          }}
        />
      </View>
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: size * 0.2,
          borderRightWidth: size * 0.2,
          borderTopWidth: size * 0.35,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: color,
          marginTop: -1,
        }}
      />
    </View>
  );
}

// Pure React Native Sparkle Icon
function SparkleIcon({ size = 14, color = '#7C3AED' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: size * 0.32,
          height: size,
          backgroundColor: color,
          borderRadius: size * 0.16,
          transform: [{ scaleX: 0.5 }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size * 0.32,
          backgroundColor: color,
          borderRadius: size * 0.16,
          transform: [{ scaleY: 0.5 }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.45,
          height: size * 0.45,
          backgroundColor: color,
          transform: [{ rotate: '45deg' }],
          borderRadius: 2,
        }}
      />
    </View>
  );
}

/**
 * DeveloperCard — Modern Warm Pastel Discovery Candidate Card
 * Conforms to DevDate - Discover (Screenshot 2 layout and styling reference).
 * Completely database-driven: uses each developer's actual fields from backend/AppContext.
 * Renders each candidate's actual avatar inside the circular golden frame.
 * ZERO Unicode emojis. ZERO hardcoded candidate names or mock profiles.
 */
function DeveloperCard({ developer, onPress }) {
  if (!developer) return null;

  const [imgError, setImgError] = useState(false);

  // Strip any legacy hardcoded background color from DiceBear avatars to keep transparent PNG
  const avatarSourceUri = React.useMemo(() => {
    if (!developer?.avatar) return null;
    if (typeof developer.avatar === 'string' && developer.avatar.includes('api.dicebear.com')) {
      try {
        const u = new URL(developer.avatar);
        u.searchParams.delete('backgroundColor');
        return u.toString();
      } catch (e) {
        return developer.avatar.replace(/([?&])backgroundColor=[^&]*(&|$)/, '$1').replace(/[?&]$/, '');
      }
    }
    return developer.avatar;
  }, [developer?.avatar]);

  // Reset image error state whenever candidate changes
  useEffect(() => {
    setImgError(false);
  }, [developer?.id, developer?.avatar]);

  const CardWrapper = typeof onPress === 'function' ? TouchableOpacity : View;
  const wrapperProps = typeof onPress === 'function'
    ? {
        activeOpacity: 0.94,
        onPress,
        accessibilityRole: 'button',
        accessibilityLabel: `View profile for ${developer.name || 'developer'}${developer.role ? `, ${developer.role}` : ''}`,
      }
    : {
        accessibilityRole: 'summary',
      };

  const nameDisplay = developer.age
    ? `${developer.name || 'Developer'}, ${developer.age}`
    : (developer.name || 'Developer');

  const bioDisplay = developer.bio || developer.introduction || '';
  const skillsList = Array.isArray(developer.skills) ? developer.skills : [];
  const interestsList = Array.isArray(developer.interests) ? developer.interests : [];

  return (
    <CardWrapper {...wrapperProps} style={styles.cardContainer}>
      {/* 1. TOP DECORATIVE PASTEL BANNER & DYNAMIC AVATAR */}
      <View style={styles.bannerContainer}>
        {/* Soft pastel decorative shapes strictly matching Screenshot 2 */}
        <View style={styles.mintCircle} />
        <View style={styles.yellowCircle} />
        <View style={styles.pinkWave} />
        <View style={styles.peachCircle} />
        <View style={styles.tealBottomCurve} />

        {/* Centered Circular Avatar Frame with Golden Ring */}
        <View style={styles.avatarOuterRing}>
          <View style={styles.avatarInnerFrame}>
            {!imgError && avatarSourceUri ? (
              <Image
                source={{ uri: avatarSourceUri }}
                style={styles.avatarImage}
                resizeMode="contain"
                onError={() => setImgError(true)}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarFallbackInitial}>
                  {(developer.name || 'D').charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>

          {/* Green Online Status Indicator Dot */}
          <View style={styles.onlineBadgeDot} />
        </View>

        {/* Metadata Badges Floating in Banner Area (Dynamic) */}
        {(developer.matchScore != null || Boolean(developer.location)) && (
          <View style={styles.bannerMetaRow}>
            {developer.matchScore != null && (
              <View style={styles.matchPill}>
                <View style={styles.matchRedDot} />
                <Text style={styles.matchPillText}>{developer.matchScore}% Match</Text>
              </View>
            )}

            {Boolean(developer.location) && (
              <View style={styles.remotePill}>
                <LocationPinIcon size={11} color="#3B82F6" />
                <Text style={styles.remotePillText}>{developer.location}</Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* 2. CARD BODY CONTENT (Database-Driven) */}
      <View style={styles.cardBody}>
        {/* Name Row + Verified Badge */}
        <View style={styles.nameRow}>
          <Text style={styles.nameText} numberOfLines={1}>
            {nameDisplay}
          </Text>

          {/* Verified Badge */}
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedGlyph}>✓</Text>
          </View>
        </View>

        {/* Developer Role (if provided) */}
        {Boolean(developer.role) && (
          <Text style={styles.roleText}>{developer.role}</Text>
        )}

        {/* Bio Description Paragraph (Actual candidate bio) */}
        {Boolean(bioDisplay) && (
          <Text style={styles.bioText}>
            {bioDisplay}
          </Text>
        )}

        {/* Core Toolkit Heading & Dynamic Skill Chips */}
        {skillsList.length > 0 && (
          <View style={styles.toolkitSection}>
            <Text style={styles.toolkitHeader}>CORE TOOLKIT</Text>
            <View style={styles.toolkitRow}>
              {skillsList.slice(0, 6).map((skill, idx) => {
                const skillName = typeof skill === 'string' ? skill : skill.name || skill.label || '';
                if (!skillName) return null;
                const theme = TOOLKIT_THEMES[idx % TOOLKIT_THEMES.length];
                return (
                  <View
                    key={`${skillName}-${idx}`}
                    style={[styles.skillChip, { backgroundColor: theme.bg, borderColor: theme.border }]}
                  >
                    <Text style={[styles.skillChipText, { color: theme.text }]}>
                      {skillName}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Shared Interest Highlight Card (Actual candidate interests / sticker) */}
        {interestsList.length > 0 ? (
          <View style={styles.sharedInterestCard}>
            <View style={styles.sparkleBadge}>
              <SparkleIcon size={14} color="#7C3AED" />
            </View>
            <Text style={styles.sharedInterestText}>
              Interested in{' '}
              <Text style={styles.interestHighlightText}>
                {typeof interestsList[0] === 'string'
                  ? interestsList[0]
                  : interestsList[0].name || interestsList[0].label}
              </Text>
              {interestsList.length > 1
                ? ` and ${interestsList.length - 1} other focus ${interestsList.length - 1 === 1 ? 'area' : 'areas'}.`
                : '.'}
            </Text>
          </View>
        ) : developer.sticker ? (
          <View style={styles.sharedInterestCard}>
            <View style={styles.sparkleBadge}>
              <SparkleIcon size={14} color="#7C3AED" />
            </View>
            <Text style={styles.sharedInterestText}>
              <Text style={styles.interestHighlightText}>{developer.sticker}</Text>
            </Text>
          </View>
        ) : null}
      </View>
    </CardWrapper>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 410,
    alignSelf: 'center',
    marginBottom: 16,
    ...Platform.select({
      web: {
        boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.07)',
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 4,
      },
    }),
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.04)',
  },

  // ─── TOP DECORATIVE BANNER ──────────────────────────────────
  bannerContainer: {
    width: '100%',
    height: 180,
    backgroundColor: '#EDFDF5',
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mintCircle: {
    position: 'absolute',
    top: 14,
    left: 20,
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#A7F3D0',
  },
  yellowCircle: {
    position: 'absolute',
    top: 4,
    right: -16,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#FDE68A',
  },
  pinkWave: {
    position: 'absolute',
    top: 40,
    left: -20,
    width: 90,
    height: 65,
    borderRadius: 32,
    backgroundColor: '#FCE7F3',
  },
  peachCircle: {
    position: 'absolute',
    bottom: 8,
    right: 28,
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#FED7AA',
  },
  tealBottomCurve: {
    position: 'absolute',
    bottom: -15,
    left: -20,
    right: -20,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#CCFBF1',
  },

  // ─── AVATAR FRAME ───────────────────────────────────────────
  avatarOuterRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 4,
    borderColor: '#F59E0B',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -16,
    position: 'relative',
    overflow: 'visible',
    ...Platform.select({
      web: {
        boxShadow: '0px 4px 14px rgba(245, 158, 11, 0.30)',
      },
      default: {
        shadowColor: '#F59E0B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.30,
        shadowRadius: 10,
        elevation: 5,
      },
    }),
  },
  avatarInnerFrame: {
    width: 88,
    height: 88,
    borderRadius: 44,
    overflow: 'hidden',
    backgroundColor: '#FFFDF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    transform: [{ scale: 1.15 }],
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: '#EBF5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackInitial: {
    fontSize: 34,
    fontWeight: '900',
    color: '#18181B',
  },
  onlineBadgeDot: {
    position: 'absolute',
    bottom: 3,
    right: 3,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: '#10B981',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },

  // ─── BANNER METADATA ROW ────────────────────────────────────
  bannerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
    zIndex: 10,
  },
  matchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.90)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
  },
  matchRedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
    marginRight: 6,
  },
  matchPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
    letterSpacing: 0.2,
  },
  remotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    gap: 4,
  },
  remotePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
    letterSpacing: 0.2,
  },

  // ─── CARD BODY ──────────────────────────────────────────────
  cardBody: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 22,
    backgroundColor: '#FFFFFF',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  nameText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.3,
  },
  verifiedBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  verifiedGlyph: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    marginTop: -1,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  bioText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#4B5563',
    fontWeight: '400',
    marginBottom: 16,
  },

  // ─── CORE TOOLKIT ───────────────────────────────────────────
  toolkitSection: {
    marginBottom: 14,
  },
  toolkitHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.8,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  toolkitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  skillChipText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // ─── SHARED INTEREST BOX ────────────────────────────────────
  sharedInterestCard: {
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#EDE9FE',
  },
  sparkleBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#DDD6FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sharedInterestText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#4B5563',
    flex: 1,
    fontWeight: '500',
  },
  interestHighlightText: {
    color: '#7C3AED',
    fontWeight: '700',
  },
});

export default React.memo(DeveloperCard);