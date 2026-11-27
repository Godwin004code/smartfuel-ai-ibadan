# AI-Based Fuel Queue Prediction and Smart Monitoring System Using IoT Sensors and Mobile Application
### *(A Case Study of Urban Petrol Station Queue Operations in Ibadan, Nigeria)*

An enterprise-grade, real-time React Native (Expo SDK 57 / Expo Router) mobile application developed for a Final Year Computer Science Dissertation. The application integrates edge IoT sensor telemetry (ESP32 + Dual Infrared Beam Differential Counters) with trained machine learning models (XGBoost Regressor) to monitor, predict, and visualize motorist waiting times across urban filling station forecourts in Ibadan, Nigeria.

---

## 🚀 Key System Features

- **Interactive Map Forecourt Radar (`app/(tabs)/index.tsx`)**:
  - Centered on Ibadan, Nigeria (`7.4443° N, 3.9003° E`).
  - High-visibility color-coded pill markers displaying instantaneous XGBoost wait-time predictions (`~24m`, `~8m`, `~52m`).
  - Interactive bottom preview sheet with 3 core telemetry pills, PMS availability, and 1-tap navigation to deep diagnostics.
  - Floating controls: Recenter on UI Campus, Simulate ESP32 IR pulse, and Traffic-light queue legend.
- **Deep Forecourt Telemetry & AI Prediction (`app/station/[id].tsx`)**:
  - Hero XGBoost wait-time prediction display (`~24 mins`) with traffic-light status badges.
  - **2x3 Feature Engineering Grid**: Displays the 6 exact features fed into the XGBoost Regressor model (`queue_length`, `rolling_avg_queue_15min`, `entry_rate_10min`, `exit_rate_10min`, `hour_of_day`, `day_of_week`).
  - **Model Comparison Benchmark Card**: Real-time side-by-side validation against Linear Regression and Classical M/M/1 Queuing Theory.
  - **Motorist Ground-Truth Accuracy Feedback Widget (FR-10)**: 5-star rating selector, driver category chips (`Private Motorist`, `Commercial Taxi/Micra`, `Keke/Okada`), comment submission, and live review feed.
- **6-Hour Historical Queue Analytics (`app/(tabs)/trends.tsx`)**:
  - Dual line charts powered by `react-native-chart-kit` and `react-native-svg` showing 30-minute queue length and wait-time curves.
  - Peak hour empirical analysis (Morning Rush, Midday Window, Evening Surge) with heuristic motorist advisories.
- **Forecourt Comparison & Proximity Sorter (`app/(tabs)/stations.tsx`)**:
  - Sorts all 6 Ibadan stations by Shortest Wait Time, Fewest Cars in Line, or Nearest to University of Ibadan Main Gate.
- **Station Operator & Backend Diagnostics (`app/(tabs)/admin.tsx`)**:
  - **Section A**: Thesis ML Model Evaluation Table (`MAE: 2.48m`, `RMSE: 3.31m`, `R²: 0.934`, `CV: 2.61m`) and Gini Feature Importance bars (`queue_length: 42.6%`, `rolling_avg: 23.8%`, `exit_rate: 15.4%`, `entry_rate: 9.2%`, etc.).
  - **Section B**: ESP32 Edge Node hardware telemetry (MAC address, 96.00% IR detection accuracy, 99.53% payload success, 7.85s mean latency, live JSON packet stream inspector).
  - **Section C**: Forecourt operations form (lane count, PMS price, fuel stock switch) and manual peak surge simulation tool.

---

## 🛠️ Technology Stack & Installation

### Core Dependencies
```bash
# Install Expo compatible native dependencies (including react-native-webview for keyless OpenStreetMap)
npx expo install react-native-webview react-native-svg @expo/vector-icons

# Install charting and query cache packages
npm install react-native-chart-kit @tanstack/react-query --legacy-peer-deps
```

### Running the Application

```bash
# 1. Start the Expo development server
npx expo start

# 2. To test in web browser
npx expo start --web

# 3. To run in Expo Go on physical device (iOS / Android)
# Scan the displayed terminal QR code using Expo Go (Android) or Camera App (iOS).
```

---

## 🔄 Self-Contained Edge Simulation Architecture (No Backend Required)

The application operates 100% out-of-the-box using an in-memory edge simulation service (`src/services/queueApi.ts`) with zero network dependencies:

