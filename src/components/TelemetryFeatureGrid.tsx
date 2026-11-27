import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Reading } from '../types/queue';

interface TelemetryFeatureGridProps {
  reading: Reading;
}

export const TelemetryFeatureGrid: React.FC<TelemetryFeatureGridProps> = ({ reading }) => {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayName = days[reading.day_of_week] || `Day ${reading.day_of_week}`;

  const features = [
    {
      key: 'queue_length',
      label: 'Cars in Line',
      value: `${reading.queue_length} cars`,
      subtext: 'Counted by sensor',
      icon: 'car-sport-outline' as const,
      color: '#2563EB',
    },
    {
      key: 'rolling_avg',
      label: '15-Min Average',
      value: `${reading.rolling_avg_queue_15min} cars`,
      subtext: 'Recent line average',
      icon: 'analytics-outline' as const,
      color: '#0891B2',
    },
    {
      key: 'entry_rate',
      label: 'Cars Joining',
      value: `${reading.entry_rate_10min} /min`,
      subtext: 'Arriving every minute',
      icon: 'log-in-outline' as const,
      color: '#16A34A',
    },
    {
      key: 'exit_rate',
      label: 'Cars Leaving',
      value: `${reading.exit_rate_10min} /min`,
      subtext: 'Served every minute',
      icon: 'log-out-outline' as const,
      color: '#7C3AED',
    },
    {
      key: 'hour_of_day',
      label: 'Time of Day',
      value: `${reading.hour_of_day}:00`,
      subtext: reading.hour_of_day >= 16 && reading.hour_of_day <= 19 ? 'Evening rush hour' : 'Normal traffic hour',
      icon: 'time-outline' as const,
      color: '#D97706',
    },
    {
      key: 'day_of_week',
      label: 'Day of Week',
      value: `${dayName}`,
      subtext: reading.day_of_week === 0 || reading.day_of_week === 6 ? 'Weekend traffic' : 'Weekday work traffic',
      icon: 'calendar-outline' as const,
      color: '#475569',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>6 Wait Time Factors</Text>
        </View>
        <Text style={styles.caption}>How station sensors calculate your wait time</Text>
      </View>

      <View style={styles.grid}>
        {features.map((item) => (
          <View key={item.key} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconCircle, { backgroundColor: `${item.color}15` }]}>
                <Ionicons name={item.icon} size={15} color={item.color} />
              </View>
              <Text style={styles.featureLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
            <Text style={[styles.featureValue, { color: item.color }]}>{item.value}</Text>
            <Text style={styles.featureSubtext} numberOfLines={1}>
              {item.subtext}
            </Text>
          </View>
        ))}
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
    marginBottom: 12,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: 4,
  },
  badgeText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '700',
  },
  caption: {
    fontSize: 12,
    color: '#64748B',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    width: '48.5%',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 5,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    flex: 1,
  },
  featureValue: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  featureSubtext: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
});
