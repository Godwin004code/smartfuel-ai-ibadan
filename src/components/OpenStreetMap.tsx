import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
  useMemo,
} from 'react';
import {
  View,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Text,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { StationTelemetry, STATUS_COLORS } from '../types/queue';

export interface OpenStreetMapRef {
  zoomIn: () => void;
  zoomOut: () => void;
  flyTo: (lat: number, lng: number, zoom?: number) => void;
  setMapStyle: (style: 'streets' | 'dark') => void;
}

export interface OpenStreetMapProps {
  stations: StationTelemetry[];
  selectedStation: StationTelemetry | null;
  onSelectStation: (station: StationTelemetry) => void;
  mapStyle?: 'streets' | 'dark';
}

function formatStationsData(stations: StationTelemetry[]) {
  return stations.map((s) => ({
    id: s.station_id,
    brand: s.brand,
    lat: s.coordinates.latitude,
    lng: s.coordinates.longitude,
    wait: s.latest_reading.predicted_wait_time,
    queue: s.latest_reading.queue_length,
    status: s.latest_reading.status,
    color: STATUS_COLORS[s.latest_reading.status] || '#16A34A',
  }));
}

function buildLeafletHtml(
  initialStationsJson: string,
  initialSelectedId: string | null,
  initialStyle: 'streets' | 'dark',
  cartoApiKey: string
) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Ibadan SmartFuel OpenStreetMap</title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <style>
    * {
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: #0F172A;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      user-select: none;
      -webkit-user-select: none;
    }
    #map {
      width: 100%;
      height: 100%;
      background-color: #0F172A;
    }
    .station-marker-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px;
      background: #0F172A;
      border: 2px solid #2563EB;
      border-radius: 18px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.6);
      white-space: nowrap;
      cursor: pointer;
      transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.18s ease;
    }
    .station-marker-pill:active {
      transform: scale(0.95);
    }
    .station-marker-pill.selected {
      transform: scale(1.18);
      box-shadow: 0 0 16px rgba(255, 255, 255, 0.45), 0 6px 16px rgba(0,0,0,0.8);
      z-index: 1000 !important;
    }
    .marker-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .marker-brand {
      font-size: 11px;
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.2px;
    }
    .marker-wait {
      font-size: 10px;
      font-weight: 700;
      line-height: 1;
      padding: 2px 4px;
      border-radius: 6px;
    }
    .ui-campus-landmark {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #1E3A8A;
      border: 1.5px solid #3B82F6;
      color: #DBEAFE;
      padding: 3px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 800;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0,0,0,0.45);
      pointer-events: none;
    }
    .leaflet-control-attribution {
      background: rgba(15, 23, 42, 0.8) !important;
      color: #94A3B8 !important;
      font-size: 9px !important;
      padding: 2px 6px !important;
      border-top-left-radius: 6px !important;
    }
    .leaflet-control-attribution a {
      color: #60A5FA !important;
      text-decoration: none !important;
    }
    .leaflet-control-zoom {
      display: none !important;
    }
    .leaflet-tile {
      filter: brightness(0.95) contrast(1.05);
    }
  </style>
