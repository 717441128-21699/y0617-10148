import type { LanguageCode } from '../types';

// 语言名称和国旗emoji映射常量
export const LANGUAGE_NAMES: Record<LanguageCode, { name: string; flag: string }> = {
  'zh-CN': { name: '简体中文', flag: '🇨🇳' },
  'en-US': { name: '英语（美国）', flag: '🇺🇸' },
  'ja-JP': { name: '日语', flag: '🇯🇵' },
  'ko-KR': { name: '韩语', flag: '🇰🇷' },
  'es-ES': { name: '西班牙语', flag: '🇪🇸' },
  'fr-FR': { name: '法语', flag: '🇫🇷' },
  'de-DE': { name: '德语', flag: '🇩🇪' },
  'ru-RU': { name: '俄语', flag: '🇷🇺' },
};

// 获取语言中文名
export function getLanguageName(code: LanguageCode): string {
  return LANGUAGE_NAMES[code].name;
}

// 获取国旗emoji
export function getLanguageFlag(code: LanguageCode): string {
  return LANGUAGE_NAMES[code].flag;
}

// 检查语言对是否在白名单中
export function isWhitelisted(
  source: LanguageCode,
  target: LanguageCode,
  whitelist: Array<{ source: LanguageCode; target: LanguageCode }>
): boolean {
  return whitelist.some(pair => pair.source === source && pair.target === target);
}
