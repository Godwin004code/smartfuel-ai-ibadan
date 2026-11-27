import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueue } from '../../src/context/QueueContext';
import { STATUS_COLORS, STATUS_BG_COLORS } from '../../src/types/queue';
import { StatusBadge } from '../../src/components/StatusBadge';
import { TelemetryFeatureGrid } from '../../src/components/TelemetryFeatureGrid';
import { ModelComparisonCard } from '../../src/components/ModelComparisonCard';
import { FeedbackWidget } from '../../src/components/FeedbackWidget';
import { TrendLineChart } from '../../src/components/TrendLineChart';

export default function StationDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    getStationById,
    simulateSensorPulse,
    countdown,
    refreshNow,
    isSyncing,
  } = useQueue();

  const station = useMemo(() => {
    return getStationById(id as string);
  }, [id, getStationById]);

  if (!station) {
    return (
      <View style={[styles.notFoundContainer, { paddingTop: Math.max(insets.top + 16, 32) }]}>
        <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
        <Text style={styles.notFoundTitle}>Station Not Found</Text>
        <Text style={styles.notFoundSubtitle}>
          We could not find information for this station.
        </Text>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backBtnText}>Return to Map</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const reading = station.latest_reading;
  const statusColor = STATUS_COLORS[reading.status];
  const statusBg = STATUS_BG_COLORS[reading.status];

  return (
    <View style={styles.safeArea}>
      {/* Top Navigation Bar */}
      <View style={[styles.navBar, { paddingTop: Math.max(insets.top + 6, 14) }]}>
        <TouchableOpacity
          style={styles.navBackBtn}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
          <Text style={styles.navBackText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.navTitleContainer}>
          <Text style={styles.navBrand}>{station.brand}</Text>
          <Text style={styles.navId}>{station.station_id}</Text>
        </View>

        <View style={styles.navRightActions}>
          <TouchableOpacity
            style={styles.iconActionBtn}
            onPress={() => simulateSensorPulse(station.station_id)}
            accessibilityLabel="Add Test Car"
          >
            <Ionicons name="car-sport" size={17} color="#93C5FD" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconActionBtn}
            onPress={refreshNow}
            disabled={isSyncing}
            accessibilityLabel="Refresh Station Info"
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color="#93C5FD" />
            ) : (
              <Ionicons name="refresh" size={18} color="#93C5FD" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Station Header Card */}
        <View style={styles.stationHeaderCard}>
          <View style={styles.headerTop}>
            <View style={styles.stationBadge}>
              <Text style={styles.stationBadgeText}>{station.brand} Petrol Station</Text>
            </View>
            <View style={[styles.pmsStatusBadge, { backgroundColor: station.pms_available ? '#DCFCE7' : '#FEE2E2' }]}>
              <Text style={[styles.pmsStatusText, { color: station.pms_available ? '#15803D' : '#B91C1C' }]}>
                {station.pms_available ? '● PETROL AVAILABLE' : '● OUT OF STOCK'}
              </Text>
            </View>
          </View>

          <Text style={styles.stationFullName}>{station.name}</Text>

          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={15} color="#64748B" />
            <Text style={styles.addressText}>{station.location}</Text>
          </View>

          <View style={styles.forecourtMetaGrid}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Petrol Price</Text>
              <Text style={styles.metaVal}>₦{station.pump_price_ngn} / Litre</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Pumps Selling</Text>
              <Text style={styles.metaVal}>{station.lane_count} Pumps Working</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Car Sensor</Text>
              <Text style={styles.metaVal}>Active & Counting</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Live Update</Text>
              <Text style={styles.metaVal}>Every 15s ({countdown}s)</Text>
            </View>
          </View>
        </View>

        {/* HERO ESTIMATED WAIT TIME CARD */}
        <View style={[styles.heroCard, { borderColor: statusColor }]}>
          <View style={styles.heroHeader}>
            <View style={styles.modelTag}>
              <Ionicons name="speedometer-outline" size={13} color="#2563EB" />
              <Text style={styles.modelTagText}>Smart Wait Time Calculator</Text>
            </View>
            <StatusBadge status={reading.status} size="medium" />
          </View>

          <View style={styles.heroBody}>
            <Text style={styles.heroWaitLabel}>Estimated Time to Buy Petrol</Text>
            <View style={styles.waitNumberRow}>
              <Text style={[styles.heroWaitNumber, { color: statusColor }]}>
                ~{reading.predicted_wait_time}
              </Text>
              <Text style={styles.heroWaitUnit}>Minutes</Text>
            </View>
            <Text style={styles.heroSummaryText}>
              {reading.queue_length} cars waiting in forecourt ({reading.entry_count} In - {reading.exit_count} Out) across {station.lane_count} active pumps (~{(reading.queue_length / Math.max(1, station.lane_count)).toFixed(1)} cars/pump).
            </Text>
          </View>

          <View style={styles.heroFootRow}>
            <View style={styles.counterBox}>
              <Ionicons name="car-sport" size={18} color="#0F172A" />
              <View>
                <Text style={styles.counterBoxVal}>{reading.queue_length} Cars</Text>
                <Text style={styles.counterBoxLabel}>Cars in Forecourt</Text>
              </View>
            </View>
            <View style={styles.counterBox}>
              <Ionicons name="swap-horizontal" size={18} color="#0F172A" />
              <View>
                <Text style={styles.counterBoxVal}>
                  {reading.entry_count} In / {reading.exit_count} Out
                </Text>
                <Text style={styles.counterBoxLabel}>Cars Counted Today</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 6 SENSOR FACTORS */}
        <TelemetryFeatureGrid reading={reading} />

        {/* MODEL ACCURACY TEST */}
        <ModelComparisonCard reading={reading} />

        {/* 6-HOUR MINI TREND PREVIEW */}
        <TrendLineChart
          title="Cars in Line (Past 6 Hours)"
          subtitle="Count of cars waiting, recorded every 30 minutes"
          data={station.history_6h}
          metricKey="queue_length"
          unit="cars"
          lineColor="#2563EB"
        />

        <TrendLineChart
          title="Wait Time (Past 6 Hours)"
          subtitle="How many minutes drivers waited to buy petrol"
          data={station.history_6h}
          metricKey="predicted_wait_time"
          unit="mins"
          lineColor={statusColor}
        />

        {/* MOTORIST ACCURACY FEEDBACK WIDGET */}
        <FeedbackWidget
          stationId={station.station_id}
          stationName={station.name}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  navBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  navBackText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  navTitleContainer: {
    alignItems: 'center',
  },
  navBrand: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  navId: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  navRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  stationHeaderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stationBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  stationBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  pmsStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  pmsStatusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  stationFullName: {
    fontSize: 19,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 14,
  },
  addressText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  forecourtMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  metaItem: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
  },
  metaLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  metaVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 2,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modelTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  modelTagText: {
    fontSize: 11,
    color: '#2563EB',
    fontWeight: '700',
  },
  heroBody: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  heroWaitLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  waitNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 4,
    gap: 6,
  },
  heroWaitNumber: {
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: -1,
  },
  heroWaitUnit: {
    fontSize: 18,
    fontWeight: '800',
    color: '#475569',
  },
  heroSummaryText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 12,
  },
  heroFootRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 14,
    paddingTop: 12,
    gap: 8,
  },
  counterBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    gap: 8,
  },
  counterBoxVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  counterBoxLabel: {
    fontSize: 10,
    color: '#64748B',
  },
  notFoundContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 12,
    marginBottom: 6,
  },
  notFoundSubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  backBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
