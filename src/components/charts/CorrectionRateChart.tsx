import ReactECharts from 'echarts-for-react';
import type { DailyTrendData } from '../../types';

// 修正率趋势折线图组件属性
interface CorrectionRateChartProps {
  data: DailyTrendData[];
}

// 修正率趋势折线图组件
const CorrectionRateChart: React.FC<CorrectionRateChartProps> = ({ data }) => {
  // 格式化日期显示（MM-DD）
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${month}-${day}`;
  };

  // 图表配置
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const item = params[0];
        return `${item.axisValueLabel}<br/>修正率: ${(item.value * 100).toFixed(1)}%`;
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
      boundaryGap: false,
      data: data.map((item) => formatDate(item.date)),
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
        fontSize: 12,
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 50,
      axisLabel: {
        color: '#667085',
        fontSize: 12,
        formatter: (value: number) => `${value}%`,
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
        name: '修正率',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        showSymbol: true,
        lineStyle: {
          color: '#00B8A9',
          width: 3,
        },
        itemStyle: {
          color: '#00B8A9',
          borderColor: '#fff',
          borderWidth: 2,
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: 'rgba(0, 184, 169, 0.3)',
              },
              {
                offset: 1,
                color: 'rgba(0, 184, 169, 0.02)',
              },
            ],
          },
        },
        emphasis: {
          itemStyle: {
            color: '#00B8A9',
            borderColor: '#fff',
            borderWidth: 3,
            shadowBlur: 10,
            shadowColor: 'rgba(0, 184, 169, 0.4)',
          },
        },
        data: data.map((item) => (item.correctionRate * 100).toFixed(1)),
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

export default CorrectionRateChart;
