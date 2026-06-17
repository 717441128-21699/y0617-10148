import { create } from 'zustand';
import type { Conversation, CorrectionRecord, ChatMessage, QualityMark } from '../types';
import { conversationService } from '../services/conversationService';

// 会话状态接口
interface ConversationState {
  // 会话列表
  conversations: Conversation[];
  // 当前选中的会话ID
  currentConversationId: string | null;
  // 加载状态
  loading: boolean;
  // 修正记录列表
  correctionRecords: CorrectionRecord[];
}

// 会话操作接口
interface ConversationActions {
  // 获取所有会话
  fetchConversations: () => Promise<void>;
  // 设置当前会话
  setCurrentConversation: (id: string | null) => void;
  // 发送消息
  sendMessage: (
    conversationId: string,
    messageData: Omit<ChatMessage, 'id' | 'conversationId' | 'timestamp'>
  ) => Promise<void>;
  // 标记消息质量
  markMessageQuality: (
    conversationId: string,
    messageId: string,
    qualityMark: QualityMark
  ) => Promise<void>;
  // 编辑消息翻译
  editMessageTranslation: (
    conversationId: string,
    messageId: string,
    editedTranslation: string
  ) => Promise<void>;
  // 关闭会话
  closeConversation: (conversationId: string) => Promise<void>;
}

// 会话计算属性接口
interface ConversationGetters {
  // 获取当前会话
  currentConversation: Conversation | undefined;
  // 获取活跃会话列表
  activeConversations: Conversation[];
  // 获取已关闭会话列表
  closedConversations: Conversation[];
}

// 会话 Store 类型
type ConversationStore = ConversationState & ConversationActions & ConversationGetters;

// 创建会话 Store
const useConversationStore = create<ConversationStore>((set, get) => ({
  // 初始状态
  conversations: [],
  currentConversationId: null,
  loading: false,
  correctionRecords: [],

  // 获取所有会话
  fetchConversations: async () => {
    set({ loading: true });
    try {
      const conversations = await conversationService.getConversations();
      set({ conversations });
    } finally {
      set({ loading: false });
    }
  },

  // 设置当前会话
  setCurrentConversation: (id: string | null) => {
    set({ currentConversationId: id });
  },

  // 发送消息
  sendMessage: async (conversationId, messageData) => {
    const newMessage = await conversationService.sendMessage(
      conversationId,
      messageData as Omit<ChatMessage, 'id' | 'timestamp'>
    );
    set(state => ({
      conversations: state.conversations.map(conv =>
        conv.id === conversationId
          ? { ...conv, messages: [...conv.messages, newMessage] }
          : conv
      ),
    }));
  },

  // 标记消息质量
  markMessageQuality: async (conversationId, messageId, qualityMark) => {
    await conversationService.markQuality(conversationId, messageId, qualityMark);
    set(state => ({
      conversations: state.conversations.map(conv =>
        conv.id === conversationId
          ? {
              ...conv,
              messages: conv.messages.map(msg =>
                msg.id === messageId ? { ...msg, qualityMark } : msg
              ),
            }
          : conv
      ),
    }));
  },

  // 编辑消息翻译
  editMessageTranslation: async (conversationId, messageId, editedTranslation) => {
    const record = await conversationService.editTranslation(
      conversationId,
      messageId,
      editedTranslation
    );
    set(state => ({
      conversations: state.conversations.map(conv =>
        conv.id === conversationId
          ? {
              ...conv,
              messages: conv.messages.map(msg =>
                msg.id === messageId
                  ? { ...msg, editedTranslation, qualityMark: 'needs_improvement' as QualityMark }
                  : msg
              ),
            }
          : conv
      ),
      correctionRecords: [...state.correctionRecords, record],
    }));
  },

  // 关闭会话
  closeConversation: async (conversationId) => {
    await conversationService.closeConversation(conversationId);
    set(state => ({
      conversations: state.conversations.map(conv =>
        conv.id === conversationId
          ? { ...conv, status: 'closed' as const, endTime: Date.now() }
          : conv
      ),
    }));
  },

  // 获取当前会话（计算属性）
  get currentConversation() {
    const { conversations, currentConversationId } = get();
    return conversations.find(conv => conv.id === currentConversationId);
  },

  // 获取活跃会话列表（计算属性）
  get activeConversations() {
    return get().conversations.filter(conv => conv.status === 'active');
  },

  // 获取已关闭会话列表（计算属性）
  get closedConversations() {
    return get().conversations.filter(conv => conv.status === 'closed');
  },
}));

export default useConversationStore;
