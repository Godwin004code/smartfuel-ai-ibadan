import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Reading } from '../types/queue';

interface ModelComparisonCardProps {
  reading: Reading;
}

export const ModelComparisonCard: React.FC<ModelComparisonCardProps> = ({ reading }) => {
  const models = [
    {
      name: 'Smart AI System (XGBoost)',
      predictedMinutes: reading.predicted_wait_time,
      mae: '±2.4m',
      r2: '93.4%',
      badge: 'BEST & MOST ACCURATE',
      color: '#16A34A',
      bgColor: '#DCFCE7',
      isPrimary: true,
      description: 'Accurately adapts to traffic rushes, school runs, and pump speeds in Ibadan',
    },
    {
      name: 'Basic Linear Formula',
      predictedMinutes: reading.linear_reg_wait_time,
      mae: '±6.8m',
      r2: '71.2%',
      badge: 'STANDARD',
      color: '#2563EB',
      bgColor: '#DBEAFE',
      isPrimary: false,
      description: 'Standard straight-line math; underestimates during sudden arrival rushes',
    },
    {
      name: 'Old Textbook Queue Formula (M/M/1)',
      predictedMinutes: reading.mm1_baseline_wait_time,
      mae: '±14.7m',
      r2: '38.4%',
      badge: 'OUTDATED',
      color: '#DC2626',
      bgColor: '#FEE2E2',
      isPrimary: false,
      description: 'Inaccurate for Nigerian fuel stations with irregular vehicle arrivals',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="git-compare-outline" size={18} color="#2563EB" />
          <Text style={styles.title}>Wait Time Accuracy Test</Text>
        </View>
        <Text style={styles.subtitle}>
          Comparing our Smart AI system against traditional calculation formulas
        </Text>
      </View>

      <View style={styles.modelsList}>
        {models.map((m, index) => (
          <View
            key={index}
            style={[
              styles.modelCard,
              m.isPrimary && styles.modelCardPrimary,
            ]}
          >
            <View style={styles.cardTop}>
              <View style={styles.nameCol}>
                <Text style={styles.modelName}>{m.name}</Text>
                <View style={[styles.badge, { backgroundColor: m.bgColor }]}>
                  <Text style={[styles.badgeText, { color: m.color }]}>{m.badge}</Text>
                </View>
              </View>

              <View style={styles.predictedCol}>
                <Text style={[styles.predictedValue, { color: m.color }]}>
                  ~{m.predictedMinutes}m
                </Text>
                <Text style={styles.predictedLabel}>Wait Time</Text>
              </View>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Average Error:</Text>
                <Text style={styles.metricValue}>{m.mae}</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Accuracy Score:</Text>
                <Text style={styles.metricValue}>{m.r2}</Text>
              </View>
            </View>

            <Text style={styles.descriptionText}>{m.description}</Text>
          </View>
        ))}
      </View>

      <View style={styles.thesisNoteCard}>
        <Ionicons name="information-circle-outline" size={16} color="#0284C7" />
        <Text style={styles.thesisNoteText}>
          <Text style={{ fontWeight: '700' }}>Study Result: </Text>
          The Smart AI system reduces prediction errors by over 63% compared to basic formulas.
        </Text>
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  modelsList: {
    gap: 10,
  },
  modelCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modelCardPrimary: {
    borderColor: '#86EFAC',
    backgroundColor: '#F0FDF4',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  nameCol: {
    flex: 1,
    marginRight: 8,
  },
  modelName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  predictedCol: {
    alignItems: 'flex-end',
  },
  predictedValue: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 22,
  },
  predictedLabel: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginVertical: 4,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  metricValue: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  metricDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#CBD5E1',
    marginHorizontal: 10,
  },
  descriptionText: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15,
    marginTop: 4,
  },
  thesisNoteCard: {
    flexDirection: 'row',
    backgroundColor: '#F0F9FF',
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    gap: 8,
    alignItems: 'flex-start',
  },
  thesisNoteText: {
    flex: 1,
    fontSize: 11,
    color: '#0369A1',
    lineHeight: 16,
  },
});
