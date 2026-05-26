# Apollo Node — Alpine Image

## Prerequisites (build machine)

- Linux x86-64
- `gcc-arm-linux-gnueabihf` installed
- `rustup target add arm-unknown-linux-musleabihf` installed
- `git` installed

## Build

    cd hooks/
    sh build.sh

## Flash

    dd if=output/alpine-apollo-node-armhf.img of=/dev/sdX bs=4M status=progress
    sync

## First Boot

Insert SD card into RPi Zero 2W. Connect keyboard + HDMI (or GPIO UART serial).
Power on — the setup wizard runs automatically after ~30 seconds. You will need:

- Server IP/hostname and port
- Node secret (from server admin)
- Wi-Fi SSID and password
- Room identifier (e.g. 3B)
- BME280 I2C address (0x76 or 0x77)

The node reboots when done and appears in Admin > Nodes on the server.
