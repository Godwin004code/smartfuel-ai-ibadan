import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { HistoryDataPoint } from '../types/queue';

interface TrendLineChartProps {
  title: string;
  subtitle: string;
  data: HistoryDataPoint[];
  metricKey: 'queue_length' | 'predicted_wait_time';
  unit: string;
  lineColor: string;
}

export const TrendLineChart: React.FC<TrendLineChartProps> = ({
  title,
  subtitle,
  data,
  metricKey,
  unit,
  lineColor,
}) => {
  const screenWidth = Dimensions.get('window').width;
  const chartWidth = Math.max(300, Math.min(520, screenWidth - 40));

  // Sample or slice labels so they don't overlap (pick every 2nd or 3rd label)
  const step = Math.ceil(data.length / 6);
  const labels = data.map((d, index) =>
    index % step === 0 || index === data.length - 1 ? d.time_label : ''
  );
  const values = data.map((d) => d[metricKey]);

  // Handle edge case of empty data
  const chartData = {
    labels: labels.length > 0 ? labels : ['6h', '4h', '2h', 'Now'],
    datasets: [
      {
        data: values.length > 0 ? values : [10, 15, 20, 18],
        color: (opacity = 1) => lineColor,
        strokeWidth: 3,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: '#FFFFFF',
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    decimalPlaces: 0,
    color: (opacity = 1) => lineColor,
    labelColor: (opacity = 1) => '#64748B',
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: lineColor,
    },
    propsForBackgroundLines: {
      strokeDasharray: '4',
      stroke: '#E2E8F0',
    },
  };

  const currentVal = values[values.length - 1] ?? 0;
  const minVal = values.length > 0 ? Math.min(...values) : 0;
  const maxVal = values.length > 0 ? Math.max(...values) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleCol}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <View style={styles.currentCol}>
          <Text style={[styles.currentValue, { color: lineColor }]}>
            {currentVal} {unit}
          </Text>
          <Text style={styles.currentLabel}>Latest Reading</Text>
        </View>
      </View>

      <View style={styles.chartWrapper}>
        <LineChart
          data={chartData}
          width={chartWidth}
          height={180}
          chartConfig={chartConfig}
          bezier
          style={styles.chartStyle}
          yAxisSuffix={` ${unit}`}
          fromZero
        />
      </View>

      <View style={styles.footerRow}>
        <View style={styles.statPill}>
          <Text style={styles.statLabel}>6h Min:</Text>
          <Text style={styles.statVal}>{minVal} {unit}</Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statLabel}>6h Peak:</Text>
          <Text style={styles.statVal}>{maxVal} {unit}</Text>
        </View>
        <View style={styles.statPill}>
          <Text style={styles.statLabel}>Granularity:</Text>
          <Text style={styles.statVal}>30 Mins</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  currentCol: {
    alignItems: 'flex-end',
  },
  currentValue: {
    fontSize: 17,
    fontWeight: '800',
  },
  currentLabel: {
    fontSize: 10,
    color: '#64748B',
  },
  chartWrapper: {
    alignItems: 'center',
    marginVertical: 4,
    overflow: 'hidden',
  },
  chartStyle: {
    marginVertical: 4,
    borderRadius: 12,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  statVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
});
