import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StationTelemetry, STATUS_COLORS } from '../types/queue';

import { OpenStreetMap, OpenStreetMapRef } from './OpenStreetMap';

interface InteractiveMapProps {
  stations: StationTelemetry[];
  selectedStation: StationTelemetry | null;
  onSelectStation: (station: StationTelemetry) => void;
  onSimulatePulse: () => void;
}

const IBADAN_REGION = {
  latitude: 7.4443,
  longitude: 3.9003,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

const UI_CAMPUS_COORDS = {
  latitude: 7.4443,
  longitude: 3.9055,
  latitudeDelta: 0.035,
  longitudeDelta: 0.035,
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  stations,
  selectedStation,
  onSelectStation,
  onSimulatePulse,
}) => {
  const osmMapRef = useRef<OpenStreetMapRef>(null);
  const [showLegend, setShowLegend] = useState(false);
  const [controlsExpanded, setControlsExpanded] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [mapStyle, setMapStyle] = useState<'streets' | 'dark'>('streets');
  // Default to keyless OPEN_STREET_MAP for full real map without requiring Google Maps API key
  const [mapMode, setMapMode] = useState<'OSM' | 'RADAR'>('OSM');

  const handleZoomIn = () => {
    if (mapMode === 'OSM') {
      osmMapRef.current?.zoomIn();
    } else {
      setZoomScale((prev) => Math.min(Number((prev + 0.3).toFixed(1)), 2.2));
    }
  };

  const handleZoomOut = () => {
    if (mapMode === 'OSM') {
      osmMapRef.current?.zoomOut();
    } else {
      setZoomScale((prev) => Math.max(Number((prev - 0.3).toFixed(1)), 0.8));
    }
  };

  const handleResetZoom = () => {
    setZoomScale(1);
  };

  const toggleMapStyle = () => {
    const nextStyle = mapStyle === 'dark' ? 'streets' : 'dark';
    setMapStyle(nextStyle);
    osmMapRef.current?.setMapStyle(nextStyle);
  };

  const recenterToUICampus = () => {
    if (mapMode === 'OSM') {
      osmMapRef.current?.flyTo(UI_CAMPUS_COORDS.latitude, UI_CAMPUS_COORDS.longitude, 16);
      const uiStation = stations.find((s) => s.station_id === 'STN-001') || stations[0];
      if (uiStation) onSelectStation(uiStation);
    } else {
      setZoomScale(1.3);
      const uiStation = stations.find((s) => s.station_id === 'STN-001') || stations[0];
      if (uiStation) onSelectStation(uiStation);
    }
  };

  const recenterAllIbadan = () => {
    if (mapMode === 'OSM') {
      osmMapRef.current?.flyTo(IBADAN_REGION.latitude, IBADAN_REGION.longitude, 14);
    } else {
      setZoomScale(1);
    }
  };

  // Render the Visual Forecourt Radar Grid (Zero API Key Required, 100% Reliable on Android/iOS/Web)
  const renderRadarView = () => {
    return (
      <View style={styles.webMapContainer}>
        {/* Visual Map Forecourt Grid with Zoom Scale */}
        <View
          style={[
            styles.radarCanvas,
            {
              transform: [{ scale: zoomScale }],
            },
          ]}
        >
          {/* Simulated Expressway Arterial Roads */}
          <View style={styles.expresswayNorthSouth} />
          <View style={styles.expresswayEastWest} />
          <View style={styles.expresswayDiagonal} />

          {/* Road Corridor Text Labels */}
          <Text style={styles.roadLabelNorth}>▲ To Ojoo Expressway</Text>
          <Text style={styles.roadLabelSouth}>▼ To Mokola / Dugbe</Text>
          <Text style={styles.roadLabelWest}>◀ To Sango / Poly</Text>
          <Text style={styles.roadLabelEast}>To Bodija Market ▶</Text>

          {/* UI Campus Core Reference Landmark */}
          <View style={styles.uiCampusPill}>
            <Ionicons name="school" size={13} color="#93C5FD" />
            <Text style={styles.uiCampusText}>University of Ibadan (Main Gate)</Text>
          </View>

          {/* Station Markers in 2D Relative Forecourt Space */}
          {stations.map((stn) => {
            const minLat = 7.395;
            const maxLat = 7.475;
            const minLon = 3.875;
            const maxLon = 3.925;

            const topPercent = Math.max(
              12,
              Math.min(82, ((maxLat - stn.coordinates.latitude) / (maxLat - minLat)) * 75 + 10)
            );
            const leftPercent = Math.max(
              8,
              Math.min(80, ((stn.coordinates.longitude - minLon) / (maxLon - minLon)) * 74 + 10)
            );

            const isSelected = selectedStation?.station_id === stn.station_id;
            const statusColor = STATUS_COLORS[stn.latest_reading.status];

            return (
              <TouchableOpacity
                key={stn.station_id}
                style={[
                  styles.radarMarkerPill,
                  {
                    top: `${topPercent}%`,
                    left: `${leftPercent}%`,
                    borderColor: statusColor,
                    backgroundColor: isSelected ? statusColor : '#0F172A',
                    transform: [{ scale: isSelected ? 1.15 : 1 }],
                  },
                ]}
                onPress={() => onSelectStation(stn)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.radarMarkerIconCircle,
                    { backgroundColor: isSelected ? 'rgba(0,0,0,0.25)' : statusColor },
                  ]}
                >
                  <Ionicons name="flame" size={12} color="#FFFFFF" />
                </View>
                <View style={styles.radarMarkerTextContainer}>
                  <Text
                    style={[
                      styles.radarMarkerTitle,
                      { color: isSelected ? '#FFFFFF' : '#F8FAFC' },
                    ]}
                    numberOfLines={1}
                  >
                    {stn.brand}
                  </Text>
                  <Text
                    style={[
                      styles.radarMarkerWait,
                      { color: isSelected ? '#FFFFFF' : statusColor },
                    ]}
                  >
                    ~{stn.latest_reading.predicted_wait_time}m ({stn.latest_reading.queue_length} cars)
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderOsmMapView = () => {
    return (
      <OpenStreetMap
        ref={osmMapRef}
        stations={stations}
        selectedStation={selectedStation}
        onSelectStation={onSelectStation}
        mapStyle={mapStyle}
      />
    );
  };

  return (
    <View style={styles.container}>
      {mapMode === 'OSM' ? renderOsmMapView() : renderRadarView()}

      {/* Top Map Mode Switcher Pill */}
      <View style={styles.modeSwitcherOverlay}>
        <TouchableOpacity
          style={[
            styles.modeTabBtn,
            mapMode === 'OSM' && styles.modeTabBtnActive,
          ]}
          onPress={() => setMapMode('OSM')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="map"
            size={12}
            color={mapMode === 'OSM' ? '#FFFFFF' : '#94A3B8'}
          />
          <Text
            style={[
              styles.modeTabText,
              mapMode === 'OSM' && styles.modeTabTextActive,
            ]}
          >
            Live Map (OSM)
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.modeTabBtn,
            mapMode === 'RADAR' && styles.modeTabBtnActive,
          ]}
          onPress={() => setMapMode('RADAR')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="navigate"
            size={12}
            color={mapMode === 'RADAR' ? '#FFFFFF' : '#94A3B8'}
          />
          <Text
            style={[
              styles.modeTabText,
              mapMode === 'RADAR' && styles.modeTabTextActive,
            ]}
          >
            Forecourt Radar
          </Text>
        </TouchableOpacity>
      </View>

      {/* Floating Action Controls - Hidden Behind Chevron Toggle Button */}
      <View style={styles.floatingControls}>
        <TouchableOpacity
          style={[
            styles.chevronToggleBtn,
            controlsExpanded && styles.chevronToggleBtnActive,
          ]}
          onPress={() => setControlsExpanded((prev) => !prev)}
          accessibilityLabel="Toggle Map Controls"
          activeOpacity={0.8}
        >
          <Ionicons
            name={controlsExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={controlsExpanded ? '#FFFFFF' : '#2563EB'}
          />
        </TouchableOpacity>

        {controlsExpanded && (
          <View style={styles.controlsExpandedCol}>
            {/* Zoom In */}
            <TouchableOpacity
              style={styles.floatingBtn}
              onPress={handleZoomIn}
              accessibilityLabel="Zoom In"
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={20} color="#2563EB" />
            </TouchableOpacity>

            {/* Zoom Out */}
            <TouchableOpacity
              style={styles.floatingBtn}
              onPress={handleZoomOut}
              accessibilityLabel="Zoom Out"
              activeOpacity={0.8}
            >
              <Ionicons name="remove" size={20} color="#2563EB" />
            </TouchableOpacity>

            {/* Recenter UI Campus */}
            <TouchableOpacity
              style={styles.floatingBtn}
              onPress={recenterToUICampus}
              accessibilityLabel="Center on University of Ibadan"
              activeOpacity={0.8}
            >
              <Ionicons name="school-outline" size={18} color="#2563EB" />
            </TouchableOpacity>

            {/* Recenter All Ibadan */}
            <TouchableOpacity
              style={styles.floatingBtn}
              onPress={recenterAllIbadan}
              accessibilityLabel="Recenter Ibadan Corridor"
              activeOpacity={0.8}
            >
              <Ionicons name="locate-outline" size={18} color="#2563EB" />
            </TouchableOpacity>

            {/* Simulate Car Pulse */}
            <TouchableOpacity
              style={styles.floatingBtn}
              onPress={onSimulatePulse}
              accessibilityLabel="Simulate ESP32 IR Pulse"
              activeOpacity={0.8}
            >
              <Ionicons name="car-sport-outline" size={18} color="#2563EB" />
            </TouchableOpacity>

            {/* Toggle Map Theme (Street vs Dark) for OpenStreetMap */}
            {mapMode === 'OSM' && (
              <TouchableOpacity
                style={styles.floatingBtn}
                onPress={toggleMapStyle}
                accessibilityLabel="Toggle Street/Dark Theme"
                activeOpacity={0.8}
              >
                <Ionicons
                  name={mapStyle === 'dark' ? 'sunny-outline' : 'moon-outline'}
                  size={18}
                  color="#2563EB"
                />
              </TouchableOpacity>
            )}

            {/* Toggle Legend */}
            <TouchableOpacity
              style={[styles.floatingBtn, showLegend && styles.floatingBtnActive]}
              onPress={() => setShowLegend((prev) => !prev)}
              accessibilityLabel="Toggle Status Legend"
              activeOpacity={0.8}
            >
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={showLegend ? '#FFFFFF' : '#2563EB'}
              />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Zoom Indicator and Reset Pill */}
      {zoomScale !== 1 && (
        <TouchableOpacity
          style={styles.zoomResetPill}
          onPress={handleResetZoom}
          activeOpacity={0.8}
        >
          <Ionicons name="scan-outline" size={13} color="#FFFFFF" />
          <Text style={styles.zoomResetText}>{Math.round(zoomScale * 100)}% (Tap to Reset)</Text>
        </TouchableOpacity>
      )}

      {/* Legend Overlay Card */}
      {showLegend && (
        <View style={styles.legendCard}>
          <Text style={styles.legendTitle}>Line Guide</Text>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#16A34A' }]} />
            <Text style={styles.legendText}>Short Line: &lt;10 cars (Fast, &lt;15m)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#D97706' }]} />
            <Text style={styles.legendText}>Medium Line: 10–25 cars (15–30m)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#DC2626' }]} />
            <Text style={styles.legendText}>Long Line: &gt;25 cars (Slow, &gt;30m)</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFill,
  },
  modeSwitcherOverlay: {
    position: 'absolute',
    top: 10,
    left: 14,
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: 20,
    padding: 3,
    borderWidth: 1,
    borderColor: '#334155',
    zIndex: 25,
  },
  modeTabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 4,
  },
  modeTabBtnActive: {
    backgroundColor: '#2563EB',
  },
  modeTabText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '700',
  },
  modeTabTextActive: {
    color: '#FFFFFF',
  },
  floatingControls: {
    position: 'absolute',
    right: 14,
    top: 12,
    zIndex: 25,
    alignItems: 'center',
  },
  chevronToggleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
  },
  chevronToggleBtnActive: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
  },
  controlsExpandedCol: {
    gap: 8,
    marginTop: 8,
  },
  floatingBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  floatingBtnActive: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
  },
  zoomResetPill: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 5,
    borderWidth: 1,
    borderColor: '#334155',
    zIndex: 25,
  },
  zoomResetText: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
  },
  legendCard: {
    position: 'absolute',
    left: 14,
    top: 50,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    minWidth: 185,
    zIndex: 30,
  },
  legendTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3,
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '600',
  },
  // Radar Forecourt Canvas Styles
  webMapContainer: {
    flex: 1,
    backgroundColor: '#090D16',
    position: 'relative',
  },
  radarCanvas: {
    flex: 1,
    position: 'relative',
    margin: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    backgroundColor: '#0F172A',
    overflow: 'hidden',
  },
  expresswayNorthSouth: {
    position: 'absolute',
    left: '52%',
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: '#334155',
    transform: [{ translateX: -2 }],
  },
  expresswayEastWest: {
    position: 'absolute',
    top: '48%',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#334155',
    transform: [{ translateY: -2 }],
  },
  expresswayDiagonal: {
    position: 'absolute',
    top: '30%',
    left: '20%',
    width: '60%',
    height: 2,
    backgroundColor: '#1E293B',
    transform: [{ rotate: '-25deg' }],
  },
  roadLabelNorth: {
    position: 'absolute',
    top: 10,
    left: '54%',
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    backgroundColor: '#0B1120',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roadLabelSouth: {
    position: 'absolute',
    bottom: 10,
    left: '54%',
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    backgroundColor: '#0B1120',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roadLabelWest: {
    position: 'absolute',
    top: '49%',
    left: 8,
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    backgroundColor: '#0B1120',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  roadLabelEast: {
    position: 'absolute',
    top: '49%',
    right: 8,
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    backgroundColor: '#0B1120',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  uiCampusPill: {
    position: 'absolute',
    top: '44%',
    left: '38%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3B82F6',
    gap: 4,
    zIndex: 5,
  },
  uiCampusText: {
    color: '#DBEAFE',
    fontSize: 9,
    fontWeight: '800',
  },
  radarMarkerPill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 2,
    gap: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 6,
    zIndex: 10,
  },
  radarMarkerIconCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radarMarkerTextContainer: {
    flexDirection: 'column',
  },
  radarMarkerTitle: {
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 12,
  },
  radarMarkerWait: {
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 11,
  },
});