1. **Autonomous 15-second Polling Cycle (NFR-3)**:
   - Automatically perturbs vehicle arrival/departure queues by $\pm 1$ or $\pm 2$ vehicles every 15 seconds to simulate live forecourt traffic.
   - Recalculates XGBoost wait-time predictions, 15-minute moving averages, and inflow/outflow rates dynamically.
2. **Immediate Manual Triggers for Defense Demonstration**:
   - Tap `+Car` in the top header to inject an immediate ESP32 Dual-IR pulse event.
   - Tap `Simulate Peak Forecourt Surge` in the Diagnostics tab to test sudden panic-buying rush conditions.
3. **Optional FastAPI Companion Backend**:
   - The API layer is cleanly abstracted. If you choose to connect a live FastAPI backend in the future, a ready-to-run companion server is provided in `fastapi_server.py`.

---

## 📊 Thesis Pre-loaded Ibadan Stations

| Station ID | Brand & Forecourt Location | Coordinates | Typical Queue | AI Wait Time | PMS Status |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **STN-001** | **Bovas Filling Station** (UI Gate / Agbowo) | `7.4443, 3.9055` | 18 cars | ~24 mins | Available (₦980) |
| **STN-002** | **TotalEnergies** (Bodija Market Axis) | `7.4251, 3.9012` | 6 cars | ~8 mins | Available (₦995) |
| **STN-003** | **NNPC Mega Station** (Ojoo Expressway) | `7.4682, 3.9134` | 34 cars | ~52 mins | Available (₦960) |
| **STN-004** | **NIPCO Filling Station** (Sango / Poly Road) | `7.4215, 3.8864` | 14 cars | ~19 mins | Available (₦985) |
| **STN-005** | **Mobil Filling Station** (Mokola Roundabout) | `7.4018, 3.8891` | 4 cars | ~5 mins | Available (₦990) |
| **STN-006** | **Conoil Filling Station** (Samonda / UI Axis) | `7.4348, 3.8932` | 28 cars | ~41 mins | Available (₦980) |

---

## 📁 Project Architecture Directory

```
├── app/
│   ├── _layout.tsx              # Root Stack Navigator & Global Context Provider
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Bottom Tab Navigator (Map, List, Trends, Admin)
│   │   ├── index.tsx            # SCREEN 1: Interactive Map Home Screen
│   │   ├── stations.tsx         # SCREEN 4: Nearby Forecourts List & Proximity Sorter
│   │   ├── trends.tsx           # SCREEN 3: 6-Hour Historical Queue Analytics
│   │   └── admin.tsx            # SCREEN 5: Operator & Backend Diagnostics View
│   └── station/
│       └── [id].tsx             # SCREEN 2: Deep Forecourt Telemetry & AI Prediction
├── src/
│   ├── components/
│   │   ├── HeaderBar.tsx        # Top status bar with live polling countdown & sync pill
│   │   ├── StatusBadge.tsx      # High-contrast traffic light queue badges
│   │   ├── TelemetryPill.tsx    # Compact metric pill container
│   │   ├── StationPreviewCard.tsx# Interactive bottom sheet preview
│   │   ├── InteractiveMap.tsx   # Top map container & mode switcher
│   │   ├── OpenStreetMap.tsx    # Keyless Leaflet + OSM / CartoDB live map
│   │   ├── TelemetryFeatureGrid.tsx # 2x3 grid of the 6 XGBoost input features
│   │   ├── ModelComparisonCard.tsx  # XGBoost vs Linear Reg vs M/M/1 benchmark
│   │   ├── FeedbackWidget.tsx   # FR-10 Motorist ground-truth feedback rating widget
│   │   └── TrendLineChart.tsx   # SVG / ChartKit responsive 6-hour trend chart
│   ├── context/
│   │   └── QueueContext.tsx     # Centralized queue telemetry state & 15s timer
│   ├── data/
│   │   └── mockStations.ts      # 6 Ibadan stations dataset, ML metrics, feature importance
│   ├── services/
│   │   └── queueApi.ts          # Clean API abstraction (Simulated vs FastAPI)
│   └── types/
│       └── queue.ts             # Domain TypeScript interfaces matching thesis ERD
├── fastapi_server.py            # Optional FastAPI companion backend server
├── app.json                     # Expo configuration
├── package.json                 # Project dependencies & scripts
└── tsconfig.json                # TypeScript compiler configuration
```
