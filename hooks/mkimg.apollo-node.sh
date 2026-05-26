#!/bin/sh
profile_apollo_node() {
  profile_rpi
  title="Apollo Node"
  desc="Project Apollo RPi Zero 2W sensor node image"
  image_ext="tar.gz"
  arch="armhf"
  hostname="apollo-node"

  apks="
    alpine-base
    busybox
    openrc
    musl
    iptables
    iproute2
    i2c-tools
    raspberrypi-bootloader
    linux-rpi
    linux-rpi-dev
  "

  kernel_flavors="rpi"
  kernel_cmdline="console=tty1"
  initfs_features="base squashfs mmc usb kms dhcp https"
  grub_mod=

  build() {
    SCRIPT_DIR="$(cd "$(dirname "$0")/../.." && pwd)/hooks"
    cp -r "$SCRIPT_DIR/apkovl/." "$ROOTFS/"
  }
}
