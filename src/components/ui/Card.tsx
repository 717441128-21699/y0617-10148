import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

// 内边距类型
type CardPadding = 'none' | 'sm' | 'md' | 'lg';

// 卡片组件属性
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  shadow?: boolean;
}

// 卡片组件
const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, padding = 'md', shadow = true, children, ...props }, ref) => {
    // 内边距样式
    const paddingStyles: Record<CardPadding, string> = {
      none: '',
      sm: 'p-3',
      md: 'p-5',
      lg: 'p-8',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl bg-white transition-shadow duration-200',
          shadow && 'shadow-card hover:shadow-card-hover',
          paddingStyles[padding],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
