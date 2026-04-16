#!/bin/bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND_PORT="${BACKEND_PORT:-3001}"
FRONTEND_PORT="${FRONTEND_PORT:-3002}"

detect_lan_ip() {
  if command -v route >/dev/null 2>&1 && command -v ipconfig >/dev/null 2>&1; then
    local iface
    iface="$(route get default 2>/dev/null | awk '/interface:/{print $2; exit}')"
    if [ -n "${iface:-}" ]; then
      ipconfig getifaddr "$iface" 2>/dev/null && return 0
    fi
  fi

  if command -v ip >/dev/null 2>&1; then
    ip route get 1 2>/dev/null | awk '{for (i = 1; i <= NF; i++) if ($i == "src") {print $(i + 1); exit}}' && return 0
  fi

  if command -v hostname >/dev/null 2>&1; then
    hostname -I 2>/dev/null | awk '{print $1}' && return 0
  fi

  if command -v ifconfig >/dev/null 2>&1; then
    ifconfig 2>/dev/null | awk '/inet / && $2 != "127.0.0.1" && $2 !~ /^169\.254\./ {print $2; exit}' && return 0
  fi

  return 1
}

LAN_IP="${LAN_IP:-$(detect_lan_ip || true)}"

if [ -z "${LAN_IP:-}" ]; then
  echo "无法自动识别局域网 IP，请手动设置后再运行，例如：LAN_IP=192.168.1.23 ./setup.sh" >&2
  exit 1
fi

cat > "$ROOT_DIR/.env" <<EOF
LAN_IP=$LAN_IP
BACKEND_PORT=$BACKEND_PORT
FRONTEND_PORT=$FRONTEND_PORT
EOF

cat > "$ROOT_DIR/frontend/.env.local" <<EOF
NEXT_PUBLIC_API_URL=http://$LAN_IP:$BACKEND_PORT
EOF

echo "已生成局域网配置："
echo "  LAN_IP=$LAN_IP"
echo "  前端地址: http://$LAN_IP:$FRONTEND_PORT"
echo "  后端地址: http://$LAN_IP:$BACKEND_PORT"
