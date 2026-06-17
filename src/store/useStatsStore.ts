import { create } from 'zustand';
import type { StatsData } from '../types';
import { statsService } from '../services/statsService';

// 统计状态接口
interface StatsState {
  // 统计数据
  statsData: StatsData | null;
  // 加载状态
  loading: boolean;
}

// 统计操作接口
interface StatsActions {
  // 获取统计数据
  fetchStats: () => Promise<void>;
}

// 统计 Store 类型
type StatsStore = StatsState & StatsActions;

// 创建统计 Store
const useStatsStore = create<StatsStore>((set) => ({
  // 初始状态
  statsData: null,
  loading: false,

  // 获取统计数据
  fetchStats: async () => {
    set({ loading: true });
    try {
      const statsData = await statsService.getStatsData();
      set({ statsData });
    } finally {
      set({ loading: false });
    }
  },
}));

export default useStatsStore;
