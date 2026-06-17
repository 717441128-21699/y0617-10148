// 语言代码类型
export type LanguageCode = 'zh-CN' | 'en-US' | 'ja-JP' | 'ko-KR' | 'es-ES' | 'fr-FR' | 'de-DE' | 'ru-RU';

// 消息发送者类型
export type MessageSender = 'customer' | 'agent';

// 消息质量标记
export type QualityMark = 'high_quality' | 'needs_improvement';

// 会话状态
export type ConversationStatus = 'active' | 'closed';

// 术语分类
export type TermCategory = 'product' | 'industry' | 'general';

// 聊天消息
export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: MessageSender;
  sourceLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  originalText: string;
  translatedText: string;
  editedTranslation?: string;
  qualityMark?: QualityMark;
  timestamp: number;
}

// 会话
export interface Conversation {
  id: string;
  customerId: string;
  customerName: string;
  customerAvatar: string;
  customerLanguage: LanguageCode;
  agentLanguage: LanguageCode;
  agentId: string;
  agentName: string;
  status: ConversationStatus;
  messages: ChatMessage[];
  startTime: number;
  endTime?: number;
  averageResponseTime?: number;
}

// 术语条目
export interface TermEntry {
  id: string;
  sourceLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  sourceTerm: string;
  targetTerm: string;
  category: TermCategory;
  correctionCount: number;
  lastCorrectedAt?: number;
  createdAt: number;
}

// 修正记录
export interface CorrectionRecord {
  id: string;
  messageId: string;
  sourceLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  originalTranslation: string;
  correctedTranslation: string;
  correctedBy: string;
  correctedAt: number;
  appliedToTerminology: boolean;
}

// 语言对统计
export interface LanguagePairStats {
  sourceLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  conversationCount: number;
  messageCount: number;
  correctionRate: number;
  averageResponseTime: number;
  highQualityCount: number;
  needsImprovementCount: number;
}

// 每日趋势数据
export interface DailyTrendData {
  date: string;
  conversationCount: number;
  correctionRate: number;
  averageResponseTime: number;
}

// 语言支持建议
export interface LanguageSupportSuggestion {
  sourceLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  correctionRate: number;
  needsAttention: boolean;
  suggestion: string;
}

// 统计数据总览
export interface StatsData {
  languagePairStats: LanguagePairStats[];
  dailyTrends: DailyTrendData[];
  supportSuggestions: LanguageSupportSuggestion[];
}

// 系统配置
export interface SystemConfig {
  whitelistPairs: Array<{ source: LanguageCode; target: LanguageCode }>;
  agentNativeLanguage: LanguageCode;
  autoApplyCorrections: boolean;
}
