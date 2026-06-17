import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  Calendar,
  RefreshCw,
  Archive as ArchiveIcon,
  ChevronRight,
  User,
  Clock,
  Languages,
  MessageSquare,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import useConversationStore from '../store/useConversationStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import { LANGUAGE_NAMES, getLanguageName, getLanguageFlag } from '../utils/languageUtils';
import { formatDate, formatDuration } from '../utils/formatters';
import type { Conversation, LanguageCode, ConversationStatus, ChatMessage } from '../types';
import { cn } from '../lib/utils';

// 模拟客服列表
const MOCK_AGENTS = [
  { id: 'agent-001', name: '张伟' },
  { id: 'agent-002', name: '李娜' },
  { id: 'agent-003', name: '王芳' },
];

// 消息分组类型
type TimeGroup = 'today' | 'yesterday' | 'thisWeek' | 'earlier';

// 获取时间分组
function getTimeGroup(timestamp: number): TimeGroup {
  const now = new Date();
  const date = new Date(timestamp);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
  const startOfWeek = new Date(startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000);

  if (date >= startOfToday) return 'today';
  if (date >= startOfYesterday) return 'yesterday';
  if (date >= startOfWeek) return 'thisWeek';
  return 'earlier';
}

// 时间分组标签
const TIME_GROUP_LABELS: Record<TimeGroup, string> = {
  today: '今天',
  yesterday: '昨天',
  thisWeek: '本周',
  earlier: '更早',
};

// 只读消息气泡组件属性
interface ReadOnlyMessageBubbleProps {
  message: ChatMessage;
}

