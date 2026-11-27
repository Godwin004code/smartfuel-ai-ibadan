import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  StationTelemetry,
  MotoristFeedback,
  ESP32LivePacket,
} from '../types/queue';
import { queueApi, ApiMode } from '../services/queueApi';
import { INITIAL_STATIONS, INITIAL_FEEDBACK } from '../data/mockStations';

interface QueueContextType {
  stations: StationTelemetry[];
  selectedStation: StationTelemetry | null;
  setSelectedStation: (station: StationTelemetry | null) => void;
  isLoading: boolean;
  isSyncing: boolean;
  backendConnected: boolean;
  countdown: number;
  lastUpdated: string;
  apiMode: ApiMode;
  setApiMode: (mode: ApiMode) => void;
  backendUrl: string;
  setBackendUrl: (url: string) => void;
  feedbacks: MotoristFeedback[];
  submitFeedback: (feedback: { station_id: string; station_name: string; rating: number; comment: string; driver_type?: MotoristFeedback['driver_type'] }) => Promise<void>;
  updateStationConfig: (stationId: string, updates: Partial<StationTelemetry>) => Promise<void>;
  simulateSensorPulse: (stationId?: string) => void;
  triggerPeakSurge: () => void;
  refreshNow: () => Promise<void>;
  lastLivePacket: ESP32LivePacket;
  getStationById: (id: string) => StationTelemetry | undefined;
}

const QueueContext = createContext<QueueContextType | undefined>(undefined);

export const QueueProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stations, setStations] = useState<StationTelemetry[]>(INITIAL_STATIONS);
  const [selectedStation, setSelectedStation] = useState<StationTelemetry | null>(INITIAL_STATIONS[0] || null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [backendConnected, setBackendConnected] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(3);
  const [lastUpdated, setLastUpdated] = useState<string>('Just now');
  const [apiMode, setApiModeState] = useState<ApiMode>('FASTAPI');
  const [backendUrl, setBackendUrlState] = useState<string>('http://192.168.0.141:8000');
  const [feedbacks, setFeedbacks] = useState<MotoristFeedback[]>(INITIAL_FEEDBACK);
  const [lastLivePacket, setLastLivePacket] = useState<ESP32LivePacket>(queueApi.getLastLivePacket());

  // Ref to hold countdown interval
  const countdownTimerRef = useRef<any>(null);
  const pollIntervalSeconds = apiMode === 'FASTAPI' ? 3 : 15;

  const fetchTelemetry = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsSyncing(true);
    try {
      if (queueApi.getMode() === 'SIMULATED') {
        const data = queueApi.simulateTelemetryTick();
        setStations(data);
        setBackendConnected(false);
        if (selectedStation) {
          const fresh = data.find((s) => s.station_id === selectedStation.station_id);
          if (fresh) setSelectedStation(fresh);
        }
      } else {
        const data = await queueApi.getQueueStatus();
        setStations(data);
        setBackendConnected(queueApi.isBackendReachable());
        if (selectedStation) {
          const fresh = data.find((s) => s.station_id === selectedStation.station_id);
          if (fresh) setSelectedStation(fresh);
        }
      }
      setLastLivePacket(queueApi.getLastLivePacket());
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (e) {
      console.error('Error fetching queue status:', e);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
      setCountdown(queueApi.getMode() === 'FASTAPI' ? 3 : 15);
    }
  }, [selectedStation]);

  // Initial load
  useEffect(() => {
    (async () => {
      const initialData = await queueApi.getQueueStatus();
      setStations(initialData);
      setBackendConnected(queueApi.isBackendReachable());
      setLastLivePacket(queueApi.getLastLivePacket());
      if (initialData.length > 0) {
        setSelectedStation(initialData[0]);
      }
      const initialFeedbacks = await queueApi.getFeedbacks();
      setFeedbacks(initialFeedbacks);
      setIsLoading(false);
      setLastUpdated(new Date().toLocaleTimeString());
    })();
  }, []);

  // Polling Cycle & Countdown
  useEffect(() => {
    setCountdown(pollIntervalSeconds);
    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchTelemetry(true);
          return pollIntervalSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [fetchTelemetry, pollIntervalSeconds]);

  const setApiMode = (newMode: ApiMode) => {
    queueApi.setMode(newMode);
    setApiModeState(newMode);
    fetchTelemetry(false);
  };

  const setBackendUrl = (url: string) => {
    queueApi.setBaseUrl(url);
    setBackendUrlState(url);
    if (queueApi.getMode() === 'FASTAPI') {
      fetchTelemetry(false);
    }
  };

  const refreshNow = async () => {
    await fetchTelemetry(false);
  };

  const simulateSensorPulse = (stationId?: string) => {
    const updated = queueApi.triggerManualSensorPulse(stationId);
    setStations(updated);
    setLastLivePacket(queueApi.getLastLivePacket());
    if (selectedStation) {
      const fresh = updated.find((s) => s.station_id === selectedStation.station_id);
      if (fresh) setSelectedStation(fresh);
    }
  };

  const triggerPeakSurge = () => {
    const updated = queueApi.triggerPeakSurge();
    setStations(updated);
    if (selectedStation) {
      const fresh = updated.find((s) => s.station_id === selectedStation.station_id);
      if (fresh) setSelectedStation(fresh);
    }
  };

  const submitFeedback = async (feedbackData: {
    station_id: string;
    station_name: string;
    rating: number;
    comment: string;
    driver_type?: MotoristFeedback['driver_type'];
  }) => {
    const newFeedback = await queueApi.submitFeedback(feedbackData);
    setFeedbacks((prev) => [newFeedback, ...prev]);
  };

  const updateStationConfig = async (
    stationId: string,
    updates: Partial<StationTelemetry>
  ) => {
    const updated = await queueApi.updateStationConfig(stationId, updates);
    setStations((prev) =>
      prev.map((s) => (s.station_id === stationId ? updated : s))
    );
    if (selectedStation?.station_id === stationId) {
      setSelectedStation(updated);
    }
  };

  const getStationById = (id: string) => {
    return stations.find((s) => s.station_id === id);
  };

  return (
    <QueueContext.Provider
      value={{
        stations,
        selectedStation,
        setSelectedStation,
        isLoading,
        isSyncing,
        backendConnected,
        countdown,
        lastUpdated,
        apiMode,
        setApiMode,
        backendUrl,
        setBackendUrl,
        feedbacks,
        submitFeedback,
        updateStationConfig,
        simulateSensorPulse,
        triggerPeakSurge,
        refreshNow,
        lastLivePacket,
        getStationById,
      }}
    >
      {children}
    </QueueContext.Provider>
  );
};

export const useQueue = () => {
  const context = useContext(QueueContext);
  if (!context) {
    throw new Error('useQueue must be used within a QueueProvider');
  }
  return context;
};
