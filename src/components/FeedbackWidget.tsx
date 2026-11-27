import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MotoristFeedback } from '../types/queue';
import { useQueue } from '../context/QueueContext';

interface FeedbackWidgetProps {
  stationId: string;
  stationName: string;
}

export const FeedbackWidget: React.FC<FeedbackWidgetProps> = ({
  stationId,
  stationName,
}) => {
  const { feedbacks, submitFeedback } = useQueue();
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [driverType, setDriverType] = useState<MotoristFeedback['driver_type']>('Private Motorist');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);

  const stationFeedbacks = feedbacks.filter((f) => f.station_id === stationId);

  const handleSubmit = async () => {
    if (!comment.trim()) {
      Alert.alert('Feedback Required', 'Please enter a brief comment on the wait time accuracy.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitFeedback({
        station_id: stationId,
        station_name: stationName,
        rating,
        comment: comment.trim(),
        driver_type: driverType,
      });
      setComment('');
      setSubmittedSuccess(true);
      setTimeout(() => setSubmittedSuccess(false), 4000);
    } catch (e) {
      Alert.alert('Error', 'Unable to submit feedback at this moment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const driverOptions: MotoristFeedback['driver_type'][] = [
    'Private Motorist',
    'Commercial Taxi/Micra',
    'Keke/Okada Rider',
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="chatbubbles-outline" size={18} color="#2563EB" />
          <Text style={styles.title}>Driver Wait Time Report</Text>
        </View>
        <Text style={styles.subtitle}>
          Help other drivers: tell us how long you waited to buy petrol
        </Text>
      </View>

      {/* Interactive 5-Star Rating Selector */}
      <View style={styles.ratingSection}>
        <Text style={styles.ratingPrompt}>
          How accurate was our estimated wait time?
        </Text>
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => setRating(star)}
              style={styles.starBtn}
              activeOpacity={0.7}
            >
              <Ionicons
                name={star <= rating ? 'star' : 'star-outline'}
                size={28}
                color={star <= rating ? '#EAB308' : '#CBD5E1'}
              />
            </TouchableOpacity>
          ))}
          <Text style={styles.ratingText}>
            {rating === 5
              ? 'Spot On! (5/5)'
              : rating === 4
              ? 'Very Close (4/5)'
              : rating === 3
              ? 'About Right (3/5)'
              : rating === 2
              ? 'Waited Longer (2/5)'
              : 'Wrong Time (1/5)'}
          </Text>
        </View>
      </View>

      {/* Driver Category Chips */}
      <View style={styles.driverTypeSection}>
        <Text style={styles.inputLabel}>Vehicle Type:</Text>
        <View style={styles.driverChipsRow}>
          {driverOptions.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[
                styles.driverChip,
                driverType === opt && styles.driverChipActive,
              ]}
              onPress={() => setDriverType(opt)}
            >
              <Text
                style={[
                  styles.driverChipText,
                  driverType === opt && styles.driverChipTextActive,
                ]}
              >
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Comment Input */}
      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>Your experience (How long you waited):</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. Waited about 15 minutes, 4 pumps were selling fast..."
          placeholderTextColor="#94A3B8"
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={2}
        />
      </View>

      {submittedSuccess && (
        <View style={styles.successNotice}>
          <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
          <Text style={styles.successNoticeText}>
            Thank you! Your report has been saved to help other drivers.
          </Text>
        </View>
      )}

      {/* Submit Button */}
      <TouchableOpacity
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={isSubmitting}
        activeOpacity={0.8}
      >
        <Ionicons name="paper-plane-outline" size={16} color="#FFFFFF" />
        <Text style={styles.submitBtnText}>
          {isSubmitting ? 'Sending Report...' : 'Send Driver Report'}
        </Text>
      </TouchableOpacity>

      {/* Recent Feedback Reviews */}
      <View style={styles.reviewsListSection}>
        <Text style={styles.reviewsHeader}>
          Recent Driver Reports ({stationFeedbacks.length})
        </Text>

        {stationFeedbacks.length === 0 ? (
          <Text style={styles.emptyText}>
            No driver reports for this station yet. Be the first to share!
          </Text>
        ) : (
          stationFeedbacks.map((f) => (
            <View key={f.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <View style={styles.starsMini}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Ionicons
                      key={s}
                      name={s <= f.rating ? 'star' : 'star-outline'}
                      size={12}
                      color={s <= f.rating ? '#EAB308' : '#CBD5E1'}
                    />
                  ))}
                </View>
                {f.driver_type && (
                  <View style={styles.driverBadge}>
                    <Text style={styles.driverBadgeText}>{f.driver_type}</Text>
                  </View>
                )}
                <Text style={styles.reviewTime}>{f.timestamp}</Text>
              </View>
              <Text style={styles.reviewComment}>{f.comment}</Text>
            </View>
          ))
        )}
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
    marginBottom: 20,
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
  ratingSection: {
    marginBottom: 12,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  ratingPrompt: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starBtn: {
    padding: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginLeft: 8,
  },
  driverTypeSection: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 6,
  },
  driverChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  driverChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  driverChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
  },
  driverChipText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  driverChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  inputSection: {
    marginBottom: 12,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    fontSize: 13,
    color: '#0F172A',
    minHeight: 54,
    textAlignVertical: 'top',
  },
  successNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    padding: 8,
    borderRadius: 8,
    gap: 6,
    marginBottom: 10,
  },
  successNoticeText: {
    fontSize: 12,
    color: '#15803D',
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  reviewsListSection: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  reviewsHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  reviewCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  starsMini: {
    flexDirection: 'row',
    gap: 2,
  },
  driverBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  driverBadgeText: {
    fontSize: 9,
    color: '#334155',
    fontWeight: '700',
  },
  reviewTime: {
    fontSize: 10,
    color: '#94A3B8',
    marginLeft: 'auto',
  },
  reviewComment: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 16,
  },
});
