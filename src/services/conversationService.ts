import { mockConversations } from '../data/mockConversations';
import type {
  ChatMessage,
  Conversation,
  CorrectionRecord,
  QualityMark,
} from '../types';

// 生成唯一ID的简单实现
function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 会话管理服务
 */
export const conversationService = {
  /**
   * 获取所有会话
   * @returns 会话列表
   */
  async getConversations(): Promise<Conversation[]> {
    return Promise.resolve([...mockConversations]);
  },

  /**
   * 获取所有会话（别名，兼容 store 调用）
   * @returns 会话列表
   */
  async fetchConversations(): Promise<Conversation[]> {
    return this.getConversations();
  },

  /**
   * 根据ID获取会话
   * @param id 会话ID
   * @returns 会话对象或undefined
   */
  async getConversationById(id: string): Promise<Conversation | undefined> {
    const conversation = mockConversations.find((conv) => conv.id === id);
    return Promise.resolve(conversation ? { ...conversation } : undefined);
  },

  /**
   * 获取活跃会话
   * @returns 活跃状态的会话列表
   */
  async getActiveConversations(): Promise<Conversation[]> {
    const activeConversations = mockConversations.filter(
      (conv) => conv.status === 'active',
    );
    return Promise.resolve([...activeConversations]);
  },

  /**
   * 发送消息
   * @param conversationId 会话ID
   * @param message 消息内容（不含id、conversationId和timestamp）
   * @returns 完整的消息对象（包含生成的id和时间戳）
   */
  async sendMessage(
    conversationId: string,
    message: Omit<ChatMessage, 'id' | 'conversationId' | 'timestamp'>,
  ): Promise<ChatMessage> {
    const newMessage: ChatMessage = {
      ...message,
      conversationId,
      id: generateId('msg'),
      timestamp: Date.now(),
    };

    const conversation = mockConversations.find(
      (conv) => conv.id === conversationId,
    );
    if (conversation) {
      conversation.messages.push(newMessage);
    }

    return Promise.resolve(newMessage);
  },

  /**
   * 标记消息质量
   * @param conversationId 会话ID
   * @param messageId 消息ID
   * @param qualityMark 质量标记
   */
  async markQuality(
    conversationId: string,
    messageId: string,
    qualityMark: QualityMark,
  ): Promise<void> {
    const conversation = mockConversations.find(
      (conv) => conv.id === conversationId,
    );
    if (conversation) {
      const message = conversation.messages.find((msg) => msg.id === messageId);
      if (message) {
        message.qualityMark = qualityMark;
      }
    }
    return Promise.resolve();
  },

  /**
   * 标记消息质量（别名，兼容 store 调用）
   * @param conversationId 会话ID
   * @param messageId 消息ID
   * @param qualityMark 质量标记
   */
  async markMessageQuality(
    conversationId: string,
    messageId: string,
    qualityMark: QualityMark,
  ): Promise<void> {
    return this.markQuality(conversationId, messageId, qualityMark);
  },

  /**
   * 编辑翻译
   * @param conversationId 会话ID
   * @param messageId 消息ID
   * @param editedTranslation 编辑后的翻译文本
   * @returns 修正记录
   */
  async editTranslation(
    conversationId: string,
    messageId: string,
    editedTranslation: string,
  ): Promise<CorrectionRecord> {
    const conversation = mockConversations.find(
      (conv) => conv.id === conversationId,
    );

    let originalTranslation = '';
    let sourceLanguage: any = 'zh-CN';
    let targetLanguage: any = 'en-US';

    if (conversation) {
      const message = conversation.messages.find((msg) => msg.id === messageId);
      if (message) {
        message.editedTranslation = editedTranslation;
        originalTranslation = message.translatedText;
        sourceLanguage = message.sourceLanguage;
        targetLanguage = message.targetLanguage;
      }
    }

    const correctionRecord: CorrectionRecord = {
      id: generateId('corr'),
      messageId,
      sourceLanguage,
      targetLanguage,
      originalTranslation,
      correctedTranslation: editedTranslation,
      correctedBy: 'agent-001',
      correctedAt: Date.now(),
      appliedToTerminology: false,
    };

    return Promise.resolve(correctionRecord);
  },

  /**
   * 编辑消息翻译（别名，兼容 store 调用）
   * @param conversationId 会话ID
   * @param messageId 消息ID
   * @param editedTranslation 编辑后的翻译文本
   * @returns 修正记录
   */
  async editMessageTranslation(
    conversationId: string,
    messageId: string,
    editedTranslation: string,
  ): Promise<CorrectionRecord> {
    return this.editTranslation(conversationId, messageId, editedTranslation);
  },

  /**
   * 关闭会话
   * @param conversationId 会话ID
   */
  async closeConversation(conversationId: string): Promise<void> {
    const conversation = mockConversations.find(
      (conv) => conv.id === conversationId,
    );
    if (conversation) {
      conversation.status = 'closed';
      conversation.endTime = Date.now();
    }
    return Promise.resolve();
  },
};

export default conversationService;
