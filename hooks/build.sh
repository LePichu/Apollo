#!/bin/sh
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
APORTS_DIR="$SCRIPT_DIR/.aports"
OUTPUT_DIR="$SCRIPT_DIR/output"

# ── Phase 1: Rust cross-compile (runs on host) ───────────────────────────────
phase_rust() {
    echo "==> [Phase 1] Building apollo-node for arm-unknown-linux-musleabihf"
    cd "$REPO_ROOT"
    cargo build --release \
      --target arm-unknown-linux-musleabihf \
      -p apollo-node \
      --config 'target.arm-unknown-linux-musleabihf.linker="arm-linux-gnueabihf-gcc"'

    BINARY="$REPO_ROOT/target/arm-unknown-linux-musleabihf/release/apollo-node"
    [ -f "$BINARY" ] || { echo "ERROR: Binary not found at $BINARY"; exit 1; }

    echo "==> Staging binary and scripts into apkovl"
    cp "$BINARY" "$SCRIPT_DIR/apkovl/opt/apollo-node/bin/apollo-node"
    chmod +x "$SCRIPT_DIR/apkovl/opt/apollo-node/bin/apollo-node"

    cp "$SCRIPT_DIR/firstboot.sh" "$SCRIPT_DIR/apkovl/opt/apollo-node/bin/firstboot.sh"
    chmod +x "$SCRIPT_DIR/apkovl/opt/apollo-node/bin/firstboot.sh"

    chmod +x "$SCRIPT_DIR/apkovl/etc/init.d/apollo-node"
    chmod +x "$SCRIPT_DIR/apkovl/etc/local.d/firstboot.start"
    chmod +x "$SCRIPT_DIR/apkovl/etc/local.d/firewall.start"

    echo "==> Phase 1 complete. Run 'sh build.sh image' next."
}

# ── Phase 2: Alpine image build (runs directly — assumes Alpine environment) ──
phase_image() {
    echo "==> [Phase 2] Checking binary is staged"
    BINARY="$SCRIPT_DIR/apkovl/opt/apollo-node/bin/apollo-node"
    [ -f "$BINARY" ] || {
        echo "ERROR: Binary not found at $BINARY"
        echo "       Run 'sh build.sh rust' first."
        exit 1
    }

    echo "==> Installing Alpine build dependencies"
    sudo apk add --no-cache \
        alpine-sdk build-base apk-tools alpine-conf \
        dosfstools mtools squashfs-tools e2fsprogs \
        grub git xorriso

    echo "==> Cloning/updating aports"
    if [ ! -d "$APORTS_DIR" ]; then
        git clone --depth 1 --branch 3.20-stable \
            https://gitlab.alpinelinux.org/alpine/aports.git \
            "$APORTS_DIR"
    else
        git -C "$APORTS_DIR" pull --ff-only
    fi

    cp "$SCRIPT_DIR/mkimg.apollo-node.sh" \
       "$APORTS_DIR/scripts/mkimg.apollo-node.sh"

    mkdir -p "$OUTPUT_DIR"

    echo "==> Running mkimage.sh"
    sh "$APORTS_DIR/scripts/mkimage.sh" \
        --profile apollo_node \
        --arch armhf \
        --outdir "$OUTPUT_DIR" \
        --workdir "$SCRIPT_DIR/.workdir" \
        --repository https://dl-cdn.alpinelinux.org/alpine/v3.20/main \
        --repository https://dl-cdn.alpinelinux.org/alpine/v3.20/community

    echo ""
    echo "==> Done. Image at: $OUTPUT_DIR/"
    echo "==> Flash with: dd if=$OUTPUT_DIR/alpine-apollo-node-armhf.img of=/dev/sdX bs=4M status=progress"
}

# ── Entrypoint ───────────────────────────────────────────────────────────────
case "${1:-all}" in
    rust)  phase_rust  ;;
    image) phase_image ;;
    all)
        phase_rust
        phase_image
        ;;
    *)
        echo "Usage: sh build.sh [rust|image|all]"
        echo "  rust   — cross-compile the Rust binary on the host"
        echo "  image  — build the Alpine image (run this from inside your Alpine distrobox)"
        echo "  all    — run both phases in sequence (default)"
        exit 1
        ;;
esac
