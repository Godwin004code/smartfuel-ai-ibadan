import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQueue } from '../../src/context/QueueContext';
import { HeaderBar } from '../../src/components/HeaderBar';
import { TrendLineChart } from '../../src/components/TrendLineChart';
import { STATUS_COLORS } from '../../src/types/queue';

export default function HistoricalTrendsScreen() {
  const { stations, selectedStation, setSelectedStation } = useQueue();
  const [activeStationId, setActiveStationId] = useState<string>(
    selectedStation ? selectedStation.station_id : (stations[0]?.station_id || 'STN-001')
  );

  const currentStation = stations.find((s) => s.station_id === activeStationId) || stations[0];

  const handleSelectStation = (id: string) => {
    setActiveStationId(id);
    const match = stations.find((s) => s.station_id === id);
    if (match) setSelectedStation(match);
  };

  if (!currentStation) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>Loading station trends...</Text>
      </View>
    );
  }

  const statusColor = STATUS_COLORS[currentStation.latest_reading.status];
  const history = currentStation.history_6h;

  // Calculate 30-minute trend slope: (latest - previous)
  const prevPoint = history[history.length - 2]?.queue_length ?? currentStation.latest_reading.queue_length;
  const currentPoint = currentStation.latest_reading.queue_length;
  const delta = currentPoint - prevPoint;
  const deltaPercent = prevPoint > 0 ? Math.round((delta / prevPoint) * 100) : 0;

  return (
    <View style={styles.screen}>
      <HeaderBar />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title & History Banner */}
        <View style={styles.pageHeader}>
          <View style={styles.frBadge}>
            <Text style={styles.frBadgeText}>6-Hour Wait History</Text>
          </View>
          <Text style={styles.pageTitle}>Queue & Wait Time History</Text>
          <Text style={styles.pageSubtitle}>
            See how lines grow and shrink throughout the day to choose the best time to buy petrol.
          </Text>
        </View>

        {/* Station Selector Horizontal Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stationsPillsContainer}
        >
          {stations.map((stn) => {
            const isActive = stn.station_id === currentStation.station_id;
            const stnColor = STATUS_COLORS[stn.latest_reading.status];

            return (
              <TouchableOpacity
                key={stn.station_id}
                style={[
                  styles.stationPill,
                  isActive && styles.stationPillActive,
                ]}
                onPress={() => handleSelectStation(stn.station_id)}
                activeOpacity={0.8}
              >
                <View style={[styles.pillDot, { backgroundColor: stnColor }]} />
                <View>
                  <Text
                    style={[
                      styles.pillName,
                      isActive && styles.pillNameActive,
                    ]}
                    numberOfLines={1}
                  >
                    {stn.brand}
                  </Text>
                  <Text
                    style={[
                      styles.pillWait,
                      isActive && styles.pillWaitActive,
                    ]}
                  >
                    ~{stn.latest_reading.predicted_wait_time}m wait
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Selected Station Summary Card */}
        <View style={styles.stationOverviewCard}>
          <View style={styles.overviewTop}>
            <View>
              <Text style={styles.overviewName}>{currentStation.name}</Text>
              <Text style={styles.overviewLocation}>{currentStation.location}</Text>
            </View>
            <View style={styles.overviewPriceBox}>
              <Text style={styles.overviewPriceVal}>₦{currentStation.pump_price_ngn}</Text>
              <Text style={styles.overviewPriceLabel}>Petrol / Litre</Text>
            </View>
          </View>

          <View style={styles.overviewStatsRow}>
            <View style={styles.overviewStatItem}>
              <Text style={styles.overviewStatLabel}>Cars in Line</Text>
              <Text style={styles.overviewStatValue}>
                {currentStation.latest_reading.queue_length} Cars
              </Text>
            </View>
            <View style={styles.overviewDivider} />
            <View style={styles.overviewStatItem}>
              <Text style={styles.overviewStatLabel}>Line Change (30m)</Text>
              <Text
                style={[
                  styles.overviewStatValue,
                  { color: delta > 0 ? '#DC2626' : delta < 0 ? '#16A34A' : '#64748B' },
                ]}
              >
                {delta > 0 ? `+${delta} cars (Growing)` : delta < 0 ? `${delta} cars (Reducing)` : 'No change'}
              </Text>
            </View>
            <View style={styles.overviewDivider} />
            <View style={styles.overviewStatItem}>
              <Text style={styles.overviewStatLabel}>Estimated Wait</Text>
              <Text style={[styles.overviewStatValue, { color: statusColor }]}>
                ~{currentStation.latest_reading.predicted_wait_time} Mins
              </Text>
            </View>
          </View>
        </View>

        {/* CHART 1: 6-Hour Queue Length Trend */}
        <TrendLineChart
          title="Cars in Line (Past 6 Hours)"
          subtitle="Count of cars waiting, recorded every 30 minutes"
          data={currentStation.history_6h}
          metricKey="queue_length"
          unit="cars"
          lineColor="#2563EB"
        />

        {/* CHART 2: 6-Hour Predicted Wait Time Trend */}
        <TrendLineChart
          title="Wait Time (Past 6 Hours)"
          subtitle="How many minutes drivers waited to buy petrol"
          data={currentStation.history_6h}
          metricKey="predicted_wait_time"
          unit="mins"
          lineColor={statusColor}
        />

        {/* Peak Hour & Practical Advice Card */}
        <View style={styles.insightsCard}>
          <View style={styles.insightsHeader}>
            <Ionicons name="bulb-outline" size={20} color="#D97706" />
            <Text style={styles.insightsTitle}>Best & Worst Times to Buy Petrol</Text>
          </View>

          <Text style={styles.insightsSubtitle}>
            Typical daily traffic pattern along UI, Bodija, and Sango roads
          </Text>

          <View style={styles.peakWindowsRow}>
            <View style={styles.peakBox}>
              <Text style={styles.peakBoxTitle}>Morning Rush</Text>
              <Text style={styles.peakBoxTime}>6:00 AM – 9:00 AM</Text>
              <Text style={styles.peakBoxDesc}>Very busy: Workers and commercial buses filling up.</Text>
            </View>
            <View style={styles.peakBox}>
              <Text style={styles.peakBoxTitle}>Midday (Best!)</Text>
              <Text style={styles.peakBoxTime}>11:00 AM – 2:00 PM</Text>
              <Text style={styles.peakBoxDesc}>Best time! Short lines and quick service.</Text>
            </View>
            <View style={styles.peakBox}>
              <Text style={styles.peakBoxTitle}>Evening Rush</Text>
              <Text style={styles.peakBoxTime}>4:00 PM – 7:30 PM</Text>
              <Text style={styles.peakBoxDesc}>Very busy: People heading home from work.</Text>
            </View>
          </View>

          <View style={styles.recommendationBanner}>
            <Ionicons name="compass-outline" size={18} color="#047857" />
            <Text style={styles.recommendationText}>
              <Text style={{ fontWeight: '800' }}>Driver Tip: </Text>
              {delta < 0
                ? `The line at ${currentStation.brand} is getting shorter now (down by ${Math.abs(delta)} cars). Good time to buy petrol before evening rush!`
                : delta > 0
                ? `The line at ${currentStation.brand} is growing (+${delta} cars). Buy now before it gets longer, or check another station with a shorter line.`
                : `The line is moving at a steady pace. About ${currentStation.latest_reading.exit_rate_10min} cars being served every minute.`}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  pageHeader: {
    marginBottom: 14,
  },
  frBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: 6,
  },
  frBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  stationsPillsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 14,
  },
  stationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    minWidth: 120,
  },
  stationPillActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  pillDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pillName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  pillNameActive: {
    color: '#FFFFFF',
  },
  pillWait: {
    fontSize: 10,
    color: '#64748B',
  },
  pillWaitActive: {
    color: '#93C5FD',
  },
  stationOverviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  overviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  overviewName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  overviewLocation: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  overviewPriceBox: {
    alignItems: 'flex-end',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  overviewPriceVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  overviewPriceLabel: {
    fontSize: 9,
    color: '#64748B',
  },
  overviewStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  overviewStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  overviewStatLabel: {
    fontSize: 10,
    color: '#64748B',
  },
  overviewStatValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
  },
  overviewDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  insightsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  insightsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  insightsSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 12,
  },
  peakWindowsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  peakBox: {
    flex: 1,
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  peakBoxTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#B45309',
  },
  peakBoxTime: {
    fontSize: 10,
    fontWeight: '700',
    color: '#78350F',
    marginVertical: 2,
  },
  peakBoxDesc: {
    fontSize: 9,
    color: '#92400E',
    lineHeight: 12,
  },
  recommendationBanner: {
    flexDirection: 'row',
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 8,
    alignItems: 'flex-start',
  },
  recommendationText: {
    flex: 1,
    fontSize: 11,
    color: '#065F46',
    lineHeight: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
  },
});
