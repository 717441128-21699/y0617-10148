import ReactECharts from 'echarts-for-react';
import type { LanguagePairStats } from '../../types';
import { getLanguageName } from '../../utils/languageUtils';
import { formatNumber } from '../../utils/formatters';

// 服务量分布饼图组件属性
interface ServiceVolumePieChartProps {
  data: LanguagePairStats[];
}

// 服务量分布饼图组件
const ServiceVolumePieChart: React.FC<ServiceVolumePieChartProps> = ({ data }) => {
  // 计算总会话数
  const totalCount = data.reduce((sum, item) => sum + item.conversationCount, 0);

  // 格式化语言对显示名称
  const formatPairName = (source: string, target: string) => {
    return `${getLanguageName(source as any)} → ${getLanguageName(target as any)}`;
  };

  // Primary 系列配色
  const primaryColors = [
    '#3F66A7',
    '#5C7DB4',
    '#7895C2',
    '#9FB3D5',
    '#2E4F8A',
    '#1F3A6B',
  ];

  // 图表配置
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        return `${params.name}<br/>会话数: ${formatNumber(params.value)}<br/>占比: ${params.percent}%`;
      },
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemGap: 12,
      textStyle: {
        color: '#475467',
        fontSize: 12,
      },
    },
    title: {
      text: formatNumber(totalCount),
      subtext: '总会话数',
      left: '30%',
      top: 'center',
      textAlign: 'center',
      textStyle: {
        color: '#1D2939',
        fontSize: 28,
        fontWeight: 700,
      },
      subtextStyle: {
        color: '#667085',
        fontSize: 13,
      },
    },
    series: [
      {
        name: '会话数',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['30%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: true,
          formatter: (params: any) => {
            return `${params.name}\n${params.percent}%`;
          },
          color: '#344054',
          fontSize: 11,
          lineHeight: 16,
        },
        labelLine: {
          show: true,
          length: 10,
          length2: 8,
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.2)',
          },
          label: {
            show: true,
            fontSize: 12,
            fontWeight: 600,
          },
        },
        data: data.map((item, index) => ({
          value: item.conversationCount,
          name: formatPairName(item.sourceLanguage, item.targetLanguage),
          itemStyle: {
            color: primaryColors[index % primaryColors.length],
          },
        })),
      },
    ],
  };

  return (
    <ReactECharts
      option={option}
      style={{ height: 300, width: '100%' }}
      opts={{ renderer: 'canvas' }}
      notMerge={true}
      lazyUpdate={true}
    />
  );
};

export default ServiceVolumePieChart;
