import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TelemetryPillProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  highlightColor?: string;
  sublabel?: string;
}

export const TelemetryPill: React.FC<TelemetryPillProps> = ({
  icon,
  label,
  value,
  highlightColor = '#0F172A',
  sublabel,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={[styles.iconWrapper, { backgroundColor: `${highlightColor}15` }]}>
          <Ionicons name={icon} size={15} color={highlightColor} />
        </View>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text style={[styles.value, { color: highlightColor }]} numberOfLines={1}>
        {value}
      </Text>
      {sublabel ? (
        <Text style={styles.sublabel} numberOfLines={1}>
          {sublabel}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'flex-start',
    minWidth: 95,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  iconWrapper: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sublabel: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
});