// 只读消息气泡组件（用于归档页面，不显示编辑按钮）
function ReadOnlyMessageBubble({ message }: ReadOnlyMessageBubbleProps) {
  const [expanded, setExpanded] = useState(false);
  const isCustomer = message.sender === 'customer';
  const displayTranslation = message.editedTranslation || message.translatedText;

  return (
    <div className={cn('flex', isCustomer ? 'justify-start' : 'justify-end')}>
      <div className={cn('relative max-w-[75%]', isCustomer ? 'mr-auto' : 'ml-auto')}>
        {/* 消息气泡主体 */}
        <div
          className={cn(
            'rounded-2xl px-4 py-3 shadow-card cursor-pointer',
            isCustomer
              ? 'rounded-tl-sm bg-white text-neutral-800'
              : 'gradient-accent rounded-tr-sm text-white'
          )}
          onClick={() => setExpanded(!expanded)}
        >
          {/* 原文区域 */}
          <div className={cn('text-sm', isCustomer ? 'text-neutral-600' : 'opacity-90')}>
            <p className="leading-relaxed">{message.originalText}</p>
          </div>

          {/* 分割线 */}
          <div className={cn('my-2 h-px', isCustomer ? 'bg-neutral-100' : 'bg-white/20')} />

          {/* 翻译区域 */}
          <div className="flex items-start gap-2">
            <p
              className={cn(
                'flex-1 text-sm leading-relaxed',
                isCustomer ? 'font-medium text-neutral-800' : 'font-medium'
              )}
            >
              {displayTranslation}
            </p>
            {message.editedTranslation && (
              <span className="mt-0.5 inline-flex flex-shrink-0 items-center rounded bg-accent-500/15 px-1.5 py-0.5 text-xs font-medium text-accent-600">
                已修正
              </span>
            )}
          </div>

          {/* 展开/收起指示 */}
          <div
            className={cn(
              'mt-2 flex items-center justify-end gap-1',
              isCustomer ? 'text-neutral-400' : 'text-white/60'
            )}
          >
            <span className="text-xs">
              {expanded ? '收起详情' : '查看详情'}
            </span>
            {expanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </div>

          {/* 展开详情区域 */}
          {expanded && (
            <div
              className={cn(
                'mt-3 rounded-lg p-3 space-y-2',
                isCustomer ? 'bg-neutral-50' : 'bg-white/10'
              )}
            >
              <div className="flex items-center justify-between text-xs">
                <span className={isCustomer ? 'text-neutral-500' : 'text-white/60'}>
                  源语言
                </span>
                <span className={isCustomer ? 'text-neutral-700' : 'text-white/80'}>
                  {getLanguageFlag(message.sourceLanguage)} {getLanguageName(message.sourceLanguage)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className={isCustomer ? 'text-neutral-500' : 'text-white/60'}>
                  目标语言
                </span>
                <span className={isCustomer ? 'text-neutral-700' : 'text-white/80'}>
                  {getLanguageFlag(message.targetLanguage)} {getLanguageName(message.targetLanguage)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className={isCustomer ? 'text-neutral-500' : 'text-white/60'}>
                  发送时间
                </span>
                <span className={isCustomer ? 'text-neutral-700' : 'text-white/80'}>
                  {formatDate(message.timestamp)}
                </span>
              </div>
              {message.editedTranslation && (
                <div
                  className={cn(
                    'mt-2 pt-2 border-t',
                    isCustomer ? 'border-neutral-200' : 'border-white/20'
                  )}
                >
                  <div className="text-xs mb-1"
                    style={{ color: isCustomer ? undefined : 'rgba(255,255,255,0.6)' }}
                  >
                    原始翻译：
                  </div>
                  <div className="text-xs"
                    style={{
                      color: isCustomer ? undefined : 'rgba(255,255,255,0.7)',
                      textDecoration: 'line-through',
                    }}
                  >
                    {message.translatedText}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 消息底部：时间 */}
          <div
            className={cn(
              'mt-2 flex items-center justify-end gap-2',
              isCustomer ? 'text-neutral-400' : 'text-white/60'
            )}
          >
            <span className="text-xs">{formatDate(message.timestamp)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// 只读消息列表组件属性
interface ReadOnlyMessageListProps {
  messages: ChatMessage[];
}

// 只读消息列表组件
function ReadOnlyMessageList({ messages }: ReadOnlyMessageListProps) {
  return (
    <div className="h-full overflow-y-auto bg-neutral-50 px-6 py-4">
      {messages.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center">
          <div className="mb-3 text-5xl">💬</div>
          <p className="text-sm text-neutral-500">暂无消息</p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((message) => (
            <ReadOnlyMessageBubble key={message.id} message={message} />
          ))}
        </div>
      )}
    </div>
  );
}

// 历史对话归档页面组件
export default function Archive() {
  // ==================== 状态管理 ====================
  // 从 store 获取数据
  const { conversations, fetchConversations, setCurrentConversation, currentConversationId, currentConversation } =
    useConversationStore();

  // 搜索关键词
  const [searchQuery, setSearchQuery] = useState('');
  // 语言筛选
  const [languageFilter, setLanguageFilter] = useState<LanguageCode | 'all'>('all');
  // 客服筛选
  const [agentFilter, setAgentFilter] = useState<string>('all');
  // 开始日期
  const [startDate, setStartDate] = useState('');
  // 结束日期
  const [endDate, setEndDate] = useState('');
  // 状态筛选
  const [statusFilter, setStatusFilter] = useState<ConversationStatus | 'all'>('all');

  // ==================== 副作用 ====================
  // 组件挂载时获取会话数据
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // ==================== 计算属性 ====================
  // 过滤后的会话列表
  const filteredConversations = useMemo(() => {
    return conversations.filter((conv) => {
      // 关键词搜索（搜索消息内容和客户名）
      const matchesSearch =
        searchQuery === '' ||
        conv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.messages.some(
          (msg) =>
            msg.originalText.toLowerCase().includes(searchQuery.toLowerCase()) ||
            msg.translatedText.toLowerCase().includes(searchQuery.toLowerCase())
        );

      // 语言筛选
      const matchesLanguage =
        languageFilter === 'all' ||
        conv.customerLanguage === languageFilter ||
        conv.agentLanguage === languageFilter;

      // 客服筛选
      const matchesAgent = agentFilter === 'all' || conv.agentId === agentFilter;

      // 状态筛选
      const matchesStatus = statusFilter === 'all' || conv.status === statusFilter;

      // 时间范围筛选
      const startTime = startDate ? new Date(startDate).getTime() : null;
      const endTime = endDate ? new Date(endDate).getTime() + 24 * 60 * 60 * 1000 : null;
      const matchesDateRange =
        (!startTime || conv.startTime >= startTime) &&
        (!endTime || conv.startTime <= endTime);

      return matchesSearch && matchesLanguage && matchesAgent && matchesStatus && matchesDateRange;
    });
  }, [conversations, searchQuery, languageFilter, agentFilter, statusFilter, startDate, endDate]);

  // 按时间分组的会话列表
  const groupedConversations = useMemo(() => {
    const groups: Record<TimeGroup, Conversation[]> = {
      today: [],
      yesterday: [],
      thisWeek: [],
      earlier: [],
    };

    // 按时间倒序排序
    const sorted = [...filteredConversations].sort((a, b) => b.startTime - a.startTime);

    sorted.forEach((conv) => {
      const group = getTimeGroup(conv.startTime);
      groups[group].push(conv);
    });

    return groups;
  }, [filteredConversations]);

  // 计算会话持续时间
  const getConversationDuration = (conv: Conversation) => {
    const end = conv.endTime || Date.now();
    const seconds = Math.floor((end - conv.startTime) / 1000);
    return formatDuration(seconds);
  };

  // ==================== 事件处理 ====================
  // 重置筛选条件
  const handleResetFilters = () => {
    setSearchQuery('');
    setLanguageFilter('all');
    setAgentFilter('all');
    setStartDate('');
    setEndDate('');
    setStatusFilter('all');
  };

  // ==================== 渲染 ====================
  return (
    <div
      className="flex w-full flex-col bg-neutral-50 animate-fade-in"
      style={{ height: 'calc(100vh - 64px)' }}
    >
      {/* 顶部筛选栏 */}
      <Card padding="md" shadow={false} className="m-4 flex-shrink-0">
        <div className="flex items-center gap-2 mb-4">
          <ArchiveIcon className="h-5 w-5 text-accent-600" />
          <h1 className="text-lg font-semibold text-neutral-800">历史对话归档</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* 搜索框 */}
          <div className="lg:col-span-2">
            <Input
              placeholder="搜索消息内容或客户名..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          {/* 语言筛选 */}
          <div className="relative">
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value as LanguageCode | 'all')}
              className="appearance-none h-10 w-full rounded-lg border border-neutral-200 bg-white pl-3 pr-10 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="all">全部语言</option>
              {Object.entries(LANGUAGE_NAMES).map(([code, info]) => (
                <option key={code} value={code}>
                  {info.flag} {info.name}
                </option>
              ))}
            </select>
            <Filter className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          </div>

          {/* 客服筛选 */}
          <div className="relative">
            <select
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              className="appearance-none h-10 w-full rounded-lg border border-neutral-200 bg-white pl-3 pr-10 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="all">全部客服</option>
              {MOCK_AGENTS.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
            <User className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          </div>

          {/* 状态筛选 */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ConversationStatus | 'all')}
              className="appearance-none h-10 w-full rounded-lg border border-neutral-200 bg-white pl-3 pr-10 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="all">全部状态</option>
              <option value="active">活跃</option>
              <option value="closed">已关闭</option>
            </select>
            <Filter className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          </div>

          {/* 重置筛选按钮 */}
          <Button variant="secondary" onClick={handleResetFilters} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            重置
          </Button>
        </div>

        {/* 时间范围选择 */}
        <div className="mt-3 flex items-center gap-3">
          <Calendar className="h-4 w-4 text-neutral-400 flex-shrink-0" />
          <span className="text-sm text-neutral-500 flex-shrink-0">时间范围：</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-10 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
          <span className="text-sm text-neutral-400">至</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-10 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </div>
      </Card>

      {/* 主体内容：两栏布局 */}
      <div className="flex-1 flex min-h-0 px-4 pb-4 gap-4">
        {/* 左侧：会话列表（按时间分组） */}
        <div
          className="flex-shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-white"
          style={{ width: '320px' }}
        >
          <div className="h-full overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <ArchiveIcon className="h-12 w-12 text-neutral-300 mb-3" />
                <p className="text-sm text-neutral-500">暂无匹配的历史会话</p>
              </div>
            ) : (
              <div className="p-2">
                {(Object.entries(groupedConversations) as Array<[TimeGroup, Conversation[]]>).map(
                  ([group, convs]) =>
                    convs.length > 0 && (
                      <div key={group} className="mb-3">
                        {/* 时间分组标题 */}
                        <div className="sticky top-0 z-10 bg-white px-2 py-1.5">
                          <span className="text-xs font-medium text-neutral-500">
                            {TIME_GROUP_LABELS[group]}
                          </span>
                        </div>

                        {/* 该组的会话列表 */}
                        <ul className="space-y-1">
                          {convs.map((conv) => {
                            const isActive = currentConversationId === conv.id;
                            return (
                              <li
                                key={conv.id}
                                onClick={() => setCurrentConversation(conv.id)}
                                className={cn(
                                  'relative cursor-pointer rounded-lg px-3 py-2.5 transition-colors',
                                  isActive
                                    ? 'bg-primary-50 border border-primary-200'
                                    : 'hover:bg-neutral-50 border border-transparent'
                                )}
                              >
                                {/* 选中状态左侧竖条 */}
                                {isActive && (
                                  <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r bg-accent-500" />
                                )}

                                <div className="flex gap-2.5">
                                  {/* 客户头像 */}
                                  <div className="relative flex-shrink-0">
                                    <img
                                      src={conv.customerAvatar}
                                      alt={conv.customerName}
                                      className="h-10 w-10 rounded-full object-cover"
                                    />
                                    {conv.status === 'active' && (
                                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                                    )}
                                  </div>

                                  {/* 会话信息 */}
                                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="truncate text-sm font-medium text-neutral-800">
                                        {conv.customerName}
                                      </span>
                                      <Badge
                                        variant={conv.status === 'active' ? 'success' : 'default'}
                                        className="flex-shrink-0"
                                      >
                                        {conv.status === 'active' ? '活跃' : '已关闭'}
                                      </Badge>
                                    </div>

                                    <div className="mt-1 flex items-center gap-2">
                                      <span className="inline-flex items-center gap-0.5 text-xs text-neutral-500">
                                        {getLanguageFlag(conv.customerLanguage)}
                                      </span>
                                      <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                                        <MessageSquare className="h-3 w-3" />
                                        {conv.messages.length}
                                      </span>
                                      <span className="inline-flex items-center gap-1 text-xs text-neutral-500">
                                        <Clock className="h-3 w-3" />
                                        {getConversationDuration(conv)}
                                      </span>
                                    </div>
                                  </div>

                                  <ChevronRight
                                    className={cn(
                                      'flex-shrink-0 h-4 w-4 self-center',
                                      isActive ? 'text-accent-600' : 'text-neutral-300'
                                    )}
                                  />
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )
                )}
              </div>
            )}
          </div>
        </div>

        {/* 右侧：选中会话详情 */}
        <div className="flex-1 flex flex-col min-w-0 rounded-xl border border-neutral-200 bg-white overflow-hidden">
          {currentConversation ? (
            <>
              {/* 会话基本信息卡片 */}
              <div className="flex-shrink-0 border-b border-neutral-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={currentConversation.customerAvatar}
                        alt={currentConversation.customerName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${
                          currentConversation.status === 'active'
                            ? 'bg-green-500'
                            : 'bg-neutral-400'
                        }`}
                      />
                    </div>

                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-900">
                          {currentConversation.customerName}
                        </span>
                        <Badge
                          variant={currentConversation.status === 'active' ? 'success' : 'default'}
                        >
                          {currentConversation.status === 'active' ? '活跃中' : '已关闭'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-neutral-500 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Languages className="w-3 h-3" />
                          {getLanguageFlag(currentConversation.customerLanguage)}
                          {getLanguageName(currentConversation.customerLanguage)}
                          {' ⇄ '}
                          {getLanguageFlag(currentConversation.agentLanguage)}
                          {getLanguageName(currentConversation.agentLanguage)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-right">
                      <div className="text-xs text-neutral-500">开始时间</div>
                      <div className="font-medium text-neutral-700">
                        {formatDate(currentConversation.startTime)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-neutral-500">消息数</div>
                      <div className="font-medium text-neutral-700">
                        {currentConversation.messages.length}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-neutral-500">持续时长</div>
                      <div className="font-medium text-neutral-700">
                        {getConversationDuration(currentConversation)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-neutral-500">客服</div>
                      <div className="font-medium text-neutral-700">
                        {MOCK_AGENTS.find((a) => a.id === currentConversation.agentId)?.name ||
                          currentConversation.agentName}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 只读消息列表 */}
              <div className="flex-1 overflow-hidden">
                <ReadOnlyMessageList messages={currentConversation.messages} />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center mb-5">
                <ArchiveIcon className="w-10 h-10 text-neutral-400" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-2">
                选择一个历史会话查看详情
              </h3>
              <p className="text-sm text-neutral-500 max-w-xs">
                从左侧会话列表中选择一个已归档的会话，即可查看完整的对话记录和翻译详情
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
