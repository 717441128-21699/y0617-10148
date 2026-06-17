import { useEffect, useMemo } from 'react';
import {
  MessageSquare,
  Edit3,
  Clock,
  ThumbsUp,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
} from 'lucide-react';
import useStatsStore from '../store/useStatsStore';
import ServiceVolumePieChart from '../components/charts/ServiceVolumePieChart';
import CorrectionRateChart from '../components/charts/CorrectionRateChart';
import ResponseTimeBarChart from '../components/charts/ResponseTimeBarChart';
import StatsCard from '../components/charts/StatsCard';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { getLanguageName } from '../utils/languageUtils';
import type { LanguagePairStats, LanguageSupportSuggestion } from '../types';
import { formatNumber } from '../utils/formatters';

// 骨架屏卡片组件
function SkeletonStatsCard() {
  return (
    <div className="rounded-xl bg-white shadow-card overflow-hidden animate-pulse">
      <div className="h-1.5 w-full bg-neutral-200" />
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0 space-y-3">
            <div className="h-4 w-24 bg-neutral-200 rounded" />
            <div className="h-8 w-32 bg-neutral-200 rounded" />
            <div className="h-4 w-20 bg-neutral-200 rounded" />
          </div>
          <div className="w-14 h-14 rounded-xl bg-neutral-200" />
        </div>
      </div>
    </div>
  );
}

// 骨架屏图表组件
function SkeletonChart() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-5 w-32 bg-neutral-200 rounded" />
      <div className="h-[300px] bg-neutral-100 rounded-lg" />
    </div>
  );
}

// 骨架屏建议卡片
function SkeletonSuggestionCard() {
  return (
    <div className="rounded-xl bg-white shadow-card p-5 animate-pulse space-y-3">
      <div className="flex items-center justify-between">
        <div className="h-5 w-40 bg-neutral-200 rounded" />
        <div className="h-6 w-16 bg-neutral-200 rounded" />
      </div>
      <div className="h-4 w-24 bg-neutral-200 rounded" />
      <div className="h-4 w-full bg-neutral-200 rounded" />
      <div className="h-4 w-3/4 bg-neutral-200 rounded" />
      <div className="h-8 w-24 bg-neutral-200 rounded" />
    </div>
  );
}

