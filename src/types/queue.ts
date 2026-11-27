export type QueueStatus = 'LOW' | 'MODERATE' | 'HIGH';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface SensorDevice {
  device_id: string;
  mac_address: string;
  status: 'ONLINE' | 'OFFLINE';
  last_seen: string;
  detection_accuracy: number;
  firmware_version?: string;
  payload_success_rate?: number;
  mean_latency_seconds?: number;
}

export interface Reading {
  reading_id: string;
  timestamp: string;
  queue_length: number;
  entry_count: number;
  exit_count: number;
  rolling_avg_queue_15min: number;
  entry_rate_10min: number;
  exit_rate_10min: number;
  hour_of_day: number;
  day_of_week: number;
  predicted_wait_time: number;
  mm1_baseline_wait_time: number;
  linear_reg_wait_time: number;
  status: QueueStatus;
}

export interface HistoryDataPoint {
  time_label: string;
  queue_length: number;
  predicted_wait_time: number;
}

export interface StationTelemetry {
  station_id: string;
  name: string;
  brand: 'Bovas' | 'NIPCO' | 'TotalEnergies' | 'NNPC Mega' | 'Mobil' | 'Conoil' | string;
  location: string;
  coordinates: Coordinates;
  lane_count: number;
  pms_available: boolean;
  pump_price_ngn: number;
  sensor_device: SensorDevice;
  latest_reading: Reading;
  history_6h: HistoryDataPoint[];
}

export interface MotoristFeedback {
  id: string;
  station_id: string;
  station_name: string;
  rating: number; // 1 to 5
  comment: string;
  timestamp: string;
  driver_type?: 'Private Motorist' | 'Commercial Taxi/Micra' | 'Keke/Okada Rider';
}

export interface MLModelBenchmark {
  model_name: string;
  mae: number;
  rmse?: number;
  r2: number;
  cv_score?: string;
  status: 'DEPLOYED' | 'BASELINE' | 'THEORETICAL';
}

export interface FeatureImportanceItem {
  feature_key: string;
  label: string;
  importance_percent: number;
  description: string;
}

export interface ESP32LivePacket {
  node_id: string;
  station_id: string;
  timestamp: string;
  gpio_ir_entry_pulses: number;
  gpio_ir_exit_pulses: number;
  current_count: number;
  rssi_dbm: number;
  battery_voltage?: number;
}

export const STATUS_COLORS = {
  LOW: '#16A34A',      // High-contrast Traffic Light Green
  MODERATE: '#D97706', // High-contrast Amber
  HIGH: '#DC2626',     // High-contrast Traffic Light Red
} as const;

export const STATUS_BG_COLORS = {
  LOW: '#DCFCE7',
  MODERATE: '#FEF3C7',
  HIGH: '#FEE2E2',
} as const;

export const STATUS_DESCRIPTIONS = {
  LOW: 'Low Queue (< 10 vehicles)',
  MODERATE: 'Moderate Queue (10 - 25 vehicles)',
  HIGH: 'High Queue (> 25 vehicles)',
} as const;
