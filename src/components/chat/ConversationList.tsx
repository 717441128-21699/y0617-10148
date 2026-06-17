import { useState, useMemo } from 'react';
import { Search, Globe } from 'lucide-react';
import type { Conversation, LanguageCode } from '../../types';
import { getLanguageName, getLanguageFlag, LANGUAGE_NAMES } from '../../utils/languageUtils';
import { formatTime } from '../../utils/formatters';
import Input from '../ui/Input';
import { cn } from '../../lib/utils';
import useConversationStore from '../../store/useConversationStore';

// 会话列表组件属性
interface ConversationListProps {
  conversations?: Conversation[];
  currentId?: string | null;
  onSelect?: (id: string) => void;
  filterLang?: LanguageCode;
}

// 模拟未读会话ID（模拟2个会话有未读消息）
const UNREAD_CONVERSATION_IDS = ['conv-001', 'conv-003'];

// 会话列表组件
export default function ConversationList({
  conversations: conversationsProp,
  currentId: currentIdProp,
  onSelect: onSelectProp,
  filterLang,
}: ConversationListProps) {
  // 从 store 获取数据（如果 props 未提供）
  const storeConversations = useConversationStore((state) => state.conversations);
  const storeCurrentId = useConversationStore((state) => state.currentConversationId);
  const storeSetCurrent = useConversationStore((state) => state.setCurrentConversation);

  const conversations = conversationsProp ?? storeConversations;
  const currentId = currentIdProp ?? storeCurrentId;
  const onSelect = onSelectProp ?? storeSetCurrent;

  // 搜索关键词
  const [searchQuery, setSearchQuery] = useState('');
  // 语言筛选
  const [languageFilter, setLanguageFilter] = useState<LanguageCode | 'all'>(filterLang || 'all');

  // 过滤后的会话列表
  const filteredConversations = useMemo(() => {
    return conversations.filter((conv) => {
      // 语言筛选
      const matchesLanguage =
        languageFilter === 'all' || conv.customerLanguage === languageFilter;

      // 搜索筛选（按客户名搜索）
      const matchesSearch = conv.customerName
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      return matchesLanguage && matchesSearch;
    });
  }, [conversations, searchQuery, languageFilter]);

  // 获取最后一条消息
  const getLastMessage = (conv: Conversation) => {
    if (conv.messages.length === 0) return '';
    const lastMsg = conv.messages[conv.messages.length - 1];
    const preview =
      lastMsg.sender === 'customer' ? lastMsg.translatedText : lastMsg.originalText;
    return preview.length > 50 ? preview.slice(0, 50) + '...' : preview;
  };

  // 获取最后一条消息的时间
  const getLastMessageTime = (conv: Conversation) => {
    if (conv.messages.length === 0) return '';
    return formatTime(conv.messages[conv.messages.length - 1].timestamp);
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* 顶部搜索和筛选区域 */}
      <div className="space-y-3 border-b border-neutral-200 p-4">
        {/* 搜索框 */}
        <Input
          placeholder="搜索会话..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
        />

        {/* 语言筛选下拉 */}
        <div className="relative">
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value as LanguageCode | 'all')}
            className="flex h-10 w-full items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:shadow-glow"
          >
            <option value="all">全部语言</option>
            {Object.entries(LANGUAGE_NAMES).map(([code, info]) => (
              <option key={code} value={code}>
                {info.flag} {info.name}
              </option>
            ))}
          </select>
          <Globe className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        </div>
      </div>

      {/* 会话列表 */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          // 空状态
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <div className="mb-3 text-4xl">💬</div>
            <p className="text-sm text-neutral-500">暂无会话</p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {filteredConversations.map((conv) => {
              const isActive = currentId === conv.id;
              const isUnread = UNREAD_CONVERSATION_IDS.includes(conv.id);
              const isOnline = conv.status === 'active';

              return (
                <li
                  key={conv.id}
                  onClick={() => onSelect(conv.id)}
                  className={cn(
                    'relative cursor-pointer px-4 py-3 transition-colors',
                    isActive
                      ? 'bg-primary-50'
                      : 'hover:bg-neutral-50'
                  )}
                >
                  {/* 选中状态左侧竖条 */}
                  {isActive && (
                    <div className="absolute left-0 top-0 h-full w-1 rounded-r bg-accent-500" />
                  )}

                  <div className="flex gap-3">
                    {/* 客户头像和在线状态 */}
                    <div className="relative flex-shrink-0">
                      <img
                        src={conv.customerAvatar}
                        alt={conv.customerName}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                      {/* 在线状态指示器 */}
                      {isOnline && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />
                      )}
                      {/* 未读红点 */}
                      {isUnread && (
                        <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-red-500 ring-2 ring-white" />
                      )}
                    </div>

                    {/* 会话信息 */}
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                      <div className="flex items-center justify-between gap-2">
                        {/* 客户名 */}
                        <span
                          className={cn(
                            'truncate text-sm font-medium',
                            isUnread ? 'text-neutral-900' : 'text-neutral-800'
                          )}
                        >
                          {conv.customerName}
                        </span>
                        {/* 时间 */}
                        <span className="flex-shrink-0 text-xs text-neutral-400">
                          {getLastMessageTime(conv)}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center justify-between gap-2">
                        {/* 语言标签 */}
                        <span className="inline-flex flex-shrink-0 items-center gap-1 rounded bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-600">
                          <span>{getLanguageFlag(conv.customerLanguage)}</span>
                          <span>{getLanguageName(conv.customerLanguage)}</span>
                        </span>
                      </div>

                      {/* 最后消息预览 */}
                      <p
                        className={cn(
                          'mt-1 truncate text-xs',
                          isUnread ? 'font-medium text-neutral-700' : 'text-neutral-500'
                        )}
                      >
                        {getLastMessage(conv)}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