// 各语言对修正率对比表格组件
function CorrectionRateComparisonTable({ data }: { data: LanguagePairStats[] }) {
  // 格式化语言对显示名称
  const formatPairName = (source: string, target: string) => {
    return `${getLanguageName(source as any)} → ${getLanguageName(target as any)}`;
  };

  // 判断是否需要标红预警（修正率>30%或ko-KR）
  const isWarning = (item: LanguagePairStats) => {
    return item.correctionRate > 0.3 || item.sourceLanguage === 'ko-KR';
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-neutral-200">
            <th className="text-left py-3 px-4 text-sm font-medium text-neutral-500">
              语言对
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-neutral-500">
              修正率
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-neutral-500">
              状态
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => {
            const warning = isWarning(item);
            return (
              <tr
                key={`${item.sourceLanguage}-${item.targetLanguage}`}
                className={`border-b border-neutral-100 last:border-b-0 ${
                  warning ? 'bg-red-50/50' : ''
                }`}
              >
                <td className="py-3 px-4 text-sm text-neutral-700">
                  {formatPairName(item.sourceLanguage, item.targetLanguage)}
                </td>
                <td
                  className={`py-3 px-4 text-sm text-right font-semibold ${
                    warning ? 'text-red-600' : 'text-neutral-900'
                  }`}
                >
                  {(item.correctionRate * 100).toFixed(1)}%
                </td>
                <td className="py-3 px-4 text-right">
                  {warning ? (
                    <Badge variant="danger">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      预警
                    </Badge>
                  ) : (
                    <Badge variant="success">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      正常
                    </Badge>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// 语言支持建议卡片组件
function SuggestionCard({ suggestion }: { suggestion: LanguageSupportSuggestion }) {
  // 格式化语言对显示名称
  const formatPairName = (source: string, target: string) => {
    return `${getLanguageName(source as any)} → ${getLanguageName(target as any)}`;
  };

  const { needsAttention, sourceLanguage, targetLanguage, correctionRate, suggestion: text } =
    suggestion;

  return (
    <Card
      className={`relative overflow-hidden border-l-4 ${
        needsAttention ? 'border-l-red-500' : 'border-l-green-500'
      }`}
    >
      <div className="flex flex-col gap-3">
        {/* 头部：语言对和状态标签 */}
        <div className="flex items-center justify-between">
          <h4 className="text-base font-semibold text-neutral-900">
            {formatPairName(sourceLanguage, targetLanguage)}
          </h4>
          {needsAttention ? (
            <Badge variant="danger">
              <AlertTriangle className="w-3 h-3 mr-1" />
              需关注
            </Badge>
          ) : (
            <Badge variant="success">
              <CheckCircle className="w-3 h-3 mr-1" />
              正常
            </Badge>
          )}
        </div>

        {/* 修正率 */}
        <p className="text-sm text-neutral-500">
          修正率：
          <span
            className={`font-semibold ml-1 ${
              needsAttention ? 'text-red-600' : 'text-green-600'
            }`}
          >
            {(correctionRate * 100).toFixed(1)}%
          </span>
        </p>

        {/* 建议文字 */}
        <p className="text-sm text-neutral-600 leading-relaxed">{text}</p>

        {/* 查看详情按钮 */}
        <div className="flex justify-end mt-1">
          <Button variant="ghost" size="sm">
            查看详情
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

// 运营数据看板页面
export default function Analytics() {
  // 从 store 获取数据和方法
  const { statsData, loading, fetchStats } = useStatsStore();

  // 组件挂载时获取统计数据
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // 计算顶部统计卡片数据
  const statsSummary = useMemo(() => {
    if (!statsData) {
      return {
        totalConversations: 0,
        avgCorrectionRate: 0,
        avgResponseTime: 0,
        highQualityRate: 0,
        conversationChange: 0,
      };
    }

    const { languagePairStats, dailyTrends } = statsData;

    // 总会话数
    const totalConversations = languagePairStats.reduce(
      (sum, item) => sum + item.conversationCount,
      0
    );

    // 平均修正率
    const avgCorrectionRate =
      languagePairStats.reduce((sum, item) => sum + item.correctionRate, 0) /
      languagePairStats.length;

    // 平均响应时长
    const avgResponseTime =
      languagePairStats.reduce((sum, item) => sum + item.averageResponseTime, 0) /
      languagePairStats.length;

    // 高质量翻译占比
    const totalHighQuality = languagePairStats.reduce(
      (sum, item) => sum + item.highQualityCount,
      0
    );
    const totalMessages = languagePairStats.reduce(
      (sum, item) => sum + item.messageCount,
      0
    );
    const highQualityRate = totalMessages > 0 ? totalHighQuality / totalMessages : 0;

    // 会话数环比变化（取最近两天对比）
    let conversationChange = 0;
    if (dailyTrends.length >= 2) {
      const today = dailyTrends[dailyTrends.length - 1].conversationCount;
      const yesterday = dailyTrends[dailyTrends.length - 2].conversationCount;
      conversationChange = yesterday > 0 ? ((today - yesterday) / yesterday) * 100 : 0;
    }

    return {
      totalConversations,
      avgCorrectionRate,
      avgResponseTime,
      highQualityRate,
      conversationChange,
    };
  }, [statsData]);

  return (
    <div className="space-y-6 p-6">
      {/* 顶部标题区 */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-neutral-900">运营数据看板</h1>
        <p className="text-sm text-neutral-500">实时监控多语言客服服务质量</p>
      </div>

      {/* 第一行：统计卡片 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading
          ? // 加载状态显示骨架屏
            Array.from({ length: 4 }).map((_, i) => <SkeletonStatsCard key={i} />)
          : // 实际统计数据
            [
              {
                title: '总会话数',
                value: formatNumber(statsSummary.totalConversations),
                change: statsSummary.conversationChange,
                icon: <MessageSquare className="w-7 h-7" />,
                color: 'primary' as const,
              },
              {
                title: '平均修正率',
                value: `${(statsSummary.avgCorrectionRate * 100).toFixed(1)}%`,
                icon: <Edit3 className="w-7 h-7" />,
                color: 'accent' as const,
              },
              {
                title: '平均响应时长',
                value: `${Math.round(statsSummary.avgResponseTime)}秒`,
                icon: <Clock className="w-7 h-7" />,
                color: 'warning' as const,
              },
              {
                title: '高质量翻译占比',
                value: `${(statsSummary.highQualityRate * 100).toFixed(1)}%`,
                icon: <ThumbsUp className="w-7 h-7" />,
                color: 'primary' as const,
              },
            ].map((card) => (
              <StatsCard
                key={card.title}
                title={card.title}
                value={card.value}
                change={card.change}
                icon={card.icon}
                color={card.color}
              />
            ))}
      </div>

      {/* 第二行：服务量分布 + 修正率对比 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 服务量分布饼图 */}
        <Card>
          <h3 className="text-base font-semibold text-neutral-900 mb-4">服务量分布</h3>
          {loading ? (
            <SkeletonChart />
          ) : (
            statsData && <ServiceVolumePieChart data={statsData.languagePairStats} />
          )}
        </Card>

        {/* 各语言对修正率对比 */}
        <Card>
          <h3 className="text-base font-semibold text-neutral-900 mb-4">各语言对修正率对比</h3>
          {loading ? (
            <SkeletonChart />
          ) : (
            statsData && (
              <CorrectionRateComparisonTable data={statsData.languagePairStats} />
            )
          )}
        </Card>
      </div>

      {/* 第三行：修正率趋势 + 响应时长对比 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 修正率趋势折线图 */}
        <Card>
          <h3 className="text-base font-semibold text-neutral-900 mb-4">修正率趋势（最近7天）</h3>
          {loading ? (
            <SkeletonChart />
          ) : (
            statsData && <CorrectionRateChart data={statsData.dailyTrends} />
          )}
        </Card>

        {/* 平均响应时长柱状图 */}
        <Card>
          <h3 className="text-base font-semibold text-neutral-900 mb-4">平均响应时长对比</h3>
          {loading ? (
            <SkeletonChart />
          ) : (
            statsData && <ResponseTimeBarChart data={statsData.languagePairStats} />
          )}
        </Card>
      </div>

      {/* 第四行：语言支持建议卡片列表 */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold text-neutral-900">智能建议</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {loading
            ? // 加载状态显示骨架屏
              Array.from({ length: 4 }).map((_, i) => <SkeletonSuggestionCard key={i} />)
            : // 实际建议数据
              statsData?.supportSuggestions.map((suggestion, index) => (
                <SuggestionCard
                  key={`${suggestion.sourceLanguage}-${suggestion.targetLanguage}`}
                  suggestion={suggestion}
                />
              ))}
        </div>
      </div>
    </div>
  );
}
