import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

// 标签变体类型
type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

// 标签组件属性
interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

// 标签组件
const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    // 变体样式
    const variantStyles: Record<BadgeVariant, string> = {
      default: 'bg-neutral-100 text-neutral-700',
      success: 'bg-green-50 text-green-700 border border-green-200',
      warning: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
      danger: 'bg-red-50 text-red-700 border border-red-200',
      info: 'bg-blue-50 text-blue-700 border border-blue-200',
    };

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium',
          variantStyles[variant],
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export default Badge;
