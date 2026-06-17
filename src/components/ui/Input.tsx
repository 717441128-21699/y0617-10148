import { InputHTMLAttributes, forwardRef, ReactNode } from 'react';
import { cn } from '@/lib/utils';

// 输入框组件属性
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

// 输入框组件
const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, leftIcon, rightIcon, disabled, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {/* 左侧图标 */}
        {leftIcon && (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
            {leftIcon}
          </div>
        )}

        {/* 输入框 */}
        <input
          ref={ref}
          disabled={disabled}
          className={cn(
            'flex h-10 w-full rounded-lg border border-neutral-200 bg-white',
            'px-3 py-2 text-sm text-neutral-800 placeholder:text-neutral-400',
            'transition-all duration-200',
            'focus:border-primary-500 focus:outline-none focus:shadow-glow',
            'disabled:cursor-not-allowed disabled:opacity-50',
            leftIcon && 'pl-10',
            rightIcon && 'pr-10',
            className
          )}
          {...props}
        />

        {/* 右侧图标 */}
        {rightIcon && (
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
