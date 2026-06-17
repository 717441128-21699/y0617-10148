import {
  mockDailyTrends,
  mockLanguagePairStats,
  mockStatsData,
  mockSupportSuggestions,
} from '../data/mockStats';
import type {
  DailyTrendData,
  LanguagePairStats,
  LanguageSupportSuggestion,
  StatsData,
} from '../types';

/**
 * 统计服务
 */
export const statsService = {
  /**
   * 获取所有统计数据
   * @returns 统计数据总览
   */
  async getStatsData(): Promise<StatsData> {
    return Promise.resolve({ ...mockStatsData });
  },

  /**
   * 获取所有统计数据（别名，兼容 store 调用）
   * @returns 统计数据总览
   */
  async fetchStats(): Promise<StatsData> {
    return this.getStatsData();
  },

  /**
   * 获取各语言对统计数据
   * @returns 语言对统计列表
   */
  async getLanguagePairStats(): Promise<LanguagePairStats[]> {
    return Promise.resolve([...mockLanguagePairStats]);
  },

  /**
   * 获取每日趋势数据
   * @returns 每日趋势数据列表
   */
  async getDailyTrends(): Promise<DailyTrendData[]> {
    return Promise.resolve([...mockDailyTrends]);
  },

  /**
   * 获取语言支持建议
   * @returns 语言支持建议列表
   */
  async getSupportSuggestions(): Promise<LanguageSupportSuggestion[]> {
    return Promise.resolve([...mockSupportSuggestions]);
  },
};

export default statsService;
