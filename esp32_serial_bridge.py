"""
ESP32 Serial-to-FastAPI Bridge
Reads live IR beam-break telemetry from the ESP32 USB serial port and posts it
to the FastAPI backend for a specific filling station.

Expected ESP32 Serial line format:
  ENTRY | Entry: 48 | Exit: 162 | Queue: 17
  EXIT  | Entry: 49 | Exit: 163 | Queue: 17
"""

import argparse
import glob
import json
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from typing import Optional

import serial

LINE_PATTERN = re.compile(
    r"^(ENTRY|EXIT)\s*\|\s*Entry:\s*(\d+)\s*\|\s*Exit:\s*(\d+)\s*\|\s*Queue:\s*(\d+)",
    re.IGNORECASE,
)


def detect_serial_port() -> Optional[str]:
    """Auto-detect the first likely ESP32 USB serial port on macOS/Linux."""
    patterns = [
        "/dev/cu.usbserial-*",
        "/dev/cu.SLAB_USBtoUART*",
        "/dev/cu.wchusbserial*",
        "/dev/cu.usbmodem*",
        "/dev/ttyUSB*",
        "/dev/ttyACM*",
    ]
    for pattern in patterns:
        matches = sorted(glob.glob(pattern))
        if matches:
            return matches[0]
    return None


def post_telemetry(
    url: str,
    station_id: str,
    node_id: str,
    event_type: str,
    entry_count: int,
    exit_count: int,
    queue_length: int,
) -> dict:
    """Send a single parsed ESP32 reading to the FastAPI ingestion endpoint."""
    payload = {
        "node_id": node_id,
        "station_id": station_id,
        "gpio_ir_entry_pulses": entry_count,
        "gpio_ir_exit_pulses": exit_count,
        "queue_length": queue_length,
        "event_type": event_type.upper(),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=5) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(description="Bridge ESP32 serial output to FastAPI backend")
    parser.add_argument("--port", help="Serial port (e.g. /dev/cu.usbserial-0001). Auto-detected if omitted.")
    parser.add_argument("--baud", type=int, default=115200, help="Serial baud rate (default: 115200)")
    parser.add_argument("--station", default="STN-001", help="Target station_id (default: STN-001)")
    parser.add_argument("--node", default="ESP32-NODE-01", help="ESP32 node_id (default: ESP32-NODE-01)")
    parser.add_argument(
        "--url",
        default="http://127.0.0.1:8000/api/v1/esp32/telemetry",
        help="FastAPI telemetry endpoint URL",
    )
    args = parser.parse_args()

    port = args.port or detect_serial_port()
    if not port:
        print("Error: No ESP32 USB serial port found. Pass --port /dev/cu.usbserial-XXXX.", file=sys.stderr)
        return 1

    print(f"Connecting to ESP32 on {port} @ {args.baud} baud -> {args.url} (station={args.station})")

    while True:
        try:
            with serial.Serial(port, args.baud, timeout=1) as ser:
                print("Serial connection established. Waiting for ENTRY/EXIT events...")
                while True:
                    raw = ser.readline()
                    if not raw:
                        continue
                    line = raw.decode("utf-8", errors="replace").strip()
                    if not line:
                        continue

                    match = LINE_PATTERN.match(line)
                    if not match:
                        print(f"[ESP32-RAW] {line}")
                        continue

                    event_type, entry_s, exit_s, queue_s = match.groups()
                    entry_count = int(entry_s)
                    exit_count = int(exit_s)
                    queue_length = int(queue_s)

                    try:
                        res = post_telemetry(
                            args.url,
                            args.station,
                            args.node,
                            event_type,
                            entry_count,
                            exit_count,
                            queue_length,
                        )
                        wait_mins = res.get("ml_inference_result", {}).get("predicted_wait_time_minutes", "?")
                        status_cat = res.get("telemetry_summary", {}).get("queue_status", "?")
                        print(
                            f"[SYNCED] {event_type.upper():5s} | Entry={entry_count} Exit={exit_count} "
                            f"Queue={queue_length} -> {args.station} | Wait={wait_mins}m ({status_cat})"
                        )
                    except urllib.error.URLError as exc:
                        print(f"[BACKEND-ERR] Could not reach {args.url}: {exc}", file=sys.stderr)
        except serial.SerialException as exc:
            print(f"[SERIAL-ERR] {exc}. Retrying in 2s...", file=sys.stderr)
            time.sleep(2)
        except KeyboardInterrupt:
            print("\nBridge stopped.")
            return 0


if __name__ == "__main__":
    sys.exit(main())
