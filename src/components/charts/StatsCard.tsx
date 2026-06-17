import type { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../lib/utils';

// 统计卡片颜色类型
type StatsCardColor = 'primary' | 'accent' | 'warning' | 'danger';

// 统计数字卡片组件属性
interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: ReactNode;
  color?: StatsCardColor;
}

// 颜色配置映射
const colorConfig: Record<StatsCardColor, { gradient: string; iconBg: string; iconColor: string }> = {
  primary: {
    gradient: 'bg-gradient-to-r from-primary-500 to-primary-600',
    iconBg: 'bg-primary-50',
    iconColor: 'text-primary-600',
  },
  accent: {
    gradient: 'bg-gradient-to-r from-accent-500 to-accent-600',
    iconBg: 'bg-accent-50',
    iconColor: 'text-accent-600',
  },
  warning: {
    gradient: 'bg-gradient-to-r from-amber-500 to-orange-500',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
  danger: {
    gradient: 'bg-gradient-to-r from-red-500 to-rose-600',
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
  },
};

// 统计数字卡片组件
const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  change,
  icon,
  color = 'primary',
}) => {
  const config = colorConfig[color];
  const isPositive = change !== undefined && change >= 0;

  return (
    <div className="rounded-xl bg-white shadow-card hover:shadow-card-hover transition-shadow duration-200 overflow-hidden">
      {/* 顶部渐变装饰条 */}
      <div className={cn('h-1.5 w-full', config.gradient)} />

      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            {/* 标题 */}
            <p className="text-sm font-medium text-neutral-500 mb-2 truncate">
              {title}
            </p>

            {/* 数值 */}
            <p className="text-3xl font-bold text-neutral-900 tracking-tight">
              {value}
            </p>

            {/* 环比变化 */}
            {change !== undefined && (
              <div className="mt-2 flex items-center gap-1">
                {isPositive ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <span
                  className={cn(
                    'text-sm font-semibold',
                    isPositive ? 'text-green-600' : 'text-red-600'
                  )}
                >
                  {isPositive ? '+' : ''}
                  {change.toFixed(1)}%
                </span>
                <span className="text-sm text-neutral-400 ml-1">
                  较昨日
                </span>
              </div>
            )}
          </div>

          {/* 图标 */}
          <div
            className={cn(
              'flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center',
              config.iconBg,
              config.iconColor
            )}
          >
            {icon}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
