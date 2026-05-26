#!/bin/sh
set -e

SENTINEL="/etc/apollo-node/.firstboot_done"
CONFIG="/etc/apollo-node/config.toml"
ID_FILE="/etc/apollo-node/id"
INTERFACES="/etc/network/interfaces"

if [ -f "$SENTINEL" ]; then
    exit 0
fi

echo "=== Apollo Node First Boot Setup ==="
echo "Have your server IP, node secret, and Wi-Fi credentials ready."
echo ""

if [ ! -f "$ID_FILE" ]; then
    NODE_ID=$(cat /proc/sys/kernel/random/uuid)
    echo "$NODE_ID" > "$ID_FILE"
    echo "Generated node ID: $NODE_ID"
else
    NODE_ID=$(cat "$ID_FILE")
    echo "Using existing node ID: $NODE_ID"
fi

printf "Server IP or hostname (e.g. 192.168.1.100): "; read SERVER_HOST
printf "Server port [8080]: ";                         read SERVER_PORT
SERVER_PORT="${SERVER_PORT:-8080}"
printf "Node secret (set by server admin): ";          read NODE_SECRET
printf "Room identifier (e.g. 3B): ";                 read ROOM
printf "BME280 I2C address (0x76 or 0x77) [0x76]: ";  read BME280_ADDR
BME280_ADDR="${BME280_ADDR:-0x76}"
printf "Wi-Fi SSID: ";                                read WIFI_SSID
printf "Wi-Fi password: ";                            read WIFI_PSK

cat > "$CONFIG" << TOML
[server]
url    = "ws://${SERVER_HOST}:${SERVER_PORT}/ws/node"
secret = "${NODE_SECRET}"

[node]
id   = "${NODE_ID}"
room = "${ROOM}"

[sensor]
i2c_bus        = 1
bme280_address = ${BME280_ADDR}

[telemetry]
poll_interval_ms = 5000
TOML

cat > "$INTERFACES" << NET
auto lo
iface lo inet loopback

auto wlan0
iface wlan0 inet dhcp
    wireless-ssid ${WIFI_SSID}
    wireless-psk ${WIFI_PSK}
NET

grep -q "^dtparam=i2c_arm=on" /boot/config.txt 2>/dev/null || echo "dtparam=i2c_arm=on" >> /boot/config.txt

rc-update add apollo-node default
modprobe i2c-dev || true

echo ""
echo "=== First boot setup complete ==="
echo "Node ID: $NODE_ID  |  Room: $ROOM  |  Server: ws://${SERVER_HOST}:${SERVER_PORT}/ws/node"
echo ""
echo "Add to server config.toml under [nodes]:"
echo "\"${NODE_ID}\" = \"${NODE_SECRET}\""
echo ""
echo "Rebooting in 5 seconds..."
sleep 5
touch "$SENTINEL"
reboot
