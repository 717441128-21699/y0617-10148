import { mockTerminology } from '../data/mockTerminology';
import type { CorrectionRecord, LanguageCode, TermCategory, TermEntry } from '../types';

// 生成唯一ID的简单实现
function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 术语过滤器接口
 */
export interface TermFilters {
  sourceLanguage?: LanguageCode;
  targetLanguage?: LanguageCode;
  category?: TermCategory;
}

/**
 * 术语服务
 */
export const terminologyService = {
  /**
   * 获取术语列表
   * @param filters 可选过滤条件（语言对、分类）
   * @returns 术语条目列表
   */
  async getTerms(filters?: TermFilters): Promise<TermEntry[]> {
    let result = [...mockTerminology];

    if (filters) {
      if (filters.sourceLanguage) {
        result = result.filter((term) => term.sourceLanguage === filters.sourceLanguage);
      }
      if (filters.targetLanguage) {
        result = result.filter((term) => term.targetLanguage === filters.targetLanguage);
      }
      if (filters.category) {
        result = result.filter((term) => term.category === filters.category);
      }
    }

    return Promise.resolve(result);
  },

  /**
   * 获取术语列表（别名，兼容 store 调用）
   * @param filters 可选过滤条件（语言对、分类）
   * @returns 术语条目列表
   */
  async fetchTerms(filters?: TermFilters): Promise<TermEntry[]> {
    return this.getTerms(filters);
  },

  /**
   * 添加术语
   * @param term 术语内容（不含id、createdAt、correctionCount）
   * @returns 新创建的术语条目
   */
  async addTerm(
    term: Omit<TermEntry, 'id' | 'createdAt' | 'correctionCount'>,
  ): Promise<TermEntry> {
    const newTerm: TermEntry = {
      ...term,
      id: generateId('term'),
      createdAt: Date.now(),
      correctionCount: 0,
    };

    mockTerminology.push(newTerm);
    return Promise.resolve(newTerm);
  },

  /**
   * 更新术语
   * @param id 术语ID
   * @param updates 更新内容
   * @returns 更新后的术语条目或undefined
   */
  async updateTerm(
    id: string,
    updates: Partial<TermEntry>,
  ): Promise<TermEntry | undefined> {
    const index = mockTerminology.findIndex((term) => term.id === id);
    if (index !== -1) {
      mockTerminology[index] = {
        ...mockTerminology[index],
        ...updates,
      };
      return Promise.resolve({ ...mockTerminology[index] });
    }
    return Promise.resolve(undefined);
  },

  /**
   * 删除术语
   * @param id 术语ID
   */
  async deleteTerm(id: string): Promise<void> {
    const index = mockTerminology.findIndex((term) => term.id === id);
    if (index !== -1) {
      mockTerminology.splice(index, 1);
    }
    return Promise.resolve();
  },

  /**
   * 获取修正记录
   * 先返回空数组，实际由store管理
   * @returns 修正记录列表
   */
  async getCorrectionRecords(): Promise<CorrectionRecord[]> {
    return Promise.resolve([]);
  },

  /**
   * 将修正应用到术语库
   * @param record 修正记录
   */
  async applyCorrectionToTerminology(record: CorrectionRecord): Promise<void> {
    // 查找是否存在匹配的术语
    const existingTerm = mockTerminology.find(
      (term) =>
        term.sourceLanguage === record.sourceLanguage &&
        term.targetLanguage === record.targetLanguage &&
        term.targetTerm === record.originalTranslation,
    );

    if (existingTerm) {
      // 更新现有术语
      existingTerm.targetTerm = record.correctedTranslation;
      existingTerm.correctionCount += 1;
      existingTerm.lastCorrectedAt = Date.now();
    } else {
      // 尝试根据原翻译查找源术语并更新
      const termToUpdate = mockTerminology.find(
        (term) =>
          term.sourceLanguage === record.sourceLanguage &&
          term.targetLanguage === record.targetLanguage &&
          (term.targetTerm === record.originalTranslation ||
            record.correctedTranslation.includes(term.targetTerm) ||
            record.originalTranslation.includes(term.targetTerm)),
      );

      if (termToUpdate) {
        termToUpdate.correctionCount += 1;
        termToUpdate.lastCorrectedAt = Date.now();
      }
    }

    // 标记修正记录已应用到术语库
    record.appliedToTerminology = true;

    return Promise.resolve();
  },
};

export default terminologyService;