</head>
<body>
  <div id="map"></div>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <script>
    (function() {
      let map = null;
      let currentTileLayer = null;
      let markers = {};
      let currentStyle = ${JSON.stringify(initialStyle)};
      const initialStations = ${initialStationsJson};
      const initialSelectedId = ${JSON.stringify(initialSelectedId)};

      const cartoApiKey = ${JSON.stringify(cartoApiKey)};
      const keySuffix = cartoApiKey ? '?key=' + encodeURIComponent(cartoApiKey) : '';
      const TILE_URLS = {
        streets: 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png' + keySuffix,
        dark: 'https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png' + keySuffix,
        osm: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
      };

      function createTileLayer(styleName) {
        const tileUrl = TILE_URLS[styleName] || TILE_URLS.streets;
        return L.tileLayer(tileUrl, {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        });
      }

      function notifyRN(payload) {
        const str = JSON.stringify(payload);
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(str);
        } else if (window.parent && window.parent.postMessage) {
          window.parent.postMessage(str, '*');
        }
      }

      function initMap() {
        // Center on Ibadan metropolitan corridor (UI Campus area)
        map = L.map('map', {
          center: [7.4443, 3.9003],
          zoom: 14,
          zoomControl: false,
          attributionControl: true
        });

        currentTileLayer = createTileLayer(currentStyle).addTo(map);

        // University of Ibadan Landmark Pin
        const uiIcon = L.divIcon({
          className: 'ui-campus-icon-wrap',
          html: '<div class="ui-campus-landmark">🎓 University of Ibadan</div>',
          iconSize: [160, 22],
          iconAnchor: [80, 11]
        });
        L.marker([7.4443, 3.9055], { icon: uiIcon, interactive: false }).addTo(map);

        renderStations(initialStations, initialSelectedId);

        setTimeout(function() {
          if (map) map.invalidateSize();
        }, 250);
        window.addEventListener('resize', function() {
          if (map) map.invalidateSize();
        });
      }

      function renderStations(stationsList, selectedId) {
        if (!map || !Array.isArray(stationsList)) return;

        stationsList.forEach(function(stn) {
          const isSelected = stn.id === selectedId;
          const statusColor = stn.color || '#16A34A';
          const bgColor = isSelected ? statusColor : '#0F172A';
          const textColor = isSelected ? '#FFFFFF' : '#F8FAFC';
          const waitBg = isSelected ? 'rgba(0,0,0,0.3)' : statusColor;

          const html = 
            '<div class="station-marker-pill ' + (isSelected ? 'selected' : '') + '" style="border-color: ' + statusColor + '; background: ' + bgColor + ';">' +
              '<span class="marker-dot" style="background: ' + (isSelected ? '#FFFFFF' : statusColor) + ';"></span>' +
              '<span class="marker-brand" style="color: ' + textColor + ';">' + stn.brand + '</span>' +
              '<span class="marker-wait" style="background: ' + waitBg + '; color: #FFFFFF;">~' + stn.wait + 'm</span>' +
            '</div>';

          const icon = L.divIcon({
            className: 'station-div-icon-wrap',
            html: html,
            iconSize: [120, 32],
            iconAnchor: [60, 16]
          });

          if (markers[stn.id]) {
            markers[stn.id].setIcon(icon);
            markers[stn.id].setLatLng([stn.lat, stn.lng]);
            if (isSelected) {
              markers[stn.id].setZIndexOffset(1000);
            } else {
              markers[stn.id].setZIndexOffset(0);
            }
          } else {
            const m = L.marker([stn.lat, stn.lng], { icon: icon });
            m.on('click', function() {
              notifyRN({ type: 'SELECT_STATION', stationId: stn.id });
            });
            m.addTo(map);
            if (isSelected) m.setZIndexOffset(1000);
            markers[stn.id] = m;
          }
        });
      }

      window.updateStations = function(newStations, selId) {
        renderStations(newStations, selId);
      };

      window.flyToLocation = function(lat, lng, zoom) {
        if (map) {
          map.flyTo([lat, lng], zoom || 15, { duration: 1.1 });
        }
      };

      window.mapZoomIn = function() {
        if (map) map.zoomIn();
      };

      window.mapZoomOut = function() {
        if (map) map.zoomOut();
      };

      window.setMapStyle = function(styleName) {
        if (!map) return;
        if (currentTileLayer) {
          map.removeLayer(currentTileLayer);
        }
        currentTileLayer = createTileLayer(styleName).addTo(map);
        currentStyle = styleName;
      };

      // Listen for web iframe messages
      window.addEventListener('message', function(e) {
        try {
          const msg = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
          if (!msg) return;
          if (msg.type === 'UPDATE_DATA') {
            window.updateStations(msg.stations, msg.selectedStationId);
          } else if (msg.type === 'FLY_TO') {
            window.flyToLocation(msg.lat, msg.lng, msg.zoom);
          } else if (msg.type === 'ZOOM_IN') {
            window.mapZoomIn();
          } else if (msg.type === 'ZOOM_OUT') {
            window.mapZoomOut();
          } else if (msg.type === 'SET_STYLE') {
            window.setMapStyle(msg.style);
          }
        } catch (err) {}
      });

      // Initialize once DOM is ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMap);
      } else {
        initMap();
      }
    })();
  </script>
