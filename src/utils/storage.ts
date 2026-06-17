// LocalStorage 持久化工具对象
export const storage = {
  // 从 LocalStorage 获取数据，带泛型支持
  get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      if (item === null) {
        return defaultValue;
      }
      return JSON.parse(item) as T;
    } catch {
      return defaultValue;
    }
  },

  // 将数据保存到 LocalStorage
  set<T>(key: string, value: T): void {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
    } catch (error) {
      console.error('保存数据到 LocalStorage 失败:', error);
    }
  },

  // 从 LocalStorage 删除指定键的数据
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('从 LocalStorage 删除数据失败:', error);
    }
  },
};
