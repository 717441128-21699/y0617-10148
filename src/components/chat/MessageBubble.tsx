import { useState } from 'react';
import {
  Pencil,
  ThumbsUp,
  AlertTriangle,
  Check,
  X,
  Languages,
} from 'lucide-react';
import type { ChatMessage, QualityMark } from '../../types';
import { formatTime } from '../../utils/formatters';
import { cn } from '../../lib/utils';

// 消息气泡组件属性
interface MessageBubbleProps {
  message: ChatMessage;
  onEdit?: (messageId: string, newTranslation: string) => void;
  onMarkQuality?: (messageId: string, mark: QualityMark) => void;
}

// 消息气泡组件
export default function MessageBubble({
  message,
  onEdit,
  onMarkQuality,
}: MessageBubbleProps) {
  // 是否显示工具栏（hover时显示）
  const [showToolbar, setShowToolbar] = useState(false);
  // 是否处于编辑模式
  const [isEditing, setIsEditing] = useState(false);
  // 编辑中的翻译文本
  const [editValue, setEditValue] = useState('');

  const isCustomer = message.sender === 'customer';
  // 显示的翻译内容：有editedTranslation则显示修正后的，否则显示翻译
  const displayTranslation = message.editedTranslation || message.translatedText;

  // 开始编辑
  const handleStartEdit = () => {
    setEditValue(displayTranslation);
    setIsEditing(true);
  };

  // 确认编辑
  const handleConfirmEdit = () => {
    if (onEdit && editValue.trim()) {
      onEdit(message.id, editValue.trim());
    }
    setIsEditing(false);
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  // 标记质量
  const handleMarkQuality = (mark: QualityMark) => {
    if (onMarkQuality) {
      onMarkQuality(message.id, mark);
    }
  };

  return (
    <div
      className={cn(
        'group flex',
        isCustomer ? 'justify-start' : 'justify-end'
      )}
      onMouseEnter={() => setShowToolbar(true)}
      onMouseLeave={() => setShowToolbar(false)}
    >
      <div
        className={cn(
          'relative max-w-[75%]',
          isCustomer ? 'mr-auto' : 'ml-auto'
        )}
      >
        {/* 消息气泡主体 */}
        <div
          className={cn(
            'rounded-2xl px-4 py-3 shadow-card',
            isCustomer
              ? 'rounded-tl-sm bg-white text-neutral-800'
              : 'gradient-accent rounded-tr-sm text-white'
          )}
        >
          {/* 原文区域 */}
          <div
            className={cn(
              'text-sm',
              isCustomer ? 'text-neutral-600' : 'opacity-90'
            )}
          >
            <p className="leading-relaxed">
              {isCustomer ? message.originalText : message.originalText}
            </p>
          </div>

          {/* 分割线 */}
          <div
            className={cn(
              'my-2 h-px',
              isCustomer ? 'bg-neutral-100' : 'bg-white/20'
            )}
          />

          {/* 翻译区域 */}
          <div>
            {isEditing ? (
              // 编辑模式
              <div>
                <textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className={cn(
                    'w-full resize-none rounded-lg border px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2',
                    isCustomer
                      ? 'border-neutral-200 bg-white text-neutral-800 focus:ring-primary-400'
                      : 'border-white/30 bg-white/10 text-white focus:ring-white/50'
                  )}
                  rows={3}
                  autoFocus
                />
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    onClick={handleCancelEdit}
                    className={cn(
                      'inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs',
                      isCustomer
                        ? 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    )}
                  >
                    <X className="h-3.5 w-3.5" />
                    取消
                  </button>
                  <button
                    onClick={handleConfirmEdit}
                    className={cn(
                      'inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-xs',
                      isCustomer
                        ? 'bg-accent-500 text-white hover:bg-accent-600'
                        : 'bg-white text-accent-600 hover:bg-white/90'
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                    确认
                  </button>
                </div>
              </div>
            ) : (
              // 展示模式
              <div className="flex items-start gap-2">
                <p
                  className={cn(
                    'flex-1 text-sm leading-relaxed',
                    isCustomer ? 'font-medium text-neutral-800' : 'font-medium'
                  )}
                >
                  {displayTranslation}
                </p>
                {/* 已修正标签 */}
                {message.editedTranslation && (
                  <span className="mt-0.5 inline-flex flex-shrink-0 items-center rounded bg-accent-500/15 px-1.5 py-0.5 text-xs font-medium text-accent-600">
                    已修正
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 消息底部：时间和质量标记 */}
          <div
            className={cn(
              'mt-2 flex items-center justify-end gap-2',
              isCustomer ? 'text-neutral-400' : 'text-white/60'
            )}
          >
            {/* 质量标记 */}
            {message.qualityMark === 'high_quality' && (
              <span className="inline-flex items-center gap-0.5 text-xs text-green-600">
                <Check className="h-3.5 w-3.5" />
                高质量
              </span>
            )}
            {message.qualityMark === 'needs_improvement' && (
              <span className="inline-flex items-center gap-0.5 text-xs text-orange-600">
                <AlertTriangle className="h-3.5 w-3.5" />
                需改进
              </span>
            )}
            {/* 时间 */}
            <span className="text-xs">
              {formatTime(message.timestamp)}
            </span>
          </div>
        </div>

        {/* 悬浮工具栏 */}
        {!isEditing && showToolbar && (
          <div
            className={cn(
              'absolute top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-lg bg-white p-1 shadow-card-hover',
              isCustomer ? '-right-1 translate-x-full' : '-left-1 -translate-x-full'
            )}
          >
            <button
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
              title="翻译"
            >
              <Languages className="h-4 w-4" />
            </button>
            <button
              onClick={handleStartEdit}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
              title="编辑翻译"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleMarkQuality('high_quality')}
              className={cn(
                'inline-flex h-7 w-7 items-center justify-center rounded-md',
                message.qualityMark === 'high_quality'
                  ? 'bg-green-50 text-green-600'
                  : 'text-neutral-500 hover:bg-green-50 hover:text-green-600'
              )}
              title="标记高质量"
            >
              <ThumbsUp className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleMarkQuality('needs_improvement')}
              className={cn(
                'inline-flex h-7 w-7 items-center justify-center rounded-md',
                message.qualityMark === 'needs_improvement'
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-neutral-500 hover:bg-orange-50 hover:text-orange-600'
              )}
              title="标记需改进"
            >
              <AlertTriangle className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
