import {
  StationTelemetry,
  HistoryDataPoint,
  MotoristFeedback,
  QueueStatus,
  ESP32LivePacket,
} from '../types/queue';
import {
  INITIAL_STATIONS,
  INITIAL_FEEDBACK,
  calculateQueueStatus,
  estimateXGBoostWaitTime,
} from '../data/mockStations';

export type ApiMode = 'SIMULATED' | 'FASTAPI';

class QueueApiService {
  private mode: ApiMode = 'FASTAPI';
  private baseUrl: string = 'http://192.168.0.141:8000';
  private backendReachable: boolean = false;
  private stations: StationTelemetry[] = JSON.parse(JSON.stringify(INITIAL_STATIONS));
  private feedbacks: MotoristFeedback[] = JSON.parse(JSON.stringify(INITIAL_FEEDBACK));
  private lastLivePacket: ESP32LivePacket = {
    node_id: 'ESP32-NODE-01',
    station_id: 'STN-001',
    timestamp: new Date().toISOString(),
    gpio_ir_entry_pulses: 0,
    gpio_ir_exit_pulses: 0,
    current_count: 0,
    rssi_dbm: -64,
    battery_voltage: 4.12,
  };

  private async requestJson<T>(path: string, options?: RequestInit): Promise<T> {
    const cleanBase = this.baseUrl.replace(/\/+$/, '');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch(`${cleanBase}${path}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(options?.headers || {}),
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} on ${path}`);
      }
      this.backendReachable = true;
      return (await response.json()) as T;
    } catch (err) {
      this.backendReachable = false;
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  public isBackendReachable(): boolean {
    return this.backendReachable;
  }

  public getMode(): ApiMode {
    return this.mode;
  }

  public setMode(newMode: ApiMode) {
    this.mode = newMode;
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  public getLastLivePacket(): ESP32LivePacket {
    return this.lastLivePacket;
  }

  private syncLivePacketFromStations(stations: StationTelemetry[]) {
    const primary = stations[0];
    if (!primary) return;
    this.lastLivePacket = {
      node_id: primary.sensor_device.device_id,
      station_id: primary.station_id,
      timestamp: primary.latest_reading.timestamp,
      gpio_ir_entry_pulses: primary.latest_reading.entry_count,
      gpio_ir_exit_pulses: primary.latest_reading.exit_count,
      current_count: primary.latest_reading.queue_length,
      rssi_dbm: -64,
      battery_voltage: 4.12,
    };
  }

  /**
   * GET /api/v1/stations
   * Telemetry for all stations or a single station
   */
  public async getQueueStatus(stationId?: string): Promise<StationTelemetry[]> {
    if (this.mode === 'FASTAPI') {
      try {
        if (stationId) {
          const single = await this.requestJson<StationTelemetry>(`/api/v1/stations/${encodeURIComponent(stationId)}`);
          const idx = this.stations.findIndex((s) => s.station_id === stationId);
          if (idx !== -1) this.stations[idx] = single;
          this.syncLivePacketFromStations(this.stations);
          return [single];
        }
        const remoteStations = await this.requestJson<StationTelemetry[]>('/api/v1/stations');
        this.stations = remoteStations;
        this.syncLivePacketFromStations(remoteStations);
        return [...remoteStations];
      } catch (err) {
        console.warn('FastAPI getQueueStatus fallback to local cache:', err);
      }
    }

    if (stationId) {
      const match = this.stations.find((s) => s.station_id === stationId);
      return match ? [match] : [];
    }
    return [...this.stations];
  }

  /**
   * GET /api/queue-history?station_id=&hours=6
   * Historical 6-hour trend points
   */
  public async getQueueHistory(stationId: string, hours: number = 6): Promise<HistoryDataPoint[]> {
    if (this.mode === 'FASTAPI') {
      try {
        return await this.requestJson<HistoryDataPoint[]>(
          `/api/queue-history?station_id=${encodeURIComponent(stationId)}&hours=${hours}`
        );
      } catch (err) {
        console.warn('FastAPI getQueueHistory fallback:', err);
      }
    }
    const stn = this.stations.find((s) => s.station_id === stationId);
    return stn ? [...stn.history_6h] : [];
  }

  /**
   * POST /api/feedback
   * Motorist accuracy rating and comments
   */
  public async submitFeedback(
    feedback: Omit<MotoristFeedback, 'id' | 'timestamp'>
  ): Promise<MotoristFeedback> {
    if (this.mode === 'FASTAPI') {
      try {
        const created = await this.requestJson<MotoristFeedback>('/api/feedback', {
          method: 'POST',
          body: JSON.stringify(feedback),
        });
        this.feedbacks.unshift(created);
        return created;
      } catch (err) {
        console.warn('FastAPI submitFeedback fallback:', err);
      }
    }

    const newFeedback: MotoristFeedback = {
      ...feedback,
      id: `FDB-${Date.now().toString().slice(-4)}`,
      timestamp: 'Just now',
    };

    this.feedbacks.unshift(newFeedback);
    return newFeedback;
  }

  /**
   * GET /api/feedback
   */
  public async getFeedbacks(stationId?: string): Promise<MotoristFeedback[]> {
    if (this.mode === 'FASTAPI') {
      try {
        const remote = await this.requestJson<MotoristFeedback[]>('/api/feedback');
        this.feedbacks = remote;
        return stationId ? remote.filter((f) => f.station_id === stationId) : remote;
      } catch (err) {
        console.warn('FastAPI getFeedbacks fallback:', err);
      }
    }

    if (stationId) {
      return this.feedbacks.filter((f) => f.station_id === stationId);
    }
    return [...this.feedbacks];
  }

  /**
   * POST /api/station-config
   * Allows station operator to update metadata
   */
  public async updateStationConfig(
    stationId: string,
    updates: Partial<StationTelemetry>
  ): Promise<StationTelemetry> {
    if (this.mode === 'FASTAPI') {
      try {
        const updated = await this.requestJson<StationTelemetry>('/api/station-config', {
          method: 'POST',
          body: JSON.stringify({
            station_id: stationId,
            lane_count: updates.lane_count,
            pump_price_ngn: updates.pump_price_ngn,
            pms_available: updates.pms_available,
          }),
        });
        const idx = this.stations.findIndex((s) => s.station_id === stationId);
        if (idx !== -1) this.stations[idx] = updated;
        return updated;
      } catch (err) {
        console.warn('FastAPI updateStationConfig fallback:', err);
      }
    }

    const index = this.stations.findIndex((s) => s.station_id === stationId);
    if (index !== -1) {
      this.stations[index] = {
        ...this.stations[index],
        ...updates,
      };
      return { ...this.stations[index] };
    }
    throw new Error('Station not found');
  }

  /**
   * Dynamic Simulation Engine:
   * Perturbs queue_length by ±1 or ±2 vehicles, simulating live ESP32 IR beam interruption
   */
  public simulateTelemetryTick(): StationTelemetry[] {
    const now = new Date();
    const currentHour = now.getHours();

    this.stations = this.stations.map((stn) => {
      // Deterministic slight perturbation: -2 to +2
      const delta = Math.floor(Math.random() * 5) - 2;
      const newQueue = Math.max(1, stn.latest_reading.queue_length + delta);
      const newStatus = calculateQueueStatus(newQueue);

      const isEntryPulse = delta >= 0;
      const newEntry = isEntryPulse
        ? stn.latest_reading.entry_count + Math.max(1, delta)
        : stn.latest_reading.entry_count;
      const newExit = !isEntryPulse
        ? stn.latest_reading.exit_count + Math.abs(delta)
        : stn.latest_reading.exit_count;

      const newRollingAvg = Number(
        (0.85 * stn.latest_reading.rolling_avg_queue_15min + 0.15 * newQueue).toFixed(1)
      );

      // Micro perturbations in flow rates
      const rateJitter = (Math.random() * 0.2 - 0.1);
      const newEntryRate = Math.max(0.4, Number((stn.latest_reading.entry_rate_10min + rateJitter).toFixed(1)));
      const newExitRate = Math.max(0.5, Number((stn.latest_reading.exit_rate_10min - rateJitter).toFixed(1)));

      const predictedWait = estimateXGBoostWaitTime(
        newQueue,
        newRollingAvg,
        newEntryRate,
        newExitRate,
        currentHour
      );

      // Classical M/M/1 formula wait time: W = 1 / (mu - lambda) or N / mu
      const mu = newExitRate * stn.lane_count;
      const lambda = newEntryRate;
      const mm1Wait = mu > lambda
        ? Math.round((newQueue / Math.max(0.1, mu)) * 60)
        : Math.round(newQueue * 2.2);

      // Linear Regression comparison baseline
      const linearWait = Math.round(1.55 * newQueue + 2.1);

      // Update latest reading
      const updatedReading = {
        ...stn.latest_reading,
        timestamp: now.toISOString(),
        queue_length: newQueue,
        entry_count: newEntry,
        exit_count: newExit,
        rolling_avg_queue_15min: newRollingAvg,
        entry_rate_10min: newEntryRate,
        exit_rate_10min: newExitRate,
        predicted_wait_time: predictedWait,
        mm1_baseline_wait_time: mm1Wait,
        linear_reg_wait_time: linearWait,
        status: newStatus,
      };

      // Update recent history tail point
      const updatedHistory = [...stn.history_6h];
      if (updatedHistory.length > 0) {
        updatedHistory[updatedHistory.length - 1] = {
          time_label: 'Now',
          queue_length: newQueue,
          predicted_wait_time: predictedWait,
        };
      }

      return {
        ...stn,
        latest_reading: updatedReading,
        history_6h: updatedHistory,
      };
    });

    // Update live ESP32 packet for diagnostics inspector
    const primaryStn = this.stations[0];
    this.lastLivePacket = {
      node_id: primaryStn.sensor_device.device_id,
      station_id: primaryStn.station_id,
      timestamp: new Date().toISOString(),
      gpio_ir_entry_pulses: primaryStn.latest_reading.entry_count,
      gpio_ir_exit_pulses: primaryStn.latest_reading.exit_count,
      current_count: primaryStn.latest_reading.queue_length,
      rssi_dbm: -62 + Math.floor(Math.random() * 8 - 4),
      battery_voltage: 4.10 + Number((Math.random() * 0.08 - 0.04).toFixed(2)),
    };

    return [...this.stations];
  }

  /**
   * Force an immediate ESP32 pulse event for manual demo
   */
  public triggerManualSensorPulse(stationId?: string): StationTelemetry[] {
    const targetId = stationId || 'STN-001';
    const target = this.stations.find((s) => s.station_id === targetId);
    if (!target) return this.simulateTelemetryTick();

    const addCar = Math.random() > 0.4; // 60% chance new car enters
    const delta = addCar ? 1 : -1;
    const newQueue = Math.max(1, target.latest_reading.queue_length + delta);
    const newStatus = calculateQueueStatus(newQueue);
    const newRolling = Number(
      (0.8 * target.latest_reading.rolling_avg_queue_15min + 0.2 * newQueue).toFixed(1)
    );
    const newWait = estimateXGBoostWaitTime(
      newQueue,
      newRolling,
      target.latest_reading.entry_rate_10min,
      target.latest_reading.exit_rate_10min
    );

    target.latest_reading = {
      ...target.latest_reading,
      timestamp: new Date().toISOString(),
      queue_length: newQueue,
      entry_count: addCar ? target.latest_reading.entry_count + 1 : target.latest_reading.entry_count,
      exit_count: !addCar ? target.latest_reading.exit_count + 1 : target.latest_reading.exit_count,
      rolling_avg_queue_15min: newRolling,
      predicted_wait_time: newWait,
      status: newStatus,
    };

    return [...this.stations];
  }

  /**
   * Operator Diagnostic tool: Trigger peak rush surge
   */
  public triggerPeakSurge(): StationTelemetry[] {
    this.stations = this.stations.map((stn) => {
      const surgeQueue = Math.min(48, stn.latest_reading.queue_length + 10);
      const newStatus = calculateQueueStatus(surgeQueue);
      const newWait = estimateXGBoostWaitTime(
        surgeQueue,
        surgeQueue - 2,
        2.6,
        0.8,
        17 // 5 PM Evening peak
      );
      return {
        ...stn,
        latest_reading: {
          ...stn.latest_reading,
          timestamp: new Date().toISOString(),
          queue_length: surgeQueue,
          entry_rate_10min: 2.6,
          exit_rate_10min: 0.8,
          rolling_avg_queue_15min: surgeQueue - 2,
          predicted_wait_time: newWait,
          status: newStatus,
        },
      };
    });
    return [...this.stations];
  }
}

export const queueApi = new QueueApiService();
