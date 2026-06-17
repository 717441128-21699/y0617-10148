import { create } from 'zustand';
import type { SystemConfig, LanguageCode } from '../types';
import { storage } from '../utils/storage';

// 配置存储键名
const CONFIG_STORAGE_KEY = 'translation-assistant-config';

// 默认配置
const defaultConfig: SystemConfig = {
  // 客服母语，默认为中文
  agentNativeLanguage: 'zh-CN',
  // 是否自动应用修正
  autoApplyCorrections: true,
  // 白名单语言对（中英双语客服免翻译）
  whitelistPairs: [{ source: 'zh-CN', target: 'en-US' }],
};

// 从 LocalStorage 加载配置
const loadConfig = (): SystemConfig => {
  return storage.get<SystemConfig>(CONFIG_STORAGE_KEY, defaultConfig);
};

// 保存配置到 LocalStorage
const saveConfig = (config: SystemConfig): void => {
  storage.set<SystemConfig>(CONFIG_STORAGE_KEY, config);
};

// 配置状态接口
interface ConfigState {
  // 系统配置
  config: SystemConfig;
}

// 配置操作接口
interface ConfigActions {
  // 更新配置
  updateConfig: (partial: Partial<SystemConfig>) => void;
  // 添加白名单语言对
  addWhitelistPair: (source: LanguageCode, target: LanguageCode) => void;
  // 移除白名单语言对
  removeWhitelistPair: (source: LanguageCode, target: LanguageCode) => void;
}

// 配置 Store 类型
type ConfigStore = ConfigState & ConfigActions;

// 创建配置 Store
const useConfigStore = create<ConfigStore>((set, get) => ({
  // 初始状态（从 LocalStorage 加载）
  config: loadConfig(),

  // 更新配置
  updateConfig: (partial) => {
    const newConfig = { ...get().config, ...partial };
    saveConfig(newConfig);
    set({ config: newConfig });
  },

  // 添加白名单语言对
  addWhitelistPair: (source, target) => {
    const { config } = get();
    // 检查是否已存在相同的语言对
    const exists = config.whitelistPairs.some(
      pair => pair.source === source && pair.target === target
    );
    if (!exists) {
      const newConfig = {
        ...config,
        whitelistPairs: [...config.whitelistPairs, { source, target }],
      };
      saveConfig(newConfig);
      set({ config: newConfig });
    }
  },

  // 移除白名单语言对
  removeWhitelistPair: (source, target) => {
    const { config } = get();
    const newConfig = {
      ...config,
      whitelistPairs: config.whitelistPairs.filter(
        pair => !(pair.source === source && pair.target === target)
      ),
    };
    saveConfig(newConfig);
    set({ config: newConfig });
  },
}));

export default useConfigStore;
