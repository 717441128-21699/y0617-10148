import { mockTerminology } from '../data/mockTerminology';
import type { LanguageCode, TermEntry } from '../types';

// 常见问候语翻译映射
const greetingTranslations: Record<string, Record<string, Record<string, string>>> = {
  'en-US': {
    'zh-CN': {
      'Hello': '您好',
      'Hi': '你好',
      'Thank you': '谢谢',
      'Thanks': '谢谢',
      'Goodbye': '再见',
      'Bye': '再见',
      'Yes': '是的',
      'No': '不',
      'Please': '请',
      'Sorry': '抱歉',
    },
  },
  'zh-CN': {
    'en-US': {
      '您好': 'Hello',
      '你好': 'Hi',
      '谢谢': 'Thank you',
      '再见': 'Goodbye',
      '是的': 'Yes',
      '不': 'No',
      '请': 'Please',
      '抱歉': 'Sorry',
    },
  },
  'ja-JP': {
    'zh-CN': {
      'すみません': '您好/抱歉',
      'ありがとう': '谢谢',
      'こんにちは': '你好',
      'はい': '是的',
      'いいえ': '不',
      'さようなら': '再见',
    },
  },
  'ko-KR': {
    'zh-CN': {
      '안녕하세요': '您好',
      '감사합니다': '谢谢',
      '네': '是的',
      '아니요': '不',
      '안녕히 가세요': '再见',
    },
  },
  'es-ES': {
    'zh-CN': {
      '¡Hola!': '您好！',
      'Hola': '你好',
      'Gracias': '谢谢',
      'Sí': '是的',
      'No': '不',
      'Adiós': '再见',
      'Por favor': '请',
      'Lo siento': '抱歉',
    },
  },
};

/**
 * 翻译服务（模拟）
 */
export const translationService = {
  /**
   * 异步模拟翻译文本
   * 使用术语库替换关键词，加上简单规则翻译
   * 延迟300-600ms模拟网络请求
   * @param text 待翻译文本
   * @param sourceLang 源语言
   * @param targetLang 目标语言
   * @returns 翻译后的文本
   */
  async translateText(
    text: string,
    sourceLang: LanguageCode,
    targetLang: LanguageCode,
  ): Promise<string> {
    // 模拟网络延迟
    const delay = Math.floor(Math.random() * 301) + 300;
    await new Promise((resolve) => setTimeout(resolve, delay));

    if (!text || text.trim() === '') {
      return '';
    }

    // 如果源语言和目标语言相同，直接返回原文
    if (sourceLang === targetLang) {
      return text;
    }

    let translated = text;

    // 第一步：使用术语库替换关键词
    const matchedTerms = mockTerminology.filter(
      (term: TermEntry) => term.sourceLanguage === sourceLang && term.targetLanguage === targetLang,
    );

    // 按术语长度降序排序，优先匹配长术语
    matchedTerms.sort((a, b) => b.sourceTerm.length - a.sourceTerm.length);

    for (const term of matchedTerms) {
      const regex = new RegExp(term.sourceTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
      translated = translated.replace(regex, term.targetTerm);
    }

    // 第二步：尝试常见问候语/简单句子翻译
    const langMap = greetingTranslations[sourceLang]?.[targetLang];
    if (langMap) {
      for (const [original, trans] of Object.entries(langMap)) {
        const regex = new RegExp(`\\b${original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
        translated = translated.replace(regex, trans);
      }
    }

    // 第三步：如果没有发生任何替换且不是问候语，加上翻译标记
    if (translated === text) {
      // 检查是否是简单句子，尝试给出合理翻译
      const simpleTranslations = trySimpleTranslation(text, sourceLang, targetLang);
      if (simpleTranslations) {
        translated = simpleTranslations;
      } else {
        translated = `[翻译]${text}`;
      }
    }

    return translated;
  },
};

/**
 * 尝试简单句子翻译
 * @param text 原文
 * @param sourceLang 源语言
 * @param targetLang 目标语言
 * @returns 翻译结果或null
 */
function trySimpleTranslation(
  text: string,
  sourceLang: LanguageCode,
  targetLang: LanguageCode,
): string | null {
  const trimmed = text.trim().toLowerCase();

  // 英语到中文的简单翻译规则
  if (sourceLang === 'en-US' && targetLang === 'zh-CN') {
    if (trimmed.includes('how are you')) return '你好吗？';
    if (trimmed.includes('what is this')) return '这是什么？';
    if (trimmed.includes('how much')) return '多少钱？';
    if (trimmed.includes('i want')) return '我想要';
    if (trimmed.includes('i need')) return '我需要';
    if (trimmed.includes('can you')) return '您能';
    if (trimmed.includes('do you have')) return '你们有';
    if (trimmed.includes('where is')) return '在哪里？';
    if (trimmed.includes('when will')) return '什么时候';
    if (trimmed.includes('help')) return '帮助';
  }

  // 中文到英语的简单翻译规则
  if (sourceLang === 'zh-CN' && targetLang === 'en-US') {
    if (trimmed.includes('你好吗')) return 'How are you?';
    if (trimmed.includes('这是什么')) return 'What is this?';
    if (trimmed.includes('多少钱')) return 'How much?';
    if (trimmed.includes('我想要')) return 'I want';
    if (trimmed.includes('我需要')) return 'I need';
    if (trimmed.includes('您能')) return 'Can you';
    if (trimmed.includes('你们有')) return 'Do you have';
    if (trimmed.includes('在哪里')) return 'Where is';
    if (trimmed.includes('什么时候')) return 'When will';
    if (trimmed.includes('帮助')) return 'help';
  }

  return null;
}

export default translationService;
