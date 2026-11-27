import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StationTelemetry, STATUS_COLORS } from '../types/queue';
import { StatusBadge } from './StatusBadge';
import { TelemetryPill } from './TelemetryPill';

interface StationPreviewCardProps {
  station: StationTelemetry;
  onClose: () => void;
  onOpenTrends?: () => void;
}

export const StationPreviewCard: React.FC<StationPreviewCardProps> = ({
  station,
  onClose,
  onOpenTrends,
}) => {
  const router = useRouter();
  const statusColor = STATUS_COLORS[station.latest_reading.status];

  const handleNavigateDetails = () => {
    router.push(`/station/${station.station_id}` as any);
  };

  const handleNavigateTrends = () => {
    if (onOpenTrends) {
      onOpenTrends();
    } else {
      router.push('/(tabs)/trends' as any);
    }
  };

  return (
    <View style={styles.cardContainer}>
      {/* Top Drag Handle & Close */}
      <View style={styles.headerRow}>
        <View style={styles.dragHandle} />
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeBtn}
          accessibilityLabel="Close Station Preview"
        >
          <Ionicons name="close" size={20} color="#64748B" />
        </TouchableOpacity>
      </View>

      {/* Station Name & Petrol Availability */}
      <View style={styles.stationTitleRow}>
        <View style={styles.titleCol}>
          <Text style={styles.stationName} numberOfLines={1}>
            {station.name}
          </Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color="#64748B" />
            <Text style={styles.locationText} numberOfLines={1}>
              {station.location}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.pmsBadge,
            {
              backgroundColor: station.pms_available ? '#DCFCE7' : '#FEE2E2',
              borderColor: station.pms_available ? '#86EFAC' : '#FCA5A5',
            },
          ]}
        >
          <Text
            style={[
              styles.pmsBadgeText,
              { color: station.pms_available ? '#15803D' : '#DC2626' },
            ]}
          >
            {station.pms_available ? '● PETROL AVAILABLE' : '● NO PETROL'}
          </Text>
        </View>
      </View>

      {/* Sensor Status & Petrol Price */}
      <View style={styles.sensorRow}>
        <View style={styles.sensorStatusPill}>
          <View
            style={[
              styles.sensorDot,
              {
                backgroundColor:
                  station.sensor_device.status === 'ONLINE' ? '#16A34A' : '#DC2626',
              },
            ]}
          />
          <Text style={styles.sensorText}>
            Sensor: Counting Cars Live
          </Text>
        </View>
        <Text style={styles.priceText}>₦{station.pump_price_ngn} / Litre</Text>
      </View>

      {/* Row 1: Cars in Line & Estimated Wait Side-by-Side */}
      <View style={styles.metricsTwoColRow}>
        <TelemetryPill
          icon="car-sport"
          label="Cars in Line"
          value={`${station.latest_reading.queue_length} Cars`}
          highlightColor="#0F172A"
          sublabel="Waiting now"
        />

        <TelemetryPill
          icon="time-outline"
          label="Estimated Wait"
          value={`~${station.latest_reading.predicted_wait_time} Mins`}
          highlightColor={statusColor}
          sublabel="To buy petrol"
        />
      </View>

      {/* Row 2: Line Speed Card on a New Line */}
      <View style={styles.lineSpeedCard}>
        <View style={styles.lineSpeedHeader}>
          <View style={styles.lineSpeedIconRow}>
            <Ionicons name="speedometer-outline" size={16} color="#2563EB" />
            <Text style={styles.lineSpeedTitle}>Line Speed</Text>
          </View>
          <StatusBadge status={station.latest_reading.status} size="medium" />
        </View>
        <Text style={styles.lineSpeedDescription}>
          {station.latest_reading.status === 'LOW'
            ? 'Moving fast: Little to no wait at the pump.'
            : station.latest_reading.status === 'MODERATE'
            ? 'Moving steadily: Pumps are actively dispensing petrol.'
            : 'Moving slowly: Busy line, expect higher waiting time.'}
        </Text>
      </View>

      {/* Driver Advisory Quick Banner */}
      <View
        style={[
          styles.driverTipBanner,
          {
            backgroundColor:
              station.latest_reading.status === 'LOW'
                ? '#ECFDF5'
                : station.latest_reading.status === 'MODERATE'
                ? '#FFFBEB'
                : '#FEF2F2',
            borderColor:
              station.latest_reading.status === 'LOW'
                ? '#A7F3D0'
                : station.latest_reading.status === 'MODERATE'
                ? '#FDE68A'
                : '#FECACA',
          },
        ]}
      >
        <Ionicons
          name={
            station.latest_reading.status === 'LOW'
              ? 'checkmark-circle'
              : station.latest_reading.status === 'MODERATE'
              ? 'time'
              : 'alert-circle'
          }
          size={16}
          color={
            station.latest_reading.status === 'LOW'
              ? '#059669'
              : station.latest_reading.status === 'MODERATE'
              ? '#D97706'
              : '#DC2626'
          }
        />
        <Text
          style={[
            styles.driverTipText,
            {
              color:
                station.latest_reading.status === 'LOW'
                  ? '#065F46'
                  : station.latest_reading.status === 'MODERATE'
                  ? '#92400E'
                  : '#991B1B',
            },
          ]}
          numberOfLines={1}
        >
          {station.latest_reading.status === 'LOW'
            ? 'Short line! Very good time to buy petrol.'
            : station.latest_reading.status === 'MODERATE'
            ? 'Medium line moving normally. Pumps are selling.'
            : 'Long line! Expect some waiting time at this station.'}
        </Text>
      </View>

      {/* Action Buttons - Compact height and font size fitting comfortably side-by-side */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={handleNavigateDetails}
          activeOpacity={0.8}
        >
          <Ionicons name="information-circle-outline" size={15} color="#FFFFFF" />
          <Text style={styles.primaryBtnText} numberOfLines={1}>
            View Details
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={handleNavigateTrends}
          activeOpacity={0.8}
        >
          <Ionicons name="trending-up" size={15} color="#2563EB" />
          <Text style={styles.secondaryBtnText} numberOfLines={1}>
            Wait Trends
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 48,
    minHeight: 510,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 14,
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    position: 'relative',
    height: 18,
  },
  dragHandle: {
    width: 48,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
  },
  closeBtn: {
    position: 'absolute',
    right: 0,
    top: -4,
    padding: 6,
  },
  stationTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleCol: {
    flex: 1,
    marginRight: 8,
  },
  stationName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  pmsBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  pmsBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  sensorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  sensorStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sensorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sensorText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '700',
  },
  priceText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  metricsTwoColRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  lineSpeedCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  lineSpeedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  lineSpeedIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lineSpeedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  lineSpeedDescription: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    lineHeight: 15,
  },
  driverTipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  driverTipText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    height: 40,
    borderRadius: 10,
    gap: 5,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 5,
  },
  secondaryBtnText: {
    color: '#2563EB',
    fontWeight: '700',
    fontSize: 12,
  },
});
