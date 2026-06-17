import { create } from 'zustand';
import type { TermEntry, CorrectionRecord, LanguageCode, TermCategory } from '../types';
import { terminologyService } from '../services/terminologyService';

// 术语筛选条件
interface TermFilters {
  sourceLanguage?: LanguageCode;
  targetLanguage?: LanguageCode;
  category?: TermCategory;
  keyword?: string;
}

// 术语状态接口
interface TerminologyState {
  // 术语列表
  terms: TermEntry[];
  // 修正记录列表
  correctionRecords: CorrectionRecord[];
  // 加载状态
  loading: boolean;
}

// 术语操作接口
interface TerminologyActions {
  // 获取术语列表
  fetchTerms: (filters?: TermFilters) => Promise<void>;
  // 添加术语
  addTerm: (termData: Omit<TermEntry, 'id' | 'correctionCount' | 'createdAt'>) => Promise<void>;
  // 更新术语
  updateTerm: (
    id: string,
    updates: Partial<Omit<TermEntry, 'id' | 'createdAt'>>
  ) => Promise<void>;
  // 删除术语
  deleteTerm: (id: string) => Promise<void>;
}

// 术语 Store 类型
type TerminologyStore = TerminologyState & TerminologyActions;

// 创建术语 Store
const useTerminologyStore = create<TerminologyStore>((set) => ({
  // 初始状态
  terms: [],
  correctionRecords: [],
  loading: false,

  // 获取术语列表
  fetchTerms: async (filters) => {
    set({ loading: true });
    try {
      const terms = await terminologyService.getTerms(filters);
      set({ terms });
    } finally {
      set({ loading: false });
    }
  },

  // 添加术语
  addTerm: async (termData) => {
    const newTerm = await terminologyService.addTerm(termData);
    set(state => ({
      terms: [...state.terms, newTerm],
    }));
  },

  // 更新术语
  updateTerm: async (id, updates) => {
    const updatedTerm = await terminologyService.updateTerm(id, updates);
    set(state => ({
      terms: state.terms.map(term => (term.id === id ? updatedTerm : term)),
    }));
  },

  // 删除术语
  deleteTerm: async (id) => {
    await terminologyService.deleteTerm(id);
    set(state => ({
      terms: state.terms.filter(term => term.id !== id),
    }));
  },
}));

export default useTerminologyStore;
