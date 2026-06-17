import { useLocation } from 'react-router-dom';
import { Bell, HelpCircle, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

// 路由标题映射
const routeTitles: Record<string, string> = {
  '/workbench': '客服工作台',
  '/terminology': '术语管理',
  '/analytics': '数据看板',
  '/archive': '历史归档',
  '/settings': '系统设置',
};

// 顶部标题栏组件
export default function Header() {
  const location = useLocation();

  // 获取当前页面标题
  const getPageTitle = () => {
    return routeTitles[location.pathname] || '多语言客服翻译系统';
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-6">
      {/* 左侧页面标题 */}
      <h2 className="text-lg font-semibold text-neutral-800">{getPageTitle()}</h2>

      {/* 右侧操作区 */}
      <div className="flex items-center gap-2">
        {/* 语言选择器 */}
        <button
          className={cn(
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm',
            'text-neutral-600 transition-colors hover:bg-neutral-100'
          )}
        >
          <Globe size={18} className="text-accent-500" />
          <span className="font-medium">中文（简体）</span>
        </button>

        {/* 通知铃铛图标 */}
        <button
          className={cn(
            'relative flex h-10 w-10 items-center justify-center rounded-lg',
            'text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700'
          )}
        >
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {/* 帮助图标 */}
        <button
          className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg',
            'text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700'
          )}
        >
          <HelpCircle size={20} />
        </button>
      </div>
    </header>
  );
}
