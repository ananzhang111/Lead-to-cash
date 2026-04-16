#!/bin/bash

set -euo pipefail

# One-Click Setup Script for Lead-to-Cash System
echo "🚀 Starting Lead-to-Cash System Setup..."

# 1. Check if Docker is installed
if ! [ -x "$(command -v docker)" ]; then
  echo "❌ Error: Docker is not installed. Please install Docker first: https://www.docker.com/"
  exit 1
fi

# 2. Detect Docker Compose command
if docker compose version >/dev/null 2>&1; then
  COMPOSE_CMD=("docker" "compose")
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE_CMD=("docker-compose")
else
  echo "❌ Error: Docker Compose is not installed."
  exit 1
fi

# 3. Generate LAN-specific environment files
"$(dirname "$0")/scripts/generate_lan_env.sh"
source ./.env

# 4. Build and Start the containers
echo "📦 Building and starting containers..."
"${COMPOSE_CMD[@]}" up -d --build

# 5. Success message
echo "✅ Setup complete!"
echo "🌐 You can access the application at:"
echo "   - Local frontend:  http://localhost:${FRONTEND_PORT}"
echo "   - Local backend:   http://localhost:${BACKEND_PORT}"
echo "   - LAN frontend:    http://${LAN_IP}:${FRONTEND_PORT}"
echo "   - LAN backend:     http://${LAN_IP}:${BACKEND_PORT}"
echo ""
echo "📝 To see logs, run: ${COMPOSE_CMD[*]} logs -f"
