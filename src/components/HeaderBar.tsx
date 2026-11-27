import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueue } from '../context/QueueContext';

export const HeaderBar: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
    countdown,
    isSyncing,
    refreshNow,
    simulateSensorPulse,
  } = useQueue();

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top + 6, 14) }]}>
      <View style={styles.contentRow}>
        {/* Clean, minimal title with subtle live sync indicator */}
        <View style={styles.titleGroup}>
          <Text style={styles.appTitle}>SmartFuel</Text>
          <View style={styles.liveIndicatorPill}>
            <View style={[styles.pulseDot, { backgroundColor: isSyncing ? '#3B82F6' : '#16A34A' }]} />
            <Text style={styles.liveIndicatorText}>{countdown}s</Text>
          </View>
        </View>

        {/* Action Controls */}
        <View style={styles.actionsGroup}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => simulateSensorPulse()}
            accessibilityLabel="Simulate ESP32 IR Pulse"
            activeOpacity={0.7}
          >
            <Ionicons name="hardware-chip-outline" size={15} color="#2563EB" />
            <Text style={styles.actionBtnText}>+Car</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={refreshNow}
            disabled={isSyncing}
            accessibilityLabel="Refresh Telemetry"
            activeOpacity={0.7}
          >
            {isSyncing ? (
              <ActivityIndicator size="small" color="#93C5FD" />
            ) : (
              <Ionicons name="refresh" size={17} color="#93C5FD" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  contentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 38,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  liveIndicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 5,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveIndicatorText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 4,
  },
  actionBtnText: {
    color: '#93C5FD',
    fontSize: 12,
    fontWeight: '700',
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
});
