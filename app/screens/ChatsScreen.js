import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  COLORS,
  BRUTAL_SHADOWS,
} from '../styles/theme';
import EmptyStateCard from '../components/EmptyStateCard';
import {
  DoodleStar,
  DoodleCode,
  DoodleArrow,
  DoodleSparkle,
  DoodleCheck,
  DoodleCross,
} from '../components/DoodleElements';
import { useApp } from '../context/AppContext';
import { resolveProfileAvatar } from '../utils/avatar';

// ─── Pure Vector Graphic Icons (Zero Unicode Emojis) ─────────────────

function VectorSearchIcon({ size = 16, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size * 0.72,
          height: size * 0.72,
          borderRadius: (size * 0.72) / 2,
          borderWidth: 2,
          borderColor: color,
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 1,
          right: 1,
          width: size * 0.35,
          height: 2,
          backgroundColor: color,
          borderRadius: 1,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
}

function VectorSendIcon({ size = 16, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: size * 0.75,
          borderTopWidth: size * 0.42,
          borderBottomWidth: size * 0.42,
          borderLeftColor: color,
          borderTopColor: 'transparent',
          borderBottomColor: 'transparent',
          transform: [{ rotate: '-15deg' }, { translateX: -1 }],
        }}
      />
    </View>
  );
}

function VectorCompassIcon({ size = 20, color = '#D97706' }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: size * 0.2,
            borderRightWidth: size * 0.2,
            borderBottomWidth: size * 0.45,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    </View>
  );
}

function VectorVerifiedBadge({ size = 15 }) {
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

function VectorBackIcon({ size = 18, color = '#18181B' }) {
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

function VectorSlidersIcon({ size = 16, color = '#18181B' }) {
  return (
    <View style={{ width: size, height: size, justifyContent: 'space-around', paddingVertical: 2 }}>
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1, position: 'relative' }}>
        <View style={{ position: 'absolute', left: 2, top: -2.5, width: 7, height: 7, borderRadius: 3.5, backgroundColor: color }} />
      </View>
      <View style={{ height: 2, backgroundColor: color, borderRadius: 1, position: 'relative' }}>
        <View style={{ position: 'absolute', right: 2, top: -2.5, width: 7, height: 7, borderRadius: 3.5, backgroundColor: color }} />
      </View>
    </View>
  );
}

// ─── Main ChatsScreen Component (100% Dynamic Database-Driven) ───────