</body>
</html>`;
}

export const OpenStreetMap = forwardRef<OpenStreetMapRef, OpenStreetMapProps>(
  (
    {
      stations,
      selectedStation,
      onSelectStation,
      mapStyle = 'streets',
    },
    ref
  ) => {
    const webViewRef = useRef<WebView<unknown>>(null);
    const iframeRef = useRef<HTMLIFrameElement | null>(null);

    const formattedStations = useMemo(
      () => formatStationsData(stations),
      [stations]
    );

    const initialStationsJson = useMemo(
      () => JSON.stringify(formattedStations),
      []
    );

    const cartoApiKey = process.env.EXPO_PUBLIC_CARTO_API_KEY ?? '';

    const htmlContent = useMemo(() => {
      return buildLeafletHtml(
        initialStationsJson,
        selectedStation?.station_id ?? null,
        mapStyle,
        cartoApiKey
      );
    }, [initialStationsJson, mapStyle, cartoApiKey]);

    // Expose imperative methods to parent components
    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        if (Platform.OS === 'web') {
          iframeRef.current?.contentWindow?.postMessage({ type: 'ZOOM_IN' }, '*');
        } else {
          webViewRef.current?.injectJavaScript('window.mapZoomIn && window.mapZoomIn(); true;');
        }
      },
      zoomOut: () => {
        if (Platform.OS === 'web') {
          iframeRef.current?.contentWindow?.postMessage({ type: 'ZOOM_OUT' }, '*');
        } else {
          webViewRef.current?.injectJavaScript('window.mapZoomOut && window.mapZoomOut(); true;');
        }
      },
      flyTo: (lat: number, lng: number, zoom?: number) => {
        if (Platform.OS === 'web') {
          iframeRef.current?.contentWindow?.postMessage(
            { type: 'FLY_TO', lat, lng, zoom: zoom || 15 },
            '*'
          );
        } else {
          webViewRef.current?.injectJavaScript(
            `window.flyToLocation && window.flyToLocation(${lat}, ${lng}, ${zoom || 15}); true;`
          );
        }
      },
      setMapStyle: (style: 'streets' | 'dark') => {
        if (Platform.OS === 'web') {
          iframeRef.current?.contentWindow?.postMessage(
            { type: 'SET_STYLE', style },
            '*'
          );
        } else {
          webViewRef.current?.injectJavaScript(
            `window.setMapStyle && window.setMapStyle('${style}'); true;`
          );
        }
      },
    }));

    // Reactively update stations and selection inside the map without full page reload
    useEffect(() => {
      const selectedId = selectedStation?.station_id ?? null;
      if (Platform.OS === 'web') {
        iframeRef.current?.contentWindow?.postMessage(
          {
            type: 'UPDATE_DATA',
            stations: formattedStations,
            selectedStationId: selectedId,
          },
          '*'
        );
      } else {
        const js = `window.updateStations && window.updateStations(${JSON.stringify(
          formattedStations
        )}, ${JSON.stringify(selectedId)}); true;`;
        webViewRef.current?.injectJavaScript(js);
      }
    }, [formattedStations, selectedStation]);

    // Handle messages coming from Web iframe
    useEffect(() => {
      if (Platform.OS !== 'web') return;

      const handleWebMessage = (event: MessageEvent) => {
        try {
          const data =
            typeof event.data === 'string'
              ? JSON.parse(event.data)
              : event.data;
          if (data && data.type === 'SELECT_STATION') {
            const found = stations.find((s) => s.station_id === data.stationId);
            if (found) {
              onSelectStation(found);
            }
          }
        } catch {
          // ignore non-JSON messages
        }
      };

      window.addEventListener('message', handleWebMessage);
      return () => {
        window.removeEventListener('message', handleWebMessage);
      };
    }, [stations, onSelectStation]);

    // Handle messages coming from React Native WebView
    const handleNativeMessage = (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data && data.type === 'SELECT_STATION') {
          const found = stations.find((s) => s.station_id === data.stationId);
          if (found) {
            onSelectStation(found);
          }
        }
      } catch {
        // ignore
      }
    };

    if (Platform.OS === 'web') {
      return (
        <View style={styles.container}>
          {React.createElement('iframe', {
            ref: iframeRef,
            srcDoc: htmlContent,
            style: {
              width: '100%',
              height: '100%',
              border: 'none',
              backgroundColor: '#0F172A',
            },
            title: 'OpenStreetMap Live Ibadan',
          })}
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <WebView<unknown>
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ html: htmlContent }}
          style={styles.map}
          onMessage={handleNativeMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2563EB" />
              <Text style={styles.loadingText}>Loading Ibadan Map (Keyless OSM)...</Text>
            </View>
          )}
        />
      </View>
    );
  }
);

OpenStreetMap.displayName = 'OpenStreetMap';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0F172A',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    zIndex: 10,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
});
