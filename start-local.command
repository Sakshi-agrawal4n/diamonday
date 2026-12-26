#!/bin/bash
# One-click local start for Diamonday (macOS). Double-click, or run: bash start-local.command
cd "$(dirname "$0")" || exit 1

say_fail() { echo; echo "❌ $1"; echo; read -n 1 -s -r -p "Press any key to close..."; exit 1; }

echo "▶ Checking Node.js..."
command -v node >/dev/null 2>&1 || say_fail "Node.js is not installed. Install version 22.22 or newer from https://nodejs.org, then run this again."
NODE_V=$(node -v | sed 's/^v//')
node -e '
const [a,b]=process.versions.node.split(".").map(Number);
process.exit(a>22||(a===22&&b>=22)?0:1)' || say_fail "Node $NODE_V is too old. Install 22.22 or newer from https://nodejs.org."
echo "   Node $NODE_V OK"

echo "▶ Checking Docker..."
command -v docker >/dev/null 2>&1 || say_fail "Docker is not installed. Install Docker Desktop from https://www.docker.com/products/docker-desktop, open it, then run this again."
docker info >/dev/null 2>&1 || say_fail "Docker is installed but not running. Open Docker Desktop, wait until it says it is running, then run this again."

echo "▶ Starting MySQL..."
docker compose up -d || say_fail "Could not start MySQL. If port 3306 is in use, see SETUP.md (Troubleshooting)."
echo -n "   Waiting for MySQL to be ready"
for i in $(seq 1 60); do
  if [ "$(docker inspect -f '{{.State.Health.Status}}' diamonday-mysql 2>/dev/null)" = "healthy" ]; then echo " ✓"; break; fi
  echo -n "."; sleep 2
  [ "$i" = 60 ] && say_fail "MySQL did not become ready in 2 minutes. Run 'docker compose logs' to see why."
done

[ -f .env ] || cp env.example .env

echo "▶ Installing packages (first run takes a minute or two)..."
npm install --no-audit --no-fund || say_fail "npm install failed. Scroll up for the error."

echo "▶ Creating tables and loading the product catalogue..."
npm run db:setup || say_fail "Database setup failed. Scroll up for the error."

echo
echo "✅ Starting the site at http://localhost:5173  (press Ctrl+C here to stop it)"
( sleep 5; open "http://localhost:5173" ) &
npm run dev
