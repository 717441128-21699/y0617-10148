import { useEffect, useRef } from 'react';
import type { ChatMessage, QualityMark, LanguageCode } from '../../types';
import MessageBubble from './MessageBubble';

// 消息列表组件属性
interface MessageListProps {
  messages: ChatMessage[];
  onEditMessage?: (messageId: string, newTranslation: string) => void;
  onEditTranslation?: (messageId: string, newTranslation: string) => void;
  onMarkQuality?: (messageId: string, mark: QualityMark) => void;
  agentLanguage?: LanguageCode;
}

// 消息列表组件
export default function MessageList({
  messages,
  onEditMessage,
  onEditTranslation,
  onMarkQuality,
}: MessageListProps) {
  // 消息列表容器引用
  const containerRef = useRef<HTMLDivElement>(null);

  // 兼容 onEditMessage 和 onEditTranslation
  const handleEdit = onEditMessage ?? onEditTranslation;

  // 自动滚动到底部（messages 变化时）
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="h-full overflow-y-auto bg-neutral-50 px-6 py-4"
    >
      {messages.length === 0 ? (
        // 空状态
        <div className="flex h-full flex-col items-center justify-center">
          <div className="mb-3 text-5xl">💬</div>
          <p className="text-sm text-neutral-500">暂无消息</p>
        </div>
      ) : (
        // 消息列表
        <div className="space-y-4">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onEdit={handleEdit}
              onMarkQuality={onMarkQuality}
            />
          ))}
        </div>
      )}
    </div>
  );
}
