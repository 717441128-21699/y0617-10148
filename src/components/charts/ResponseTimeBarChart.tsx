import ReactECharts from 'echarts-for-react';
import type { LanguagePairStats } from '../../types';
import { getLanguageName } from '../../utils/languageUtils';
import { formatDuration } from '../../utils/formatters';

// 平均响应时长柱状图组件属性
interface ResponseTimeBarChartProps {
  data: LanguagePairStats[];
}

// 平均响应时长柱状图组件
const ResponseTimeBarChart: React.FC<ResponseTimeBarChartProps> = ({ data }) => {
  // 格式化语言对显示名称
  const formatPairName = (source: string, target: string) => {
    const sourceName = getLanguageName(source as any);
    const targetName = getLanguageName(target as any);
    return `${sourceName.split('（')[0]}→${targetName.split('（')[0]}`;
  };

  // 图表配置
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      formatter: (params: any) => {
        const item = params[0];
        return `${item.name}<br/>平均响应时长: ${formatDuration(item.value)}`;
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: data.map((item) => formatPairName(item.sourceLanguage, item.targetLanguage)),
      axisLine: {
        lineStyle: {
          color: '#D0D5DD',
        },
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: '#667085',
        fontSize: 11,
        interval: 0,
        rotate: 0,
      },
    },
    yAxis: {
      type: 'value',
      name: '秒',
      nameTextStyle: {
        color: '#667085',
        fontSize: 12,
        padding: [0, 0, 0, -20],
      },
      axisLabel: {
        color: '#667085',
        fontSize: 12,
        formatter: (value: number) => `${value}s`,
      },
      splitLine: {
        lineStyle: {
          color: '#E4E7EC',
          type: 'dashed',
        },
      },
    },
    series: [
      {
        name: '平均响应时长',
        type: 'bar',
        barWidth: '50%',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: '#5C7DB4',
              },
              {
                offset: 1,
                color: '#3F66A7',
              },
            ],
          },
          borderRadius: [6, 6, 0, 0],
        },
        label: {
          show: true,
          position: 'top',
          color: '#344054',
          fontSize: 12,
          fontWeight: 600,
          formatter: (params: any) => `${params.value}s`,
        },
        emphasis: {
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: '#7895C2',
                },
                {
                  offset: 1,
                  color: '#5C7DB4',
                },
              ],
            },
          },
        },
        data: data.map((item) => item.averageResponseTime),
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

export default ResponseTimeBarChart;
