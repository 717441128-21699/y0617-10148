import { useState } from 'react';
import {
  Settings as SettingsIcon,
  Globe,
  ListChecks,
  Bell,
  Info,
  Plus,
  Trash2,
  Save,
} from 'lucide-react';
import useConfigStore from '../store/useConfigStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { LANGUAGE_NAMES, getLanguageName, getLanguageFlag } from '../utils/languageUtils';
import type { LanguageCode } from '../types';
import { cn } from '../lib/utils';

// Toggle 开关组件属性
interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

// 自定义 Toggle 开关组件
function Toggle({ checked, onChange, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2',
        checked ? 'bg-accent-500' : 'bg-neutral-300',
        disabled && 'cursor-not-allowed opacity-50'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
          checked ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  );
}

// 系统配置页面组件
export default function Settings() {
  // ==================== 状态管理 ====================
  // 从 store 获取配置
  const { config, updateConfig, addWhitelistPair, removeWhitelistPair } = useConfigStore();

  // 通知设置（本地状态，可后续扩展到 store）
  const [notifications, setNotifications] = useState({
    newMessage: true,
    qualityAlert: true,
    soundAlert: false,
  });

  // 新增白名单对的源语言和目标语言
  const [newSourceLang, setNewSourceLang] = useState<LanguageCode>('zh-CN');
  const [newTargetLang, setNewTargetLang] = useState<LanguageCode>('en-US');

  // 保存成功提示
  const [showSaveToast, setShowSaveToast] = useState(false);

  // ==================== 计算属性 ====================
  // 检查新增的语言对是否已存在
  const pairExists = config.whitelistPairs.some(
    (pair) => pair.source === newSourceLang && pair.target === newTargetLang
  );

  // ==================== 事件处理 ====================
  // 处理客服母语变更
  const handleNativeLanguageChange = (lang: LanguageCode) => {
    updateConfig({ agentNativeLanguage: lang });
  };

  // 处理自动应用修正开关变更
  const handleAutoApplyChange = (checked: boolean) => {
    updateConfig({ autoApplyCorrections: checked });
  };

  // 处理添加白名单对
  const handleAddWhitelistPair = () => {
    if (!pairExists && newSourceLang !== newTargetLang) {
      addWhitelistPair(newSourceLang, newTargetLang);
    }
  };

  // 处理移除白名单对
  const handleRemoveWhitelistPair = (source: LanguageCode, target: LanguageCode) => {
    removeWhitelistPair(source, target);
  };

  // 处理通知设置变更
  const handleNotificationChange = (key: keyof typeof notifications, checked: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: checked }));
  };

  // 模拟保存全部设置
  const handleSaveAll = () => {
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 2000);
  };

  // ==================== 渲染 ====================
  return (
    <div className="min-h-full bg-neutral-50 p-6 animate-fade-in">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-accent text-white">
              <SettingsIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-neutral-900">系统设置</h1>
              <p className="text-sm text-neutral-500">自定义您的翻译助手偏好</p>
            </div>
          </div>
          <Button onClick={handleSaveAll} className="gap-2">
            <Save className="h-4 w-4" />
            保存设置
          </Button>
        </div>

        {/* 区块1：语言偏好设置 */}
        <Card padding="lg" shadow className="animate-slide-up">
          <div className="flex items-center gap-2 mb-5">
            <Globe className="h-5 w-5 text-accent-600" />
            <h2 className="text-lg font-semibold text-neutral-800">语言偏好</h2>
          </div>

          <div className="space-y-5">
            {/* 客服母语选择 */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <label className="block text-sm font-medium text-neutral-700 mb-1">
                  客服母语
                </label>
                <p className="text-xs text-neutral-500">设置您的默认工作语言</p>
              </div>
              <div className="relative">
                <select
                  value={config.agentNativeLanguage}
                  onChange={(e) => handleNativeLanguageChange(e.target.value as LanguageCode)}
                  className="appearance-none h-10 rounded-lg border border-neutral-200 bg-white pl-3 pr-10 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 min-w-[180px]"
                >
                  {Object.entries(LANGUAGE_NAMES).map(([code, info]) => (
                    <option key={code} value={code}>
                      {info.flag} {info.name}
                    </option>
                  ))}
                </select>
                <Globe className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>

            {/* 自动应用修正开关 */}
            <div className="flex items-center justify-between py-2">
              <div className="flex-1">
                <div className="text-sm font-medium text-neutral-700">自动应用修正</div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  开启后人工修正内容会自动更新到术语映射表
                </p>
              </div>
              <Toggle
                checked={config.autoApplyCorrections}
                onChange={handleAutoApplyChange}
              />
            </div>
          </div>
        </Card>

        {/* 区块2：免翻译白名单 */}
        <Card padding="lg" shadow className="animate-slide-up animation-delay-75">
          <div className="flex items-center gap-2 mb-3">
            <ListChecks className="h-5 w-5 text-accent-600" />
            <h2 className="text-lg font-semibold text-neutral-800">免翻译语言对白名单</h2>
          </div>
          <p className="text-sm text-neutral-500 mb-5">
            配置的语言对将不经过翻译引擎，直接显示原文（适用于双语客服）
          </p>

          <div className="space-y-4">
            {/* 已有白名单列表 */}
            <div className="space-y-2">
              {config.whitelistPairs.length === 0 ? (
                <div className="rounded-lg border border-dashed border-neutral-200 py-6 text-center text-sm text-neutral-400">
                  暂无白名单语言对
                </div>
              ) : (
                config.whitelistPairs.map((pair, index) => (
                  <div
                    key={`${pair.source}-${pair.target}-${index}`}
                    className="flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="info" className="gap-1">
                        <span>{getLanguageFlag(pair.source)}</span>
                        {getLanguageName(pair.source)}
                      </Badge>
                      <span className="text-neutral-400">⇄</span>
                      <Badge variant="info" className="gap-1">
                        <span>{getLanguageFlag(pair.target)}</span>
                        {getLanguageName(pair.target)}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveWhitelistPair(pair.source, pair.target)}
                      className="h-8 w-8 p-0 text-neutral-400 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>

            {/* 添加新白名单对 */}
            <div className="flex items-end gap-3 pt-3 border-t border-neutral-100">
              <div className="flex-1">
                <label className="block text-xs font-medium text-neutral-500 mb-1">
                  源语言
                </label>
                <select
                  value={newSourceLang}
                  onChange={(e) => setNewSourceLang(e.target.value as LanguageCode)}
                  className="appearance-none h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                >
                  {Object.entries(LANGUAGE_NAMES).map(([code, info]) => (
                    <option key={code} value={code}>
                      {info.flag} {info.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-neutral-400 pb-2">⇄</div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-neutral-500 mb-1">
                  目标语言
                </label>
                <select
                  value={newTargetLang}
                  onChange={(e) => setNewTargetLang(e.target.value as LanguageCode)}
                  className="appearance-none h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                >
                  {Object.entries(LANGUAGE_NAMES).map(([code, info]) => (
                    <option key={code} value={code}>
                      {info.flag} {info.name}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                onClick={handleAddWhitelistPair}
                disabled={pairExists || newSourceLang === newTargetLang}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                添加
              </Button>
            </div>
            {pairExists && (
              <p className="text-xs text-yellow-600">该语言对已存在于白名单中</p>
            )}
            {newSourceLang === newTargetLang && !pairExists && (
              <p className="text-xs text-neutral-500">源语言和目标语言不能相同</p>
            )}
          </div>
        </Card>

        {/* 区块3：通知设置 */}
        <Card padding="lg" shadow className="animate-slide-up animation-delay-100">
          <div className="flex items-center gap-2 mb-5">
            <Bell className="h-5 w-5 text-accent-600" />
            <h2 className="text-lg font-semibold text-neutral-800">通知设置</h2>
          </div>

          <div className="space-y-4">
            {/* 新消息通知 */}
            <div className="flex items-center justify-between py-2">
              <div>
                <div className="text-sm font-medium text-neutral-700">新消息通知</div>
                <p className="text-xs text-neutral-500 mt-0.5">收到新客户消息时提醒</p>
              </div>
              <Toggle
                checked={notifications.newMessage}
                onChange={(v) => handleNotificationChange('newMessage', v)}
              />
            </div>

            {/* 翻译质量提醒 */}
            <div className="flex items-center justify-between py-2">
              <div>
                <div className="text-sm font-medium text-neutral-700">翻译质量提醒</div>
                <p className="text-xs text-neutral-500 mt-0.5">修正率大于30%时提醒您关注翻译质量</p>
              </div>
              <Toggle
                checked={notifications.qualityAlert}
                onChange={(v) => handleNotificationChange('qualityAlert', v)}
              />
            </div>

            {/* 声音提醒 */}
            <div className="flex items-center justify-between py-2">
              <div>
                <div className="text-sm font-medium text-neutral-700">声音提醒</div>
                <p className="text-xs text-neutral-500 mt-0.5">收到通知时播放提示音</p>
              </div>
              <Toggle
                checked={notifications.soundAlert}
                onChange={(v) => handleNotificationChange('soundAlert', v)}
              />
            </div>
          </div>
        </Card>

        {/* 区块4：关于系统 */}
        <Card padding="lg" shadow className="animate-slide-up animation-delay-150">
          <div className="flex items-center gap-2 mb-5">
            <Info className="h-5 w-5 text-accent-600" />
            <h2 className="text-lg font-semibold text-neutral-800">关于系统</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-lg bg-gradient-to-r from-accent-50 to-primary-50 p-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl gradient-accent text-white text-2xl font-bold">
                L
              </div>
              <div>
                <div className="text-xl font-bold text-neutral-900">LinguaLink</div>
                <div className="text-sm text-neutral-500">智能翻译客服工作台</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg border border-neutral-200 p-4">
                <div className="text-xs text-neutral-500 mb-1">版本号</div>
                <div className="font-medium text-neutral-800">v1.0.0</div>
              </div>
              <div className="rounded-lg border border-neutral-200 p-4">
                <div className="text-xs text-neutral-500 mb-1">发布日期</div>
                <div className="font-medium text-neutral-800">2025-01-15</div>
              </div>
              <div className="rounded-lg border border-neutral-200 p-4">
                <div className="text-xs text-neutral-500 mb-1">技术支持</div>
                <div className="font-medium text-neutral-800">support@lingualink.com</div>
              </div>
              <div className="rounded-lg border border-neutral-200 p-4">
                <div className="text-xs text-neutral-500 mb-1">官方网站</div>
                <div className="font-medium text-accent-600">www.lingualink.com</div>
              </div>
            </div>

            <p className="text-xs text-neutral-400 text-center pt-2">
              © 2025 LinguaLink. All rights reserved.
            </p>
          </div>
        </Card>
      </div>

      {/* 保存成功提示 */}
      {showSaveToast && (
        <div className="fixed bottom-6 right-6 rounded-lg bg-neutral-900 text-white px-4 py-3 shadow-lg animate-slide-up">
          <div className="flex items-center gap-2">
            <Save className="h-4 w-4 text-green-400" />
            <span className="text-sm">设置已保存</span>
          </div>
        </div>
      )}
    </div>
  );
}
