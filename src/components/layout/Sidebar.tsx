import { NavLink } from 'react-router-dom';
import {
  MessageSquare,
  BookOpen,
  BarChart3,
  Archive,
  Settings,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// 左侧导航栏组件
export default function Sidebar() {
  // 导航菜单配置
  const menuItems = [
    { path: '/workbench', icon: MessageSquare, label: '客服工作台' },
    { path: '/terminology', icon: BookOpen, label: '术语管理' },
    { path: '/analytics', icon: BarChart3, label: '数据看板' },
    { path: '/archive', icon: Archive, label: '历史归档' },
    { path: '/settings', icon: Settings, label: '系统设置' },
  ];

  return (
    <aside className="gradient-primary flex h-screen w-64 flex-col text-white">
      {/* 顶部 Logo 区 */}
      <div className="border-b border-white/10 px-6 py-6">
        <h1 className="text-2xl font-bold tracking-wide">LinguaLink</h1>
        <p className="mt-1 text-sm text-white/60">多语言客服翻译系统</p>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-accent-500 text-white shadow-lg shadow-accent-500/30'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                )
              }
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* 底部客服信息 */}
      <div className="border-t border-white/10 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
            <User size={20} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">张客服</p>
            <span className="text-xs text-accent-300">在线客服</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
