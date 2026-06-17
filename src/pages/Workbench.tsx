import { useEffect, useState, useMemo } from 'react';
import { User, Clock, Languages, X, ChevronRight, ChevronLeft, Info, MessageSquare, Timer, Edit3 } from 'lucide-react';
import useConversationStore from '../store/useConversationStore';
import useTerminologyStore from '../store/useTerminologyStore';
import useConfigStore from '../store/useConfigStore';
import ConversationList from '../components/chat/ConversationList';
import MessageList from '../components/chat/MessageList';
import Composer from '../components/chat/Composer';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { getLanguageName, getLanguageFlag } from '../utils/languageUtils';
import { formatDuration } from '../utils/formatters';
import type { ChatMessage, QualityMark, TermEntry } from '../types';

// 客服工作台页面组件
export default function Workbench() {
  // ==================== 状态管理 ====================
  // 会话 store
  const {
    conversations,
    currentConversationId,
    currentConversation,
    activeConversations,
    setCurrentConversation,
    sendMessage,
    markMessageQuality,
    editMessageTranslation,
    closeConversation,
    fetchConversations,
  } = useConversationStore();

  // 术语 store
  const { terms, fetchTerms } = useTerminologyStore();

  // 配置 store
  const { config } = useConfigStore();

  // 右侧面板折叠状态
  const [panelCollapsed, setPanelCollapsed] = useState(false);

  // 会话时长（实时更新）
  const [sessionDuration, setSessionDuration] = useState(0);

  // ==================== 副作用 ====================
  // 组件挂载时获取会话和术语数据
  useEffect(() => {
    fetchConversations();
    fetchTerms();
  }, [fetchConversations, fetchTerms]);

  // 默认选中第一个活跃会话
  useEffect(() => {
    if (!currentConversationId && activeConversations.length > 0) {
      setCurrentConversation(activeConversations[0].id);
    }
  }, [activeConversations, currentConversationId, setCurrentConversation]);

  // 实时更新会话时长
  useEffect(() => {
    if (!currentConversation || currentConversation.status !== 'active') {
      setSessionDuration(0);
      return;
    }

    const updateDuration = () => {
      const seconds = Math.floor((Date.now() - currentConversation.startTime) / 1000);
      setSessionDuration(seconds);
    };

    updateDuration();
    const timer = setInterval(updateDuration, 1000);
    return () => clearInterval(timer);
  }, [currentConversation]);

  // ==================== 计算属性 ====================
  // 过滤当前会话语言对的术语
  const filteredTerms = useMemo<TermEntry[]>(() => {
    if (!currentConversation) return [];
    return terms.filter(
      (term) =>
        (term.sourceLanguage === currentConversation.customerLanguage &&
          term.targetLanguage === currentConversation.agentLanguage) ||
        (term.sourceLanguage === currentConversation.agentLanguage &&
          term.targetLanguage === currentConversation.customerLanguage)
    );
  }, [terms, currentConversation]);

  // 计算翻译统计数据
  const translationStats = useMemo(() => {
    if (!currentConversation) {
      return { messageCount: 0, avgResponseTime: 0, correctionCount: 0 };
    }

    const messages = currentConversation.messages;
    const agentMessages = messages.filter((msg) => msg.sender === 'agent');
    const correctionCount = agentMessages.filter((msg) => msg.editedTranslation).length;

    // 计算平均响应时间
    let totalResponseTime = 0;
    let responseCount = 0;
    for (let i = 1; i < messages.length; i++) {
      if (messages[i].sender === 'agent' && messages[i - 1].sender === 'customer') {
        totalResponseTime += Math.floor((messages[i].timestamp - messages[i - 1].timestamp) / 1000);
        responseCount++;
      }
    }
    const avgResponseTime = responseCount > 0 ? Math.floor(totalResponseTime / responseCount) : 0;

    return {
      messageCount: messages.length,
      avgResponseTime,
      correctionCount,
    };
  }, [currentConversation]);

  // 模拟客户地区（根据语言推断）
  const customerRegion = useMemo(() => {
    if (!currentConversation) return '';
    const regionMap: Record<string, string> = {
      'en-US': '美国',
      'ja-JP': '日本',
      'ko-KR': '韩国',
      'es-ES': '西班牙',
      'fr-FR': '法国',
      'de-DE': '德国',
      'ru-RU': '俄罗斯',
      'zh-CN': '中国',
    };
    return regionMap[currentConversation.customerLanguage] || '未知';
  }, [currentConversation]);

  // 计算历史会话次数（模拟数据）
  const historicalSessionCount = useMemo(() => {
    if (!currentConversation) return 0;
    // 模拟：根据客户ID统计该客户的已关闭会话数
    return conversations.filter(
      (conv) => conv.customerId === currentConversation.customerId && conv.status === 'closed'
    ).length;
  }, [currentConversation, conversations]);

  // ==================== 事件处理 ====================
  // 处理发送消息（从 Composer 组件接收已翻译的文本）
  const handleSendMessage = async (originalText: string, translatedText: string) => {
    if (!currentConversation || !originalText.trim() || !translatedText.trim()) return;

    const messageData: Omit<ChatMessage, 'id' | 'conversationId' | 'timestamp'> = {
      sender: 'agent',
      sourceLanguage: config.agentNativeLanguage,
      targetLanguage: currentConversation.customerLanguage,
      originalText,
      translatedText,
    };

    await sendMessage(currentConversation.id, messageData);
  };

  // 处理标记消息质量
  const handleMarkQuality = async (messageId: string, qualityMark: QualityMark) => {
    if (!currentConversation) return;
    await markMessageQuality(currentConversation.id, messageId, qualityMark);
  };

  // 处理编辑消息翻译
  const handleEditTranslation = async (messageId: string, editedTranslation: string) => {
    if (!currentConversation) return;
    await editMessageTranslation(currentConversation.id, messageId, editedTranslation);
  };

  // 处理关闭会话
  const handleCloseConversation = async () => {
    if (!currentConversation) return;
    await closeConversation(currentConversation.id);
    // 关闭后选中下一个活跃会话
    const remainingActive = activeConversations.filter((conv) => conv.id !== currentConversation.id);
    if (remainingActive.length > 0) {
      setCurrentConversation(remainingActive[0].id);
    } else {
      setCurrentConversation(null);
    }
  };

  // ==================== 渲染 ====================
  return (
    <div
      className="flex w-full bg-neutral-50 animate-fade-in"
      style={{ height: 'calc(100vh - 64px)' }}
    >
      {/* ==================== 左侧：会话列表 ==================== */}
      <div
        className="flex-shrink-0 border-r border-neutral-200 bg-white overflow-hidden transition-all duration-300"
        style={{ width: '280px' }}
      >
        <ConversationList
          conversations={conversations}
          currentId={currentConversationId}
          onSelect={setCurrentConversation}
        />
      </div>

      {/* ==================== 中间：消息区域 ==================== */}
      <div className="flex-1 flex flex-col min-w-0 bg-neutral-50">
        {currentConversation ? (
          <>
            {/* 会话标题栏 */}
            <div className="flex-shrink-0 h-16 px-5 flex items-center justify-between bg-white border-b border-neutral-200">
              <div className="flex items-center gap-3">
                {/* 客户头像 */}
                <div className="relative">
                  <img
                    src={currentConversation.customerAvatar}
                    alt={currentConversation.customerName}
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                  />
                  {/* 在线状态指示器 */}
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                      currentConversation.status === 'active'
                        ? 'bg-green-500 animate-pulse'
                        : 'bg-neutral-400'
                    }`}
                  />
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-neutral-900">
                      {currentConversation.customerName}
                    </span>
                    {/* 语言标签 */}
                    <Badge variant="info" className="flex items-center gap-1">
                      <Languages className="w-3 h-3" />
                      {getLanguageFlag(currentConversation.customerLanguage)}
                      {getLanguageName(currentConversation.customerLanguage)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-neutral-500 mt-0.5">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {customerRegion}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {currentConversation.status === 'active'
                        ? formatDuration(sessionDuration)
                        : '已结束'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 关闭会话按钮 */}
              {currentConversation.status === 'active' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCloseConversation}
                  className="text-neutral-500 hover:text-red-600 hover:bg-red-50"
                >
                  <X className="w-4 h-4" />
                  关闭会话
                </Button>
              )}
            </div>

            {/* 消息列表 */}
            <div className="flex-1 overflow-hidden">
              <MessageList
                messages={currentConversation.messages}
                onMarkQuality={handleMarkQuality}
                onEditMessage={handleEditTranslation}
              />
            </div>

            {/* 回复编辑器 */}
            <div className="flex-shrink-0 border-t border-neutral-200 bg-white">
              <Composer
                onSend={handleSendMessage}
                customerLanguage={currentConversation.customerLanguage}
                agentLanguage={config.agentNativeLanguage}
              />
            </div>
          </>
        ) : (
          /* 空状态 */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center mb-5">
              <MessageSquare className="w-10 h-10 text-neutral-400" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-700 mb-2">
              请选择一个会话开始工作
            </h3>
            <p className="text-sm text-neutral-500 max-w-xs">
              从左侧会话列表中选择一个活跃会话，即可开始与客户沟通并提供翻译辅助
            </p>
          </div>
        )}
      </div>

      {/* ==================== 右侧：会话信息面板 ==================== */}
      <div
        className={`flex-shrink-0 border-l border-neutral-200 bg-white transition-all duration-300 ease-in-out overflow-hidden ${
          panelCollapsed ? 'w-0' : ''
        }`}
        style={{ width: panelCollapsed ? '0px' : '300px' }}
      >
        <div className="h-full flex flex-col" style={{ width: '300px' }}>
          {/* 面板头部 */}
          <div className="flex-shrink-0 h-16 px-4 flex items-center justify-between border-b border-neutral-200">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-neutral-600" />
              <span className="font-semibold text-neutral-800">会话信息</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPanelCollapsed(true)}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {currentConversation && (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 animate-slide-in-right">
              {/* 客户信息卡片 */}
              <Card padding="md" shadow={false} className="border border-neutral-200">
                <h4 className="text-sm font-semibold text-neutral-800 mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-accent-600" />
                  客户信息
                </h4>
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={currentConversation.customerAvatar}
                    alt={currentConversation.customerName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-medium text-neutral-900">
                      {currentConversation.customerName}
                    </div>
                    <div className="text-xs text-neutral-500 flex items-center gap-1">
                      {getLanguageFlag(currentConversation.customerLanguage)}
                      {getLanguageName(currentConversation.customerLanguage)}
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">地区</span>
                    <span className="text-neutral-800">{customerRegion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">历史会话</span>
                    <span className="text-neutral-800">{historicalSessionCount} 次</span>
                  </div>
                </div>
              </Card>

              {/* 术语快捷参考 */}
              <Card padding="md" shadow={false} className="border border-neutral-200">
                <h4 className="text-sm font-semibold text-neutral-800 mb-3 flex items-center gap-2">
                  <Languages className="w-4 h-4 text-accent-600" />
                  术语快捷参考
                </h4>
                {filteredTerms.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {filteredTerms.slice(0, 10).map((term) => (
                      <div
                        key={term.id}
                        className="p-2 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-colors cursor-pointer"
                      >
                        <div className="text-sm font-medium text-neutral-800">
                          {term.sourceTerm}
                        </div>
                        <div className="text-xs text-accent-700 mt-0.5">
                          → {term.targetTerm}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-neutral-500 text-center py-4">
                    暂无相关术语
                  </div>
                )}
              </Card>

              {/* 翻译统计 */}
              <Card padding="md" shadow={false} className="border border-neutral-200">
                <h4 className="text-sm font-semibold text-neutral-800 mb-3 flex items-center gap-2">
                  <Timer className="w-4 h-4 text-accent-600" />
                  翻译统计
                </h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-50">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-neutral-500" />
                      <span className="text-sm text-neutral-600">消息总数</span>
                    </div>
                    <span className="font-semibold text-neutral-800">
                      {translationStats.messageCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-50">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-neutral-500" />
                      <span className="text-sm text-neutral-600">平均响应</span>
                    </div>
                    <span className="font-semibold text-neutral-800">
                      {formatDuration(translationStats.avgResponseTime)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-neutral-50">
                    <div className="flex items-center gap-2">
                      <Edit3 className="w-4 h-4 text-neutral-500" />
                      <span className="text-sm text-neutral-600">修正次数</span>
                    </div>
                    <span
                      className={`font-semibold ${
                        translationStats.correctionCount > 0
                          ? 'text-yellow-600'
                          : 'text-green-600'
                      }`}
                    >
                      {translationStats.correctionCount}
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* 右侧面板折叠时的展开按钮 */}
      {panelCollapsed && (
        <div className="flex-shrink-0 flex items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPanelCollapsed(false)}
            className="h-16 w-6 rounded-none border-l border-neutral-200 bg-white hover:bg-neutral-50 px-0"
          >
            <ChevronLeft className="w-4 h-4 text-neutral-500" />
          </Button>
        </div>
      )}
    </div>
  );
}
