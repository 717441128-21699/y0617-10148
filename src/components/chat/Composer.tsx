import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Loader2, Sparkles, ArrowRight } from 'lucide-react';
import type { LanguageCode } from '../../types';
import { getLanguageFlag, getLanguageName } from '../../utils/languageUtils';
import { translationService } from '../../services/translationService';
import useConfigStore from '../../store/useConfigStore';
import Button from '../ui/Button';
import { cn } from '../../lib/utils';

// 回复编辑器组件属性（兼容多种调用方式）
interface ComposerProps {
  onSend: ((originalText: string, translatedText: string) => void) | ((text: string) => void);
  customerLanguage?: LanguageCode;
  targetLanguage?: LanguageCode;
  agentLanguage?: LanguageCode;
  disabled?: boolean;
}

// 防抖工具函数
function debounce<T extends (...args: unknown[]) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return ((...args: unknown[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

// 回复编辑器组件
export default function Composer({
  onSend,
  customerLanguage,
  targetLanguage,
  agentLanguage: agentLanguageProp,
  disabled = false,
}: ComposerProps) {
  // 从 store 获取客服母语（如果 props 未提供）
  const configAgentLanguage = useConfigStore((state) => state.config.agentNativeLanguage);
  const agentLanguage = agentLanguageProp ?? configAgentLanguage;

  // 客户语言（兼容 customerLanguage 和 targetLanguage）
  const resolvedCustomerLanguage = customerLanguage ?? targetLanguage;

  // 客服母语输入文本
  const [originalText, setOriginalText] = useState('');
  // 翻译文本（可手动修改）
  const [translatedText, setTranslatedText] = useState('');
  // 是否正在翻译
  const [isTranslating, setIsTranslating] = useState(false);
  // 是否手动修改过翻译
  const [isTranslationEdited, setIsTranslationEdited] = useState(false);
  // textarea 引用
  const originalTextareaRef = useRef<HTMLTextAreaElement>(null);

  // 防抖翻译函数
  const debouncedTranslate = useCallback(
    debounce(async (text: string) => {
      if (!text.trim() || !resolvedCustomerLanguage) {
        setTranslatedText('');
        setIsTranslating(false);
        return;
      }

      setIsTranslating(true);
      try {
        const result = await translationService.translateText(
          text,
          agentLanguage,
          resolvedCustomerLanguage
        );
        if (!isTranslationEdited) {
          setTranslatedText(result);
        }
      } finally {
        setIsTranslating(false);
      }
    }, 500),
    [agentLanguage, resolvedCustomerLanguage, isTranslationEdited]
  );

  // 监听原文变化，触发防抖翻译
  useEffect(() => {
    if (!isTranslationEdited && resolvedCustomerLanguage) {
      setIsTranslating(true);
      debouncedTranslate(originalText);
    }
  }, [originalText, debouncedTranslate, isTranslationEdited, resolvedCustomerLanguage]);

  // 手动修改翻译文本
  const handleTranslatedTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTranslatedText(e.target.value);
    setIsTranslationEdited(true);
  };

  // 发送消息
  const handleSend = () => {
    if (!originalText.trim() || disabled) return;

    // 兼容两种 onSend 签名
    if (onSend.length === 1) {
      (onSend as (text: string) => void)(originalText.trim());
    } else {
      const finalTranslated = translatedText.trim() || originalText.trim();
      (onSend as (originalText: string, translatedText: string) => void)(
        originalText.trim(),
        finalTranslated
      );
    }

    // 清空输入
    setOriginalText('');
    setTranslatedText('');
    setIsTranslationEdited(false);
  };

  // 键盘事件处理
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter 发送
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
    // Enter 换行（默认行为，不需要特殊处理）
  };

  // 是否可以发送
  const canSend = originalText.trim().length > 0 && !disabled;

  // 快捷插入常用语
  const handleQuickInsert = (text: string) => {
    if (disabled) return;
    setOriginalText((prev) => (prev ? prev + ' ' + text : text));
    setIsTranslationEdited(false);
    originalTextareaRef.current?.focus();
  };

  // 常用快捷语
  const quickPhrases = ['您好，请问有什么可以帮您？', '感谢您的咨询！', '请稍等，我帮您查询一下。'];

  return (
    <div className="border-t border-neutral-200 bg-white p-4">
      {/* 双栏输入区域 */}
      <div className="flex gap-4">
        {/* 左侧：客服母语输入区 */}
        <div className="flex flex-1 flex-col">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-sm">{getLanguageFlag(agentLanguage)}</span>
            <span className="text-sm font-medium text-neutral-700">
              {getLanguageName(agentLanguage)}
            </span>
            <span className="text-xs text-neutral-400">（客服母语）</span>
          </div>
          <textarea
            ref={originalTextareaRef}
            value={originalText}
            onChange={(e) => {
              setOriginalText(e.target.value);
              setIsTranslationEdited(false);
            }}
            onKeyDown={handleKeyDown}
            placeholder="请输入消息，Enter 换行，Ctrl+Enter 发送..."
            disabled={disabled}
            className={cn(
              'h-28 w-full resize-none rounded-lg border px-3 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:shadow-glow',
              disabled
                ? 'cursor-not-allowed bg-neutral-100 text-neutral-500'
                : 'border-neutral-200 bg-neutral-50 text-neutral-800 focus:border-primary-500 focus:bg-white'
            )}
          />
        </div>

        {/* 中间：翻译方向指示 */}
        {resolvedCustomerLanguage && (
          <div className="flex flex-col items-center justify-center">
            <div className="flex flex-col items-center gap-1 rounded-full bg-neutral-100 p-2">
              <span className="text-lg">{getLanguageFlag(agentLanguage)}</span>
              <ArrowRight className="h-4 w-4 text-neutral-400" />
              <span className="text-lg">{getLanguageFlag(resolvedCustomerLanguage)}</span>
            </div>
          </div>
        )}

        {/* 右侧：翻译预览区（可编辑） */}
        {resolvedCustomerLanguage && (
          <div className="flex flex-1 flex-col">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-sm">{getLanguageFlag(resolvedCustomerLanguage)}</span>
              <span className="text-sm font-medium text-neutral-700">
                {getLanguageName(resolvedCustomerLanguage)}
              </span>
              <span className="text-xs text-neutral-400">（翻译预览，可编辑）</span>
              {isTranslating && (
                <span className="inline-flex items-center gap-1 text-xs text-accent-600">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  翻译中...
                </span>
              )}
              {isTranslationEdited && !isTranslating && (
                <span className="inline-flex items-center gap-1 rounded bg-accent-500/10 px-1.5 py-0.5 text-xs font-medium text-accent-600">
                  <Sparkles className="h-3 w-3" />
                  已手动调整
                </span>
              )}
            </div>
            <textarea
              value={translatedText}
              onChange={handleTranslatedTextChange}
              onKeyDown={handleKeyDown}
              placeholder="翻译结果将显示在这里，您也可以手动编辑..."
              disabled={disabled}
              className={cn(
                'h-28 w-full resize-none rounded-lg border px-3 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:shadow-glow',
                disabled
                  ? 'cursor-not-allowed bg-neutral-100 text-neutral-500'
                  : isTranslating
                  ? 'border-accent-200 bg-accent-50/50 text-neutral-600 focus:border-accent-500'
                  : 'border-neutral-200 bg-white text-neutral-800 focus:border-accent-500'
              )}
            />
          </div>
        )}
      </div>

      {/* 底部工具栏 */}
      <div className="mt-3 flex items-center justify-between">
        {/* 左侧：快捷标记按钮 */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-500">快捷插入：</span>
          {quickPhrases.map((phrase, index) => (
            <button
              key={index}
              onClick={() => handleQuickInsert(phrase)}
              disabled={disabled}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs transition-colors',
                disabled
                  ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700'
              )}
            >
              {phrase.length > 10 ? phrase.slice(0, 10) + '...' : phrase}
            </button>
          ))}
        </div>

        {/* 右侧：语言对指示和发送按钮 */}
        <div className="flex items-center gap-3">
          {resolvedCustomerLanguage && (
            <div className="flex items-center gap-1.5 text-xs text-neutral-500">
              <span>{getLanguageFlag(agentLanguage)}</span>
              <ArrowRight className="h-3 w-3" />
              <span>{getLanguageFlag(resolvedCustomerLanguage)}</span>
            </div>
          )}
          <Button
            variant="primary"
            size="md"
            onClick={handleSend}
            disabled={!canSend}
            className="gap-1.5"
          >
            <Send className="h-4 w-4" />
            发送
          </Button>
        </div>
      </div>
    </div>
  );
}
