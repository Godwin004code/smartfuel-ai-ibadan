import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQueue } from '../../src/context/QueueContext';
import { HeaderBar } from '../../src/components/HeaderBar';
import {
  ML_MODEL_BENCHMARKS,
  FEATURE_IMPORTANCES,
  INITIAL_STATIONS,
} from '../../src/data/mockStations';

export default function OperatorDiagnosticsScreen() {
  const {
    stations,
    updateStationConfig,
    triggerPeakSurge,
    lastLivePacket,
    backendUrl,
    setBackendUrl,
    apiMode,
    setApiMode,
    backendConnected,
  } = useQueue();

  const [urlDraft, setUrlDraft] = useState<string>(backendUrl);

  // Selected station for editing configuration
  const [selectedStationId, setSelectedStationId] = useState<string>(
    stations[0]?.station_id || INITIAL_STATIONS[0].station_id
  );

  const activeStation =
    stations.find((s) => s.station_id === selectedStationId) ||
    stations[0] ||
    INITIAL_STATIONS[0];

  // Form states for station config
  const [laneCount, setLaneCount] = useState<string>(
    String(activeStation?.lane_count || 4)
  );
  const [pumpPrice, setPumpPrice] = useState<string>(
    String(activeStation?.pump_price_ngn || 980)
  );
  const [pmsAvailable, setPmsAvailable] = useState<boolean>(
    activeStation?.pms_available ?? true
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string>('');

  const handleStationChange = (id: string) => {
    setSelectedStationId(id);
    const target = stations.find((s) => s.station_id === id);
    if (target) {
      setLaneCount(String(target.lane_count));
      setPumpPrice(String(target.pump_price_ngn));
      setPmsAvailable(target.pms_available);
    }
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      await updateStationConfig(selectedStationId, {
        lane_count: parseInt(laneCount, 10) || activeStation.lane_count,
        pump_price_ngn: parseInt(pumpPrice, 10) || activeStation.pump_price_ngn,
        pms_available: pmsAvailable,
      });
      setSaveMessage('Configuration updated and synced to forecourt node!');
      setTimeout(() => setSaveMessage(''), 3500);
    } catch (err) {
      Alert.alert('Error', 'Unable to update forecourt configuration.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <HeaderBar />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header Card */}
        <View style={styles.topCard}>
          <View style={styles.roleBadge}>
            <Ionicons name="shield-checkmark" size={12} color="#1D4ED8" />
            <Text style={styles.roleBadgeText}>Actor: Station Operator / System Admin</Text>
          </View>
          <Text style={styles.pageTitle}>Forecourt Diagnostics & ML Dashboard</Text>
          <Text style={styles.pageSubtitle}>
            Chapter 4 Section 4.5.2 Diagnostics View: ESP32 IoT node telemetry, XGBoost evaluation metrics, and forecourt configuration.
          </Text>
        </View>

        {/* SECTION A: ML MODEL EVALUATION METRICS CARD */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="bar-chart-outline" size={18} color="#2563EB" />
              <Text style={styles.sectionTitle}>Section A: ML Model Evaluation Metrics</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Thesis benchmark results evaluated on Ibadan petrol station queue dataset
            </Text>
          </View>

          {/* Model Benchmark Table */}
          <View style={styles.tableCard}>
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.tableColHeader, { flex: 2 }]}>Model Paradigm</Text>
              <Text style={styles.tableColHeader}>MAE</Text>
              <Text style={styles.tableColHeader}>RMSE</Text>
              <Text style={styles.tableColHeader}>R²</Text>
              <Text style={styles.tableColHeader}>CV</Text>
            </View>

            {ML_MODEL_BENCHMARKS.map((m, idx) => (
              <View
                key={m.model_name}
                style={[
                  styles.tableDataRow,
                  m.status === 'DEPLOYED' && styles.tableDataRowDeployed,
                  idx === ML_MODEL_BENCHMARKS.length - 1 && styles.tableDataRowLast,
                ]}
              >
                <View style={{ flex: 2 }}>
                  <Text style={styles.modelTableName}>{m.model_name}</Text>
                  <Text style={styles.modelTableStatus}>{m.status}</Text>
                </View>
                <Text
                  style={[
                    styles.tableDataText,
                    m.status === 'DEPLOYED' && styles.textGreenBold,
                  ]}
                >
                  {m.mae}m
                </Text>
                <Text style={styles.tableDataText}>{m.rmse ?? '-'}m</Text>
                <Text
                  style={[
                    styles.tableDataText,
                    m.status === 'DEPLOYED' && styles.textGreenBold,
                  ]}
                >
                  {m.r2}
                </Text>
                <Text style={styles.tableDataTextSmall}>{m.cv_score?.replace(' (5-Fold)', '') ?? '-'}</Text>
              </View>
            ))}
          </View>

          {/* XGBoost Feature Importance Progress Bars */}
          <View style={styles.importanceContainer}>
            <Text style={styles.importanceTitle}>
              XGBoost Gini Feature Importance Breakdown (%)
            </Text>
            <Text style={styles.importanceSubtitle}>
              Relative contribution of engineered forecourt IoT variables
            </Text>

            <View style={styles.importanceList}>
              {FEATURE_IMPORTANCES.map((item) => (
                <View key={item.feature_key} style={styles.importanceItem}>
                  <View style={styles.importanceLabelRow}>
                    <Text style={styles.importanceName}>{item.label}</Text>
                    <Text style={styles.importanceVal}>{item.importance_percent}%</Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          width: `${item.importance_percent * 2.2}%`,
                          backgroundColor:
                            item.importance_percent > 30
                              ? '#2563EB'
                              : item.importance_percent > 15
                              ? '#0891B2'
                              : '#16A34A',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.importanceDesc}>{item.description}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* SECTION B: ESP32 + DUAL IR HARDWARE NODE STATUS */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="hardware-chip-outline" size={18} color="#2563EB" />
              <Text style={styles.sectionTitle}>Section B: ESP32 + Dual IR Node Telemetry</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Forecourt edge sensor deployment diagnostics & packet telemetry
            </Text>
          </View>

          {/* Live Backend Mode & URL Controls */}
          <View style={{ marginBottom: 14, padding: 12, backgroundColor: '#F8FAFC', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={styles.formFieldLabel}>Telemetry Data Source</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: apiMode === 'FASTAPI' ? (backendConnected ? '#16A34A' : '#D97706') : '#64748B' }}>
                {apiMode === 'FASTAPI' ? (backendConnected ? '● FastAPI Connected' : '● FastAPI Offline (Cached)') : '● Simulated Mode'}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              <TouchableOpacity
                style={[styles.selectStationChip, apiMode === 'FASTAPI' && styles.selectStationChipActive]}
                onPress={() => setApiMode('FASTAPI')}
              >
                <Text style={[styles.selectStationText, apiMode === 'FASTAPI' && styles.selectStationTextActive]}>
                  Live FastAPI Backend
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.selectStationChip, apiMode === 'SIMULATED' && styles.selectStationChipActive]}
                onPress={() => setApiMode('SIMULATED')}
              >
                <Text style={[styles.selectStationText, apiMode === 'SIMULATED' && styles.selectStationTextActive]}>
                  Simulated
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.formFieldLabel}>FastAPI Server URL</Text>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <TextInput
                style={[styles.formInput, { flex: 1 }]}
                value={urlDraft}
                onChangeText={setUrlDraft}
                placeholder="http://192.168.0.141:8000"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={[styles.selectStationChip, styles.selectStationChipActive, { paddingVertical: 10 }]}
                onPress={() => setBackendUrl(urlDraft.trim())}
              >
                <Text style={styles.selectStationTextActive}>Apply</Text>
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {[
                { label: 'LAN (192.168.0.141)', url: 'http://192.168.0.141:8000' },
                { label: 'Localhost (adb reverse)', url: 'http://localhost:8000' },
                { label: 'Emulator (10.0.2.2)', url: 'http://10.0.2.2:8000' },
              ].map((preset) => (
                <TouchableOpacity
                  key={preset.url}
                  style={[
                    styles.selectStationChip,
                    backendUrl === preset.url && styles.selectStationChipActive,
                    { paddingVertical: 5, paddingHorizontal: 8 },
                  ]}
                  onPress={() => {
                    setUrlDraft(preset.url);
                    setBackendUrl(preset.url);
                  }}
                >
                  <Text
                    style={[
                      styles.selectStationText,
                      backendUrl === preset.url && styles.selectStationTextActive,
                      { fontSize: 11 },
                    ]}
                  >
                    {preset.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Hardware Status Metrics Grid */}
          <View style={styles.hardwareGrid}>
            <View style={styles.hwMetricBox}>
              <Text style={styles.hwLabel}>Sensor Device ID</Text>
              <Text style={styles.hwValue}>{activeStation.sensor_device.device_id}</Text>
              <Text style={styles.hwSub}>{activeStation.sensor_device.firmware_version}</Text>
            </View>
            <View style={styles.hwMetricBox}>
              <Text style={styles.hwLabel}>ESP32 MAC Address</Text>
              <Text style={styles.hwValueMono}>{activeStation.sensor_device.mac_address}</Text>
              <Text style={styles.hwSub}>2.4GHz Wi-Fi Forecourt AP</Text>
            </View>
            <View style={styles.hwMetricBox}>
              <Text style={styles.hwLabel}>IR Detection Accuracy</Text>
              <Text style={[styles.hwValue, { color: '#16A34A' }]}>
                {activeStation.sensor_device.detection_accuracy}%
              </Text>
              <Text style={styles.hwSub}>Dual Beam Time-of-Flight</Text>
            </View>
            <View style={styles.hwMetricBox}>
              <Text style={styles.hwLabel}>HTTP Payload Success</Text>
              <Text style={[styles.hwValue, { color: '#16A34A' }]}>
                {activeStation.sensor_device.payload_success_rate}%
              </Text>
              <Text style={styles.hwSub}>Mean Latency: {activeStation.sensor_device.mean_latency_seconds}s</Text>
            </View>
          </View>

          {/* Live JSON Payload Inspector */}
          <View style={styles.payloadInspectorCard}>
            <View style={styles.inspectorHeader}>
              <View style={styles.inspectorTitleRow}>
                <View style={styles.greenPulse} />
                <Text style={styles.inspectorTitle}>
                  Live ESP32 JSON Stream (POST /api/queue-data)
                </Text>
              </View>
              <Text style={styles.inspectorSub}>10s interval</Text>
            </View>
            <View style={styles.jsonBox}>
              <Text style={styles.jsonText}>
                {JSON.stringify(lastLivePacket, null, 2)}
              </Text>
            </View>
          </View>
        </View>

        {/* SECTION C: REGISTER / UPDATE STATION CONFIGURATION FORM */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="settings-outline" size={18} color="#2563EB" />
              <Text style={styles.sectionTitle}>Section C: Forecourt Operations Control</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Update lane availability, PMS stock status, and trigger surge simulation
            </Text>
          </View>

          {/* Select Station to Edit */}
          <Text style={styles.formLabel}>Target Petrol Station:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stationSelectRow}
          >
            {stations.map((s) => (
              <TouchableOpacity
                key={s.station_id}
                style={[
                  styles.selectStationChip,
                  s.station_id === selectedStationId && styles.selectStationChipActive,
                ]}
                onPress={() => handleStationChange(s.station_id)}
              >
                <Text
                  style={[
                    styles.selectStationText,
                    s.station_id === selectedStationId && styles.selectStationTextActive,
                  ]}
                >
                  {s.brand} ({s.station_id})
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Form Fields */}
          <View style={styles.formRow}>
            <View style={styles.formFieldHalf}>
              <Text style={styles.formFieldLabel}>Working Pumps</Text>
              <TextInput
                style={styles.formInput}
                value={laneCount}
                onChangeText={setLaneCount}
                keyboardType="numeric"
                placeholder="4"
              />
            </View>

            <View style={styles.formFieldHalf}>
              <Text style={styles.formFieldLabel}>Petrol Price (₦/Litre)</Text>
              <TextInput
                style={styles.formInput}
                value={pumpPrice}
                onChangeText={setPumpPrice}
                keyboardType="numeric"
                placeholder="980"
              />
            </View>
          </View>

          <View style={styles.switchRow}>
            <View>
              <Text style={styles.switchTitle}>Petrol in Stock</Text>
              <Text style={styles.switchSubtitle}>
                Turn off if station is empty or out of petrol
              </Text>
            </View>
            <Switch
              value={pmsAvailable}
              onValueChange={setPmsAvailable}
              trackColor={{ false: '#CBD5E1', true: '#86EFAC' }}
              thumbColor={pmsAvailable ? '#16A34A' : '#94A3B8'}
            />
          </View>

          {saveMessage ? (
            <View style={styles.saveSuccessBanner}>
              <Ionicons name="checkmark-circle" size={16} color="#16A34A" />
              <Text style={styles.saveSuccessText}>{saveMessage}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.saveBtn, isSaving && { opacity: 0.6 }]}
            onPress={handleSaveConfig}
            disabled={isSaving}
          >
            <Ionicons name="save-outline" size={16} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>
              {isSaving ? 'Saving Updates...' : 'Save Station Updates'}
            </Text>
          </TouchableOpacity>

          {/* Simulated Peak Rush Trigger Button */}
          <View style={styles.surgeSection}>
            <Text style={styles.surgeTitle}>Simulation Experiment Tool:</Text>
            <Text style={styles.surgeSubtitle}>
              Simulate sudden urban rush (+10 cars at all stations) to test system response.
            </Text>
            <TouchableOpacity
              style={styles.surgeBtn}
              onPress={() => {
                triggerPeakSurge();
                Alert.alert(
                  'Rush Hour Simulated',
                  'Simulated rush (+10 cars) added across all stations. Check Home and Wait Times tabs to see the updated lines!'
                );
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="flash" size={16} color="#B45309" />
              <Text style={styles.surgeBtnText}>Simulate Rush Hour (+10 Cars)</Text>
            </TouchableOpacity>
          </View>

          {/* Edge Telemetry Architecture Info */}
          <View style={styles.edgeTelemetryNotice}>
            <View style={styles.edgeNoticeHeader}>
              <Ionicons name="shield-checkmark" size={15} color="#15803D" />
              <Text style={styles.edgeNoticeTitle}>
                Autonomous Forecourt Edge Node Mode
              </Text>
            </View>
            <Text style={styles.edgeNoticeText}>
              Operating 100% locally with high-fidelity simulated ESP32 + Dual IR differential sensors and calibrated XGBoost Regressor predictions (15-second NFR-3 telemetry cycle).
            </Text>
          </View>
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
  topCard: {
    marginBottom: 16,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 4,
    marginBottom: 6,
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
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
  sectionCard: {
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
  sectionHeader: {
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  tableCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    marginBottom: 16,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  tableColHeader: {
    flex: 1,
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  tableDataRow: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    alignItems: 'center',
  },
  tableDataRowDeployed: {
    backgroundColor: '#F0FDF4',
  },
  tableDataRowLast: {
    borderBottomWidth: 0,
  },
  modelTableName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  modelTableStatus: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '600',
  },
  tableDataText: {
    flex: 1,
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
  },
  tableDataTextSmall: {
    flex: 1,
    fontSize: 10,
    color: '#64748B',
  },
  textGreenBold: {
    color: '#15803D',
    fontWeight: '800',
  },
  importanceContainer: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  importanceTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  importanceSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 10,
  },
  importanceList: {
    gap: 10,
  },
  importanceItem: {},
  importanceLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  importanceName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  importanceVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2563EB',
  },
  progressBarBg: {
    height: 7,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  importanceDesc: {
    fontSize: 9,
    color: '#94A3B8',
    marginTop: 2,
  },
  hardwareGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  hwMetricBox: {
    width: '48.5%',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  hwLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  hwValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginVertical: 2,
  },
  hwValueMono: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginVertical: 2,
  },
  hwSub: {
    fontSize: 9,
    color: '#94A3B8',
  },
  payloadInspectorCard: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 12,
  },
  inspectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  inspectorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greenPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
  },
  inspectorTitle: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
  },
  inspectorSub: {
    color: '#94A3B8',
    fontSize: 10,
  },
  jsonBox: {
    backgroundColor: '#030712',
    borderRadius: 8,
    padding: 10,
  },
  jsonText: {
    color: '#4ADE80',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontSize: 11,
    lineHeight: 16,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  stationSelectRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  selectStationChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  selectStationChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
  },
  selectStationText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  selectStationTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  formRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  formFieldHalf: {
    flex: 1,
  },
  formFieldLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 4,
  },
  formInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  switchTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  switchSubtitle: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  saveSuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    padding: 8,
    borderRadius: 8,
    gap: 6,
    marginBottom: 10,
  },
  saveSuccessText: {
    fontSize: 12,
    color: '#15803D',
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  surgeSection: {
    marginTop: 16,
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  surgeTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400E',
  },
  surgeSubtitle: {
    fontSize: 10,
    color: '#B45309',
    lineHeight: 14,
    marginVertical: 4,
  },
  surgeBtn: {
    backgroundColor: '#F59E0B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
    marginTop: 6,
  },
  surgeBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  edgeTelemetryNotice: {
    marginTop: 16,
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  edgeNoticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  edgeNoticeTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#15803D',
  },
  edgeNoticeText: {
    fontSize: 11,
    color: '#166534',
    lineHeight: 15,
  },
});
