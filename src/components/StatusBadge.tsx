import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { QueueStatus, STATUS_COLORS, STATUS_BG_COLORS } from '../types/queue';

interface StatusBadgeProps {
  status: QueueStatus;
  size?: 'small' | 'medium' | 'large';
  showDot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'medium',
  showDot = true,
}) => {
  const color = STATUS_COLORS[status];
  const bgColor = STATUS_BG_COLORS[status];

  const isSmall = size === 'small';
  const isLarge = size === 'large';

  const labelMap: Record<QueueStatus, string> = {
    LOW: isSmall ? 'SHORT LINE' : 'SHORT LINE (Fast)',
    MODERATE: isSmall ? 'MEDIUM LINE' : 'MEDIUM LINE (Moving)',
    HIGH: isSmall ? 'LONG LINE' : 'LONG LINE (Slow)',
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bgColor, borderColor: color },
        isSmall && styles.badgeSmall,
        isLarge && styles.badgeLarge,
      ]}
    >
      {showDot && (
        <View
          style={[
            styles.dot,
            { backgroundColor: color },
            isSmall && styles.dotSmall,
            isLarge && styles.dotLarge,
          ]}
        />
      )}
      <Text
        style={[
          styles.text,
          { color },
          isSmall && styles.textSmall,
          isLarge && styles.textLarge,
        ]}
      >
        {labelMap[status]}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1.5,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 1,
  },
  badgeLarge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 24,
    borderWidth: 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  dotSmall: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  dotLarge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  textSmall: {
    fontSize: 10,
  },
  textLarge: {
    fontSize: 14,
  },
});
