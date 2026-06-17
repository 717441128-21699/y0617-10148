import type { LanguagePairStats, DailyTrendData, LanguageSupportSuggestion, StatsData } from '../types';

/**
 * 各语言对的统计数据
 */
export const mockLanguagePairStats: LanguagePairStats[] = [
  {
    sourceLanguage: 'en-US',
    targetLanguage: 'zh-CN',
    conversationCount: 128,
    messageCount: 1024,
    correctionRate: 0.18,
    averageResponseTime: 48,
    highQualityCount: 842,
    needsImprovementCount: 182,
  },
  {
    sourceLanguage: 'ja-JP',
    targetLanguage: 'zh-CN',
    conversationCount: 76,
    messageCount: 612,
    correctionRate: 0.24,
    averageResponseTime: 55,
    highQualityCount: 465,
    needsImprovementCount: 147,
  },
  {
    sourceLanguage: 'ko-KR',
    targetLanguage: 'zh-CN',
    conversationCount: 54,
    messageCount: 428,
    correctionRate: 0.32,
    averageResponseTime: 67,
    highQualityCount: 291,
    needsImprovementCount: 137,
  },
  {
    sourceLanguage: 'es-ES',
    targetLanguage: 'zh-CN',
    conversationCount: 42,
    messageCount: 356,
    correctionRate: 0.28,
    averageResponseTime: 62,
    highQualityCount: 256,
    needsImprovementCount: 100,
  },
];

/**
 * 最近7天的每日趋势数据
 */
export const mockDailyTrends: DailyTrendData[] = [
  {
    date: '2026-06-11',
    conversationCount: 42,
    correctionRate: 0.26,
    averageResponseTime: 58,
  },
  {
    date: '2026-06-12',
    conversationCount: 55,
    correctionRate: 0.23,
    averageResponseTime: 52,
  },
  {
    date: '2026-06-13',
    conversationCount: 38,
    correctionRate: 0.28,
    averageResponseTime: 63,
  },
  {
    date: '2026-06-14',
    conversationCount: 31,
    correctionRate: 0.22,
    averageResponseTime: 49,
  },
  {
    date: '2026-06-15',
    conversationCount: 67,
    correctionRate: 0.25,
    averageResponseTime: 55,
  },
  {
    date: '2026-06-16',
    conversationCount: 72,
    correctionRate: 0.21,
    averageResponseTime: 51,
  },
  {
    date: '2026-06-17',
    conversationCount: 45,
    correctionRate: 0.19,
    averageResponseTime: 47,
  },
];

/**
 * 语言支持建议数据
 * 修正率>30%的语言标记为需关注
 */
export const mockSupportSuggestions: LanguageSupportSuggestion[] = [
  {
    sourceLanguage: 'en-US',
    targetLanguage: 'zh-CN',
    correctionRate: 0.18,
    needsAttention: false,
    suggestion: '翻译质量良好，当前翻译引擎可满足需求。',
  },
  {
    sourceLanguage: 'ja-JP',
    targetLanguage: 'zh-CN',
    correctionRate: 0.24,
    needsAttention: false,
    suggestion: '翻译质量稳定，建议持续优化术语库以进一步提升质量。',
  },
  {
    sourceLanguage: 'ko-KR',
    targetLanguage: 'zh-CN',
    correctionRate: 0.32,
    needsAttention: true,
    suggestion: '修正率超过30%，建议补充韩语人工翻译支持或加强韩语术语库建设。',
  },
  {
    sourceLanguage: 'es-ES',
    targetLanguage: 'zh-CN',
    correctionRate: 0.28,
    needsAttention: false,
    suggestion: '修正率接近阈值，建议关注并完善西班牙语专业术语翻译。',
  },
];

/**
 * 统计数据总览
 */
export const mockStatsData: StatsData = {
  languagePairStats: mockLanguagePairStats,
  dailyTrends: mockDailyTrends,
  supportSuggestions: mockSupportSuggestions,
};

export default mockStatsData;
