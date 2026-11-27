import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQueue } from '../../src/context/QueueContext';
import { HeaderBar } from '../../src/components/HeaderBar';
import { InteractiveMap } from '../../src/components/InteractiveMap';
import { StationPreviewCard } from '../../src/components/StationPreviewCard';
import { QueueStatus, StationTelemetry } from '../../src/types/queue';

type FilterType = 'ALL' | QueueStatus;

export default function MapHomeScreen() {
  const router = useRouter();
  const {
    stations,
    selectedStation,
    setSelectedStation,
    simulateSensorPulse,
  } = useQueue();

  const [activeFilter, setActiveFilter] = useState<FilterType>('ALL');

  // Filter stations based on status filter
  const filteredStations = useMemo(() => {
    if (activeFilter === 'ALL') return stations;
    return stations.filter((stn) => stn.latest_reading.status === activeFilter);
  }, [stations, activeFilter]);

  const countByStatus = useMemo(() => {
    const counts = { ALL: stations.length, LOW: 0, MODERATE: 0, HIGH: 0 };
    stations.forEach((s) => {
      counts[s.latest_reading.status]++;
    });
    return counts;
  }, [stations]);

  const handleSelectStation = (stn: StationTelemetry) => {
    setSelectedStation(stn);
  };

  const handleOpenTrends = () => {
    router.push('/(tabs)/trends' as any);
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Floating App Header with ESP32 Live Sync */}
      <HeaderBar />

      {/* Floating Filter Chips Bar */}
      <View style={styles.floatingSearchCard}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          <TouchableOpacity
            style={[
              styles.filterChip,
              activeFilter === 'ALL' && styles.filterChipActive,
            ]}
            onPress={() => setActiveFilter('ALL')}
          >
            <Text
              style={[
                styles.filterChipText,
                activeFilter === 'ALL' && styles.filterChipTextActive,
              ]}
            >
              All Stations ({countByStatus.ALL})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              activeFilter === 'LOW' && styles.filterChipActive,
            ]}
            onPress={() => setActiveFilter('LOW')}
          >
            <View style={[styles.filterDot, { backgroundColor: '#16A34A' }]} />
            <Text
              style={[
                styles.filterChipText,
                activeFilter === 'LOW' && styles.filterChipTextActive,
              ]}
            >
              Short Line &lt;10 ({countByStatus.LOW})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              activeFilter === 'MODERATE' && styles.filterChipActive,
            ]}
            onPress={() => setActiveFilter('MODERATE')}
          >
            <View style={[styles.filterDot, { backgroundColor: '#D97706' }]} />
            <Text
              style={[
                styles.filterChipText,
                activeFilter === 'MODERATE' && styles.filterChipTextActive,
              ]}
            >
              Medium Line 10-25 ({countByStatus.MODERATE})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              activeFilter === 'HIGH' && styles.filterChipActive,
            ]}
            onPress={() => setActiveFilter('HIGH')}
          >
            <View style={[styles.filterDot, { backgroundColor: '#DC2626' }]} />
            <Text
              style={[
                styles.filterChipText,
                activeFilter === 'HIGH' && styles.filterChipTextActive,
              ]}
            >
              Long Line &gt;25 ({countByStatus.HIGH})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Interactive Map Area */}
      <View style={styles.mapArea}>
        <InteractiveMap
          stations={filteredStations}
          selectedStation={selectedStation}
          onSelectStation={handleSelectStation}
          onSimulatePulse={() => simulateSensorPulse(selectedStation?.station_id)}
        />
      </View>

      {/* Floating Bottom Preview Card when a station is active */}
      {selectedStation && (
        <View style={styles.bottomCardWrapper}>
          <StationPreviewCard
            station={selectedStation}
            onClose={() => setSelectedStation(null)}
            onOpenTrends={handleOpenTrends}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  floatingSearchCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 20,
  },
  chipsScroll: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  filterChipActive: {
    backgroundColor: '#1E293B',
    borderColor: '#0F172A',
  },
  filterDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  filterChipText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  mapArea: {
    flex: 1,
    position: 'relative',
  },
  bottomCardWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
});
