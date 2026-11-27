import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQueue } from '../../src/context/QueueContext';
import { HeaderBar } from '../../src/components/HeaderBar';
import { StatusBadge } from '../../src/components/StatusBadge';
import { STATUS_COLORS, StationTelemetry } from '../../src/types/queue';

type SortOption = 'WAIT_TIME' | 'QUEUE_LENGTH' | 'DISTANCE_UI';

const UI_GATE_COORDS = { latitude: 7.4443, longitude: 3.9055 };

function calculateDistanceKm(lat: number, lon: number): number {
  const dLat = (lat - UI_GATE_COORDS.latitude) * 111;
  const dLon =
    (lon - UI_GATE_COORDS.longitude) *
    111 *
    Math.cos((UI_GATE_COORDS.latitude * Math.PI) / 180);
  return Number(Math.sqrt(dLat * dLat + dLon * dLon).toFixed(1));
}

export default function StationsListScreen() {
  const router = useRouter();
  const { stations, setSelectedStation } = useQueue();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('WAIT_TIME');

  // Filter and Sort stations
  const sortedStations = useMemo(() => {
    let list = stations.filter(
      (stn) =>
        stn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        stn.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        stn.brand.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortBy === 'WAIT_TIME') {
      list.sort(
        (a, b) =>
          a.latest_reading.predicted_wait_time -
          b.latest_reading.predicted_wait_time
      );
    } else if (sortBy === 'QUEUE_LENGTH') {
      list.sort(
        (a, b) =>
          a.latest_reading.queue_length - b.latest_reading.queue_length
      );
    } else if (sortBy === 'DISTANCE_UI') {
      list.sort((a, b) => {
        const distA = calculateDistanceKm(
          a.coordinates.latitude,
          a.coordinates.longitude
        );
        const distB = calculateDistanceKm(
          b.coordinates.latitude,
          b.coordinates.longitude
        );
        return distA - distB;
      });
    }

    return list;
  }, [stations, searchQuery, sortBy]);

  const handleLocateOnMap = (stn: StationTelemetry) => {
    setSelectedStation(stn);
    router.push('/(tabs)' as any);
  };

  const handleOpenTelemetry = (stn: StationTelemetry) => {
    setSelectedStation(stn);
    router.push(`/station/${stn.station_id}` as any);
  };

  return (
    <View style={styles.screen}>
      <HeaderBar />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Card */}
        <View style={styles.titleCard}>
          <Text style={styles.pageTitle}>Compare Petrol Stations</Text>
          <Text style={styles.pageSubtitle}>
            Find the shortest line and fastest station to buy petrol around you in Ibadan.
          </Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchRow}>
          <Ionicons name="search" size={16} color="#64748B" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search station or area (e.g. Bodija, UI, Sango)..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Sort Chips */}
        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort By:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sortChipsRow}
          >
            <TouchableOpacity
              style={[
                styles.sortChip,
                sortBy === 'WAIT_TIME' && styles.sortChipActive,
              ]}
              onPress={() => setSortBy('WAIT_TIME')}
            >
              <Ionicons
                name="time-outline"
                size={13}
                color={sortBy === 'WAIT_TIME' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[
                  styles.sortChipText,
                  sortBy === 'WAIT_TIME' && styles.sortChipTextActive,
                ]}
              >
                Fastest Wait
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.sortChip,
                sortBy === 'QUEUE_LENGTH' && styles.sortChipActive,
              ]}
              onPress={() => setSortBy('QUEUE_LENGTH')}
            >
              <Ionicons
                name="car-outline"
                size={13}
                color={sortBy === 'QUEUE_LENGTH' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[
                  styles.sortChipText,
                  sortBy === 'QUEUE_LENGTH' && styles.sortChipTextActive,
                ]}
              >
                Shortest Line
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.sortChip,
                sortBy === 'DISTANCE_UI' && styles.sortChipActive,
              ]}
              onPress={() => setSortBy('DISTANCE_UI')}
            >
              <Ionicons
                name="navigate-outline"
                size={13}
                color={sortBy === 'DISTANCE_UI' ? '#FFFFFF' : '#475569'}
              />
              <Text
                style={[
                  styles.sortChipText,
                  sortBy === 'DISTANCE_UI' && styles.sortChipTextActive,
                ]}
              >
                Closest to UI Gate
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Stations Comparison Cards */}
        <View style={styles.listContainer}>
          {sortedStations.map((stn, index) => {
            const statusColor = STATUS_COLORS[stn.latest_reading.status];
            const dist = calculateDistanceKm(
              stn.coordinates.latitude,
              stn.coordinates.longitude
            );

            return (
              <View key={stn.station_id} style={styles.stationCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.brandBadge}>
                    <Text style={styles.brandBadgeText}>{stn.brand}</Text>
                  </View>
                  <View style={styles.distBadge}>
                    <Ionicons name="navigate-outline" size={11} color="#64748B" />
                    <Text style={styles.distBadgeText}>{dist} km from UI Gate</Text>
                  </View>
                  <Text style={styles.priceTag}>₦{stn.pump_price_ngn}/L</Text>
                </View>

                <Text style={styles.stationName}>{stn.name}</Text>
                <Text style={styles.stationLocation} numberOfLines={1}>
                  {stn.location}
                </Text>

                {/* Metrics Row */}
                <View style={styles.cardMetricsRow}>
                  <View style={styles.metricBlock}>
                    <Text style={styles.metricBlockLabel}>Cars in Line</Text>
                    <Text style={styles.metricBlockValue}>
                      {stn.latest_reading.queue_length} Cars
                    </Text>
                  </View>

                  <View style={styles.metricBlock}>
                    <Text style={styles.metricBlockLabel}>Line Speed</Text>
                    <StatusBadge status={stn.latest_reading.status} size="small" />
                  </View>

                  <View style={styles.metricBlock}>
                    <Text style={styles.metricBlockLabel}>Estimated Wait</Text>
                    <Text style={[styles.metricBlockWait, { color: statusColor }]}>
                      ~{stn.latest_reading.predicted_wait_time} Mins
                    </Text>
                  </View>
                </View>

                {/* Card Action Buttons */}
                <View style={styles.cardActionsRow}>
                  <TouchableOpacity
                    style={styles.locateBtn}
                    onPress={() => handleLocateOnMap(stn)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="map-outline" size={14} color="#2563EB" />
                    <Text style={styles.locateBtnText}>Show on Map</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.openTelemetryBtn}
                    onPress={() => handleOpenTelemetry(stn)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="information-circle-outline" size={14} color="#FFFFFF" />
                    <Text style={styles.openTelemetryBtnText}>View Details</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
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
  titleCard: {
    marginBottom: 12,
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
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
  },
  sortContainer: {
    marginBottom: 14,
  },
  sortLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  sortChipsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  sortChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
  },
  sortChipText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  sortChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContainer: {
    gap: 12,
  },
  stationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  brandBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  brandBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#334155',
  },
  distBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  distBadgeText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  priceTag: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
  stationName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  stationLocation: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 10,
  },
  cardMetricsRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 8,
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  metricBlock: {
    flex: 1,
    alignItems: 'flex-start',
  },
  metricBlockLabel: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 3,
  },
  metricBlockValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  metricBlockWait: {
    fontSize: 14,
    fontWeight: '900',
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  locateBtn: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 4,
  },
  locateBtnText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
  },
  openTelemetryBtn: {
    flex: 1.2,
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 4,
  },
  openTelemetryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