export default function ChatsScreen({
  initialChatDeveloperName,
  onBackToMatches,
  onNavigateToDiscover,
}) {
  const {
    chats = [],
    activeChatId,
    setActiveChatId,
    sendMessage,
    loadConversationMessages,
    messagesLoading = false,
    matchesLoading = false,
    refreshMatchesAndInvitations,
    markChatAsRead,
    activeProject,
    socketConnected = false,
    joinMatchRoom,
    leaveMatchRoom,
    sendTyping,
    sendStopTyping,
    typingStatusByMatch = {},
    currentUser,
    showToast,
  } = useApp();

  const insets = useSafeAreaInsets();

  // Screen State
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'unread' | 'projects'
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);

  const messageScrollRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Clear typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    };
  }, []);

  // Handle initial developer chat navigation
  useEffect(() => {
    if (initialChatDeveloperName && chats.length > 0) {
      const target = chats.find(
        (c) =>
          c.developerName &&
          c.developerName.toLowerCase() === initialChatDeveloperName.toLowerCase()
      );
      if (target) {
        setActiveChatId(target.id || target.matchId);
      }
    }
  }, [initialChatDeveloperName, chats]);

  // When active chat changes, load message history from backend and join Socket.IO room
  useEffect(() => {
    if (activeChatId) {
      if (loadConversationMessages) {
        loadConversationMessages(activeChatId);
      }
      if (joinMatchRoom) {
        joinMatchRoom(activeChatId);
      }
      if (markChatAsRead) {
        markChatAsRead(activeChatId);
      }
    }

    return () => {
      if (activeChatId) {
        if (sendStopTyping) {
          sendStopTyping(activeChatId);
        }
        if (leaveMatchRoom) {
          leaveMatchRoom(activeChatId);
        }
      }
    };
  }, [activeChatId]);

  // Derived active chat from AppContext keyed by Match._id
  const activeChat = useMemo(() => {
    if (!activeChatId) return null;
    return chats.find((c) => c.id === activeChatId || c.matchId === activeChatId) || null;
  }, [chats, activeChatId]);

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    if (activeChat?.messages?.length) {
      setTimeout(() => {
        messageScrollRef.current?.scrollToEnd({ animated: true });
      }, 120);
    }
  }, [activeChat?.messages?.length]);

  // Client-side search and segmented filter over real chats
  const filteredChats = useMemo(() => {
    let result = [...chats];

    // 1. Filter by segment
    if (activeFilter === 'unread') {
      result = result.filter((c) => Number(c.unreadCount) > 0);
    } else if (activeFilter === 'projects') {
      result = result.filter((c) => Boolean(c.projectName && c.projectName.trim()));
    }

    // 2. Search query filter
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      result = result.filter((c) => {
        const nameMatch = c.developerName?.toLowerCase().includes(query);
        const projMatch = c.projectName?.toLowerCase().includes(query);
        const msgMatch = c.lastMessage?.toLowerCase().includes(query);
        return nameMatch || projMatch || msgMatch;
      });
    }

    return result;
  }, [chats, activeFilter, searchQuery]);

  const totalUnreadCount = useMemo(() => {
    return chats.reduce((acc, c) => acc + (Number(c.unreadCount) || 0), 0);
  }, [chats]);

  // Typing debouncer
  const handleInputChange = (text) => {
    setInputText(text);

    if (activeChat) {
      const chatId = activeChat.id || activeChat.matchId;
      if (sendTyping) {
        sendTyping(chatId);
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        if (sendStopTyping) {
          sendStopTyping(chatId);
        }
        typingTimeoutRef.current = null;
      }, 2500);
    }
  };

  // Message dispatcher
  const handleSendMessage = async () => {
    if (!inputText.trim() || !activeChat || isSending) return;

    const textToSend = inputText.trim();
    const chatId = activeChat.id || activeChat.matchId;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    if (sendStopTyping) {
      sendStopTyping(chatId);
    }

    setIsSending(true);

    const result = await sendMessage(chatId, textToSend);

    if (result && result.success) {
      setInputText('');
      setTimeout(() => {
        messageScrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } else {
      const errMsg = result?.error || 'Failed to dispatch message. Retrying...';
      if (showToast) {
        showToast(errMsg, 'error');
      }
    }
    setIsSending(false);
  };

  // Quick icebreaker text inserter
  const handleQuickIcebreaker = (text) => {
    setInputText(text);
  };

  // Date grouping formatter
  const formatDateSeparator = (dateString) => {
    if (!dateString) return 'Today';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Today';

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today, ' + date.toLocaleDateString([], { month: 'long', day: 'numeric' });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  // Dynamic bottom padding so content is never occluded by BottomNav
  const bottomPadding = 28;

  // ═══════════════════════════════════════════════════════════════════
  // VIEW A: ACTIVE CHAT THREAD CONVERSATION VIEW
  // ═══════════════════════════════════════════════════════════════════
  if (activeChat) {
    const partnerName = activeChat.developerName || 'Collaborator';
    const partnerRole = activeChat.developerRole || 'Developer';
    const projectName = activeChat.projectName || 'Project';
    const avatarUrl = resolveProfileAvatar(
      activeChat.developerAvatar,
      partnerName,
      'voxel-bot'
    );
    const isOnline = activeChat.status === 'Online' || socketConnected;
    const isTyping = Boolean(
      activeChatId && typingStatusByMatch[activeChatId]?.isTyping
    );
    const typingName =
      (activeChatId && typingStatusByMatch[activeChatId]?.name) || partnerName;

    return (
      <View style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardWrap}
        >
          {/* Thread Header with Back Button */}
          <View
            style={[
              styles.threadHeader,
              { paddingTop: 12 },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setActiveChatId(null)}
              style={[styles.backBtn, BRUTAL_SHADOWS.xs]}
              accessibilityRole="button"
              accessibilityLabel="Back to conversations list"
            >
              <VectorBackIcon size={16} color={COLORS.ink} />
            </TouchableOpacity>

            <View style={styles.threadAvatarWrap}>
              <Image source={{ uri: avatarUrl }} style={styles.threadAvatar} />
              {isOnline ? <OnlineDot size={12} /> : null}
            </View>

            <View style={styles.threadHeaderInfo}>
              <View style={styles.threadNameRow}>
                <Text style={styles.threadDevName} numberOfLines={1}>
                  {partnerName}
                </Text>
                <VectorVerifiedBadge size={14} />
              </View>

              <Text style={styles.threadSubtitle} numberOfLines={1}>
                {partnerRole}
                {projectName ? ` • Active on ${projectName}` : ''}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                if (refreshMatchesAndInvitations) refreshMatchesAndInvitations();
              }}
              style={styles.threadOptionsBtn}
              accessibilityLabel="Conversation options"
            >
              <VectorSlidersIcon size={16} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          {/* Real-Time Connection Ribbon */}
          <View style={styles.realtimeRibbon}>
            <View style={styles.ribbonLeft}>
              <View
                style={[
                  styles.statusRibbonDot,
                  socketConnected ? styles.ribbonDotGreen : styles.ribbonDotAmber,
                ]}
              />
              <Text style={styles.ribbonLeftText}>
                {socketConnected
                  ? 'Socket Connected • Real-time Sync'
                  : 'Syncing • Offline Fallback Active'}
              </Text>
            </View>
            <View style={styles.ribbonRight}>
              <DoodleSparkle size={11} color={COLORS.ink} style={{ marginRight: 4 }} />
              <Text style={styles.ribbonRightText}>
                {socketConnected ? 'Live' : 'Cached'}
              </Text>
            </View>
          </View>

          {/* Message Thread Scroll Area */}
          <ScrollView
            ref={messageScrollRef}
            style={styles.messageScroll}
            contentContainerStyle={styles.messageContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Dynamic Date Separator Pill */}
            <View style={styles.dateSeparatorWrap}>
              <View style={styles.datePill}>
                <Text style={styles.datePillText}>
                  {formatDateSeparator(
                    activeChat.messages?.[0]?.createdAt || activeChat.time
                  )}
                </Text>
              </View>
            </View>

            {/* Loading History Indicator */}
            {messagesLoading &&
            (!activeChat.messages || activeChat.messages.length === 0) ? (
              <View style={styles.loadingMessagesContainer}>
                <ActivityIndicator size="small" color={COLORS.ink} />
                <Text style={styles.loadingMessagesText}>Loading conversation history...</Text>
              </View>
            ) : null}

            {/* Empty Thread Prompt */}
            {!messagesLoading &&
            (!activeChat.messages || activeChat.messages.length === 0) ? (
              <View style={styles.emptyThreadContainer}>
                <View style={styles.emptyThreadBox}>
                  <View style={styles.emptyThreadIconRow}>
                    <DoodleStar size={20} color={COLORS.btnYellow} />
                    <DoodleCode symbol="HELLO" bgColor="#E0F2FE" color="#0369A1" />
                    <DoodleSparkle size={16} color={COLORS.coral} />
                  </View>
                  <Text style={styles.emptyThreadTitle}>START THE TRANSMISSION!</Text>
                  <Text style={styles.emptyThreadSub}>
                    Say hello, pitch your project ideas, or discuss stack requirements to collaborate.
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Message Bubbles List (Sent = Yellow, Received = White) */}
            {activeChat.messages &&
              activeChat.messages.map((msg, index) => {
                const isMe = Boolean(msg.isMe);

                return (
                  <View
                    key={msg.id || `msg-${index}`}
                    style={[
                      styles.messageBubbleRow,
                      isMe ? styles.myBubbleRow : styles.theirBubbleRow,
                    ]}
                  >
                    {!isMe && (
                      <Image source={{ uri: avatarUrl }} style={styles.msgAvatarThumb} />
                    )}

                    <View style={styles.bubbleCol}>
                      <View
                        style={[
                          styles.messageBubbleCard,
                          isMe ? styles.sentBubbleCard : styles.receivedBubbleCard,
                          BRUTAL_SHADOWS.xs,
                        ]}
                      >
                        <Text
                          style={[
                            styles.messageBodyText,
                            isMe ? styles.sentMessageText : styles.receivedMessageText,
                          ]}
                        >
                          {msg.text}
                        </Text>
                      </View>

                      {/* Message Timestamp */}
                      <View style={[styles.msgMetaRow, isMe && styles.myMsgMetaRow]}>
                        <Text style={styles.msgTimestampText}>
                          {msg.time || 'Just now'}
                        </Text>
                        {isMe && (
                          <DoodleCheck
                            size={10}
                            color="#2563EB"
                            style={{ marginLeft: 4 }}
                          />
                        )}
                      </View>
                    </View>
                  </View>
                );
              })}

            {/* Realtime Typing Indicator */}
            {isTyping ? (
              <View style={styles.typingIndicatorRow}>
                <Image source={{ uri: avatarUrl }} style={styles.msgAvatarThumb} />
                <View style={[styles.typingBubble, BRUTAL_SHADOWS.xs]}>
                  <View style={styles.dotsRow}>
                    <View style={styles.typingDot} />
                    <View style={[styles.typingDot, { marginHorizontal: 3 }]} />
                    <View style={styles.typingDot} />
                  </View>
                  <Text style={styles.typingIndicatorText}>
                    {typingName} is typing...
                  </Text>
                </View>
              </View>
            ) : null}
          </ScrollView>

          {/* Quick Action / Icebreaker Chips (Only pre-fills input text) */}
          <View style={styles.icebreakerBar}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.icebreakerScroll}
            >
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  handleQuickIcebreaker(
                    'Would you be open for a quick 30-minute sync to discuss the project?'
                  )
                }
                style={[styles.icebreakerChip, BRUTAL_SHADOWS.xs]}
              >
                <DoodleCode symbol="[SYNC]" color={COLORS.ink} bgColor="#FEF08A" style={{ borderWidth: 0, padding: 0 }} textStyle={{ fontSize: 9 }} />
                <Text style={styles.icebreakerChipText}>Suggest 30m Sync</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  handleQuickIcebreaker(
                    'Here is our repository link to review the architecture and code:'
                  )
                }
                style={[styles.icebreakerChip, BRUTAL_SHADOWS.xs]}
              >
                <DoodleCode symbol="</>" color="#2563EB" bgColor="#EFF6FF" style={{ borderWidth: 0, padding: 0 }} textStyle={{ fontSize: 9 }} />
                <Text style={styles.icebreakerChipText}>Share Repository</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  handleQuickIcebreaker(
                    "Let's outline our sprint goals and key deliverables together."
                  )
                }
                style={[styles.icebreakerChip, BRUTAL_SHADOWS.xs]}
              >
                <DoodleCheck size={11} color="#166534" />
                <Text style={styles.icebreakerChipText}>Sprint Alignment</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Message Composer Bar */}
          <View style={[styles.composerBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.codeTagBtn, BRUTAL_SHADOWS.xs]}
              onPress={() => setInputText((prev) => (prev ? `${prev} </> ` : '</> '))}
              accessibilityRole="button"
              accessibilityLabel="Insert code tag"
            >
              <DoodleCode
                symbol="</>"
                color={COLORS.ink}
                bgColor="transparent"
                style={{ borderWidth: 0, padding: 0 }}
                textStyle={{ fontSize: 13, fontWeight: '900' }}
              />
            </TouchableOpacity>

            <TextInput
              value={inputText}
              onChangeText={handleInputChange}
              placeholder={`Write a message to ${partnerName.split(' ')[0]}...`}
              placeholderTextColor="#9CA3AF"
              style={[styles.chatInput, BRUTAL_SHADOWS.xs]}
              editable={!isSending}
              onSubmitEditing={handleSendMessage}
              returnKeyType="send"
            />

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleSendMessage}
              disabled={isSending || !inputText.trim()}
              style={[
                styles.sendBtn,
                BRUTAL_SHADOWS.xs,
                (!inputText.trim() || isSending) && styles.sendBtnDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Send message"
            >
              {isSending ? (
                <ActivityIndicator size="small" color={COLORS.ink} />
              ) : (
                <VectorSendIcon size={16} color={COLORS.ink} />
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // VIEW B: CONVERSATIONS LIST DIRECTORY VIEW
  // ═══════════════════════════════════════════════════════════════════
  return (
    <View style={styles.container}>
      {/* ── Top Header ── */}
      <View
        style={[
          styles.directoryHeader,
          { paddingTop: Math.max(insets.top + 8, 16) },
        ]}
      >
        <View style={styles.dirHeaderLeft}>
          {onBackToMatches ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onBackToMatches}
              style={[styles.backBtn, BRUTAL_SHADOWS.xs, { marginRight: 10 }]}
              accessibilityLabel="Back to Matches"
            >
              <VectorBackIcon size={16} color={COLORS.ink} />
            </TouchableOpacity>
          ) : null}

          <Text style={styles.dirHeaderTitle}>Messages</Text>

          {/* Real Socket Connection Indicator Pill */}
          <View style={styles.connStatusPill}>
            <View
              style={[
                styles.statusDotSmall,
                socketConnected ? styles.dotGreenSmall : styles.dotAmberSmall,
              ]}
            />
            <Text style={styles.connStatusPillText}>
              {socketConnected ? 'Connected' : 'Syncing'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setIsSearchVisible((prev) => !prev)}
          style={[styles.searchToggleBtn, BRUTAL_SHADOWS.xs]}
          accessibilityLabel="Search conversations"
        >
          <VectorSearchIcon size={16} color={COLORS.ink} />
        </TouchableOpacity>
      </View>

      {/* ── Inline Search Input Field (Toggled or active) ── */}
      {isSearchVisible ? (
        <View style={styles.searchBarWrap}>
          <VectorSearchIcon size={15} color="#9CA3AF" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name, project, or message..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchTextInput}
            autoFocus
          />
          {searchQuery ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setSearchQuery('')}
              style={styles.clearSearchBtn}
            >
              <DoodleCross size={11} color={COLORS.ink} />
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      {/* ── Segmented Control Filter Pills ── */}
      <View style={styles.segmentBarWrap}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setActiveFilter('all')}
          style={[
            styles.segmentFilterPill,
            activeFilter === 'all' && styles.segmentFilterPillActive,
          ]}
        >
          <Text
            style={[
              styles.segmentFilterText,
              activeFilter === 'all' && styles.segmentFilterTextActive,
            ]}
          >
            All Chats ({chats.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setActiveFilter('unread')}
          style={[
            styles.segmentFilterPill,
            activeFilter === 'unread' && styles.segmentFilterPillActive,
          ]}
        >
          <Text
            style={[
              styles.segmentFilterText,
              activeFilter === 'unread' && styles.segmentFilterTextActive,
            ]}
          >
            Unread
          </Text>
          {totalUnreadCount > 0 ? (
            <View style={styles.unreadBadgeMini}>
              <Text style={styles.unreadBadgeMiniText}>{totalUnreadCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setActiveFilter('projects')}
          style={[
            styles.segmentFilterPill,
            activeFilter === 'projects' && styles.segmentFilterPillActive,
          ]}
        >
          <Text
            style={[
              styles.segmentFilterText,
              activeFilter === 'projects' && styles.segmentFilterTextActive,
            ]}
          >
            Project Squads
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Scrollable Conversations List ── */}
      <ScrollView
        contentContainerStyle={[
          styles.chatListScroll,
          { paddingBottom: bottomPadding },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={Boolean(matchesLoading)}
            onRefresh={refreshMatchesAndInvitations}
            tintColor={COLORS.btnYellow}
          />
        }
      >
        {filteredChats.length > 0 ? (
          filteredChats.map((item) => {
            const devName = item.developerName || 'Developer';
            const avatarUri = resolveProfileAvatar(
              item.developerAvatar,
              devName,
              'voxel-bot'
            );
            const isOnline = item.status === 'Online' || socketConnected;
            const hasUnread = Number(item.unreadCount) > 0;

            return (
              <TouchableOpacity
                key={item.id || item.matchId}
                activeOpacity={0.85}
                onPress={() => {
                  if (markChatAsRead) markChatAsRead(item.id || item.matchId);
                  setActiveChatId(item.id || item.matchId);
                }}
                style={[styles.conversationCard, BRUTAL_SHADOWS.sm]}
              >
                {/* Avatar with Status Dot */}
                <View style={styles.cardAvatarWrap}>
                  <Image source={{ uri: avatarUri }} style={styles.cardAvatar} />
                  {isOnline ? <OnlineDot size={12} /> : null}
                </View>

                {/* Middle Content */}
                <View style={styles.cardInfoCol}>
                  <View style={styles.cardNameRow}>
                    <View style={styles.nameProjectWrap}>
                      <Text style={styles.cardDevName} numberOfLines={1}>
                        {devName}
                      </Text>
                      {item.projectName ? (
                        <View style={styles.cardProjectPill}>
                          <Text style={styles.cardProjectPillText} numberOfLines={1}>
                            {item.projectName}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.cardTimeText}>{item.time || 'Active'}</Text>
                  </View>

                  {/* Latest Message Preview (Real database snippet) */}
                  <Text
                    style={[
                      styles.cardSnippetText,
                      hasUnread && styles.cardSnippetTextUnread,
                    ]}
                    numberOfLines={1}
                  >
                    {item.lastMessage || 'Channel created. Tap to start chatting.'}
                  </Text>

                  {/* Sub-label tag row */}
                  <View style={styles.cardTagRow}>
                    <View style={styles.directMatchTag}>
                      <DoodleSparkle size={10} color="#2563EB" style={{ marginRight: 3 }} />
                      <Text style={styles.directMatchTagText}>
                        {item.developerRole || 'Direct Match'}
                      </Text>
                    </View>

                    {hasUnread ? (
                      <View style={styles.cardUnreadBadge}>
                        <Text style={styles.cardUnreadBadgeText}>{item.unreadCount}</Text>
                      </View>
                    ) : (
                      <DoodleCheck size={12} color="#2563EB" />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <EmptyStateCard
            title="No Conversations Found"
            description={
              searchQuery
                ? `No messages matched "${searchQuery}". Try another search term.`
                : 'Connect with developers in Discover or accept invitations in Matches to start chatting!'
            }
            actionLabel="Explore Discover"
            onAction={() => {
              if (onNavigateToDiscover) {
                onNavigateToDiscover();
              } else if (onBackToMatches) {
                onBackToMatches();
              }
            }}
            style={{ marginTop: 16 }}
          />
        )}

        {/* ── "Looking for matches?" Discover Callout Card ── */}
        <View style={[styles.discoverCalloutCard, BRUTAL_SHADOWS.xs]}>
          <View style={styles.calloutIconWrap}>
            <VectorCompassIcon size={22} color="#D97706" />
          </View>
          <View style={styles.calloutTextCol}>
            <Text style={styles.calloutTitle}>Looking for matches?</Text>
            <Text style={styles.calloutDescription}>
              Explore candidates in Discover to start new conversations and assemble your build squad.
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                if (onNavigateToDiscover) {
                  onNavigateToDiscover();
                } else if (onBackToMatches) {
                  onBackToMatches();
                }
              }}
              style={[styles.calloutActionBtn, BRUTAL_SHADOWS.xs]}
            >
              <Text style={styles.calloutActionBtnText}>Go to Discover</Text>
              <DoodleArrow direction="right" size={13} color={COLORS.ink} style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Stylesheet ───────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  keyboardWrap: {
    flex: 1,
  },

  // ── Thread Header ──
  threadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  threadAvatarWrap: {
    position: 'relative',
    marginRight: 10,
  },
  threadAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  threadHeaderInfo: {
    flex: 1,
  },
  threadNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  threadDevName: {
    fontSize: 17,
    fontWeight: '900',
    color: '#18181B',
  },
  threadSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  threadOptionsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  // ── Real-Time Ribbon ──
  realtimeRibbon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#DBEAFE',
  },
  ribbonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusRibbonDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  ribbonDotGreen: {
    backgroundColor: '#22C55E',
  },
  ribbonDotAmber: {
    backgroundColor: '#F59E0B',
  },
  ribbonLeftText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1E40AF',
  },
  ribbonRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ribbonRightText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1E40AF',
  },

  // ── Message Feed ──
  messageScroll: {
    flex: 1,
  },
  messageContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  dateSeparatorWrap: {
    alignItems: 'center',
    marginVertical: 12,
  },
  datePill: {
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  datePillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#6B7280',
  },
  loadingMessagesContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  loadingMessagesText: {
    fontSize: 12,
    color: '#6B7280',
  },
  emptyThreadContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyThreadBox: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
    width: '100%',
  },
  emptyThreadIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  emptyThreadTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#18181B',
    marginBottom: 6,
  },
  emptyThreadSub: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },

  // ── Message Bubbles ──
  messageBubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 6,
  },
  theirBubbleRow: {
    justifyContent: 'flex-start',
  },
  myBubbleRow: {
    justifyContent: 'flex-end',
  },
  msgAvatarThumb: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    marginBottom: 18,
  },
  bubbleCol: {
    maxWidth: '78%',
  },
  messageBubbleCard: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#18181B',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sentBubbleCard: {
    backgroundColor: '#F5B731',
    borderBottomRightRadius: 4,
  },
  receivedBubbleCard: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
  },
  messageBodyText: {
    fontSize: 14,
    lineHeight: 20,
  },
  sentMessageText: {
    color: '#18181B',
    fontWeight: '600',
  },
  receivedMessageText: {
    color: '#18181B',
  },
  msgMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  myMsgMetaRow: {
    justifyContent: 'flex-end',
  },
  msgTimestampText: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '600',
  },

  // ── Typing Indicator ──
  typingIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 6,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#18181B',
  },
  typingIndicatorText: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
  },

  // ── Quick Icebreaker Chips Bar ──
  icebreakerBar: {
    paddingVertical: 6,
    backgroundColor: COLORS.canvas,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  icebreakerScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  icebreakerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: '#18181B',
    gap: 6,
  },
  icebreakerChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#18181B',
  },

  // ── Composer Bar ──
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#18181B',
    gap: 8,
  },
  codeTagBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1.5,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#18181B',
    paddingHorizontal: 16,
    paddingVertical: 9,
    fontSize: 14,
    color: '#18181B',
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F5B731',
    borderWidth: 2,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },

  // ═══════════════════════════════════════════════════════════════════
  // DIRECTORY / CONVERSATIONS LIST STYLES
  // ═══════════════════════════════════════════════════════════════════
  directoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: COLORS.canvas,
  },
  dirHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dirHeaderTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#18181B',
    letterSpacing: -0.5,
    marginRight: 10,
  },
  connStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 5,
  },
  statusDotSmall: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotGreenSmall: {
    backgroundColor: '#22C55E',
  },
  dotAmberSmall: {
    backgroundColor: '#F59E0B',
  },
  connStatusPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4B5563',
  },
  searchToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Search Bar
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: '#18181B',
    marginHorizontal: 20,
    marginBottom: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  searchTextInput: {
    flex: 1,
    fontSize: 13,
    color: '#18181B',
    marginLeft: 8,
  },
  clearSearchBtn: {
    padding: 4,
  },

  // Segment Filter Bar
  segmentBarWrap: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 9999,
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 3,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  segmentFilterPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9999,
    gap: 5,
  },
  segmentFilterPillActive: {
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
  segmentFilterText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#6B7280',
  },
  segmentFilterTextActive: {
    color: '#18181B',
    fontWeight: '800',
  },
  unreadBadgeMini: {
    backgroundColor: '#FF4B4B',
    borderRadius: 9999,
    paddingHorizontal: 5,
    paddingVertical: 1,
    minWidth: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeMiniText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  // Chat List Feed
  chatListScroll: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  conversationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#18181B',
    padding: 14,
    marginBottom: 12,
  },
  cardAvatarWrap: {
    position: 'relative',
    marginRight: 12,
  },
  cardAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#18181B',
    backgroundColor: '#FFFFFF',
  },
  cardInfoCol: {
    flex: 1,
  },
  cardNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  nameProjectWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 6,
    marginRight: 6,
  },
  cardDevName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#18181B',
  },
  cardProjectPill: {
    backgroundColor: '#EFF6FF',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 1.5,
  },
  cardProjectPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  cardTimeText: {
    fontSize: 11.5,
    color: '#6B7280',
    fontWeight: '600',
  },
  cardSnippetText: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
    marginBottom: 6,
  },
  cardSnippetTextUnread: {
    color: '#18181B',
    fontWeight: '700',
  },
  cardTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  directMatchTag: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  directMatchTagText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#2563EB',
  },
  cardUnreadBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F5B731',
    borderWidth: 1.5,
    borderColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardUnreadBadgeText: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#18181B',
  },

  // Discover Callout Card
  discoverCalloutCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
    padding: 16,
    marginTop: 8,
    marginBottom: 16,
    gap: 12,
  },
  calloutIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#FDE047',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calloutTextCol: {
    flex: 1,
  },
  calloutTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#18181B',
    marginBottom: 4,
  },
  calloutDescription: {
    fontSize: 12.5,
    color: '#4B5563',
    lineHeight: 17,
    marginBottom: 12,
  },
  calloutActionBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5B731',
    borderRadius: 9999,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderWidth: 1.5,
    borderColor: '#18181B',
  },
  calloutActionBtnText: {
    fontSize: 13,
    fontWeight: '900',
    color: '#18181B',
  },
});
