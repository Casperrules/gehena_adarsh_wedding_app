#!/usr/bin/env bash
# ==============================================================================
# One-Command GCP VM Setup & Deploy Script (Ubuntu 22.04/24.04 or Debian 12)
# Builds: React + TypeScript Frontend (Vite) & Express + TypeScript + SQLite Backend
# Sets up: Node.js 22 LTS, systemd service, Caddy (auto-HTTPS), UFW firewall
#
# Usage:
#   sudo bash deploy/deploy.sh
#   sudo bash deploy/deploy.sh --domain wedding.yourdomain.com
#   sudo bash deploy/deploy.sh --domain wedding.yourdomain.com --admin-key "MySecretKey123"
# ==============================================================================
set -euo pipefail

DOMAIN=""
CUSTOM_ADMIN_KEY=""
APP_PORT="4000"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)
      DOMAIN="${2:-}"
      shift 2
      ;;
    --admin-key)
      CUSTOM_ADMIN_KEY="${2:-}"
      shift 2
      ;;
    --port)
      APP_PORT="${2:-4000}"
      shift 2
      ;;
    -h|--help)
      echo "Usage: sudo bash deploy/deploy.sh [--domain yourdomain.com] [--admin-key SECRET] [--port 4000]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [[ "${EUID}" -ne 0 ]]; then
  echo "Please run as root (e.g. sudo bash deploy/deploy.sh ...)" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
APP_USER="${SUDO_USER:-$(stat -c '%U' "${APP_DIR}")}"
SERVICE_NAME="wedding-invite"

echo "==> Deploying Full-Stack Wedding App from: ${APP_DIR} (user: ${APP_USER})"

# 1. Base packages
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl gnupg ca-certificates openssl debian-keyring debian-archive-keyring apt-transport-https

# 2. Install Node.js 22 LTS (built-in node:sqlite)
NEED_NODE=1
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -v | sed 's/^v//' | cut -d. -f1)"
  if [[ "${NODE_MAJOR}" -ge 22 ]]; then
    NEED_NODE=0
    echo "==> Node.js $(node -v) already installed."
  fi
fi

if [[ "${NEED_NODE}" -eq 1 ]]; then
  echo "==> Installing Node.js 22 LTS..."
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
  echo "==> Installed Node.js $(node -v)"
fi

# 3. Install Caddy (reverse proxy + automatic Let's Encrypt HTTPS)
if ! command -v caddy >/dev/null 2>&1; then
  echo "==> Installing Caddy..."
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
  apt-get update -y
  apt-get install -y caddy
else
  echo "==> Caddy $(caddy version) already installed."
fi

# 4. Install & build Backend (TypeScript -> backend/dist) + Frontend (React TS -> frontend/dist)
echo "==> Installing backend dependencies & compiling TypeScript..."
cd "${APP_DIR}"
sudo -u "${APP_USER}" npm --prefix "${APP_DIR}/backend" install
sudo -u "${APP_USER}" npm --prefix "${APP_DIR}/backend" run build

echo "==> Installing frontend dependencies & building React TypeScript bundle..."
sudo -u "${APP_USER}" npm --prefix "${APP_DIR}/frontend" install
sudo -u "${APP_USER}" npm --prefix "${APP_DIR}/frontend" run build

# 5. Create .env (idempotent — preserves existing ROUTE_SECRET so sent invite links never change!)
ENV_FILE="${APP_DIR}/.env"
if [[ ! -f "${ENV_FILE}" ]]; then
  echo "==> Generating fresh .env with cryptographic secrets..."
  GEN_ADMIN_KEY="${CUSTOM_ADMIN_KEY:-$(openssl rand -base64 18 | tr -dc 'A-Za-z0-9' | head -c 18)}"
  GEN_ROUTE_SECRET="$(openssl rand -hex 32)"
  GEN_SESSION_SECRET="$(openssl rand -hex 32)"
  BASE_URL_VAL=""
  if [[ -n "${DOMAIN}" ]]; then
    BASE_URL_VAL="https://${DOMAIN}"
  fi

  cat > "${ENV_FILE}" <<EOF
PORT=${APP_PORT}
NODE_ENV=production
BASE_URL=${BASE_URL_VAL}
ADMIN_KEY=${GEN_ADMIN_KEY}
ROUTE_SECRET=${GEN_ROUTE_SECRET}
SESSION_SECRET=${GEN_SESSION_SECRET}
DB_PATH=${APP_DIR}/data/wedding.db

# Update with your actual UPI IDs anytime and restart: sudo systemctl restart ${SERVICE_NAME}
UPI_GEHENA=gehena@upi
UPI_GEHENA_NAME=Gehena Rajpurohit
UPI_ADARSH=adarsh@upi
UPI_ADARSH_NAME=Adarsh Dubey
UPI_COMBINED=adarshgehena@upi
UPI_COMBINED_NAME=Adarsh and Gehena
EOF
  chown "${APP_USER}:${APP_USER}" "${ENV_FILE}"
  chmod 600 "${ENV_FILE}"
else
  echo "==> Existing .env found — keeping secrets intact so invite links stay stable."
  if [[ -n "${DOMAIN}" ]]; then
    if grep -q '^BASE_URL=' "${ENV_FILE}"; then
      sed -i "s|^BASE_URL=.*|BASE_URL=https://${DOMAIN}|" "${ENV_FILE}"
    else
      echo "BASE_URL=https://${DOMAIN}" >> "${ENV_FILE}"
    fi
  fi
  if [[ -n "${CUSTOM_ADMIN_KEY}" ]]; then
    sed -i "s|^ADMIN_KEY=.*|ADMIN_KEY=${CUSTOM_ADMIN_KEY}|" "${ENV_FILE}"
  fi
fi

mkdir -p "${APP_DIR}/data"
chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}/data"

# 6. Configure systemd service
echo "==> Configuring systemd service (${SERVICE_NAME})..."
NODE_BIN="$(command -v node)"
cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=Adarsh & Gehena Wedding Platform (Backend API + React UI)
After=network.target

[Service]
Type=simple
User=${APP_USER}
WorkingDirectory=${APP_DIR}/backend
EnvironmentFile=${ENV_FILE}
ExecStart=${NODE_BIN} ${APP_DIR}/backend/dist/server.js
Restart=always
RestartSec=3
StandardOutput=journal
StandardError=journal
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable "${SERVICE_NAME}"
systemctl restart "${SERVICE_NAME}"

# 7. Configure Caddy Reverse Proxy (with www -> apex HTTPS redirect when domain is provided)
echo "==> Configuring Caddy reverse proxy..."
if [[ -n "${DOMAIN}" ]]; then
  DOMAIN="${DOMAIN#https://}"
  DOMAIN="${DOMAIN#http://}"
  DOMAIN="${DOMAIN%%/*}"
  DOMAIN="${DOMAIN#www.}"
  cat > /etc/caddy/Caddyfile <<EOF
${DOMAIN} {
    encode zstd gzip
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Content-Type-Options "nosniff"
        Referrer-Policy "no-referrer"
    }
    reverse_proxy 127.0.0.1:${APP_PORT} {
        header_up X-Forwarded-Proto https
    }
}

www.${DOMAIN} {
    redir https://${DOMAIN}{uri} permanent
}
EOF
else
  cat > /etc/caddy/Caddyfile <<EOF
:80 {
    encode zstd gzip
    reverse_proxy 127.0.0.1:${APP_PORT}
}
EOF
fi

systemctl enable caddy
systemctl reload caddy || systemctl restart caddy

# 8. Open HTTP/HTTPS ports if UFW is active
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp
  ufw allow 443/tcp
fi

# 9. Verify local health endpoint
sleep 2
if curl -fsS "http://127.0.0.1:${APP_PORT}/healthz" >/dev/null; then
  echo "==> Health check PASSED!"
else
  echo "WARNING: Health check failed. Check logs: journalctl -u ${SERVICE_NAME} -n 50" >&2
  exit 1
fi

# 10. Print Admin Key & Hashed Endpoints
PUBLIC_IP="$(curl -fsS -m 3 -H 'Metadata-Flavor: Google' http://metadata.google.internal/computeMetadata/v1/instance/network-interfaces/0/access-configs/0/external-ip 2>/dev/null || curl -fsS -m 3 https://ifconfig.me 2>/dev/null || echo 'YOUR_VM_IP')"
if [[ -n "${DOMAIN}" ]]; then
  DISPLAY_BASE="https://${DOMAIN}"
else
  DISPLAY_BASE="http://${PUBLIC_IP}"
fi

ADMIN_KEY_VAL="$(grep '^ADMIN_KEY=' "${ENV_FILE}" | cut -d= -f2-)"
echo ""
echo "======================================================================"
echo "  WEDDING PLATFORM DEPLOYED SUCCESSFULLY!"
echo "======================================================================"
echo "  Admin Key:        ${ADMIN_KEY_VAL}"
echo "  Admin Direct URL: ${DISPLAY_BASE}/?key=${ADMIN_KEY_VAL}"
echo ""
cd "${APP_DIR}/backend"
sudo -u "${APP_USER}" node -e "
require('dotenv').config({ path: '../.env' });
const { getHashedRoutes } = require('./dist/security');
const base = '${DISPLAY_BASE}';
const p = getHashedRoutes().paths;
console.log('  All Events Link:  ' + base + p.all);
console.log('  Reception Link:   ' + base + p.reception);
console.log('  Registry Link:    ' + base + p.registry);
"
echo ""
if [[ -z "${DOMAIN}" ]]; then
  echo "  To attach your custom domain with automatic HTTPS later:"
  echo "    1. Point an A record for your domain to: ${PUBLIC_IP}"
  echo "    2. Run: sudo bash ${APP_DIR}/deploy/attach-domain.sh yourdomain.com"
fi
echo "  Useful commands:"
echo "    Logs:    sudo journalctl -u ${SERVICE_NAME} -f"
echo "    Restart: sudo systemctl restart ${SERVICE_NAME}"
echo "    Edit UPI IDs: nano ${ENV_FILE} && sudo systemctl restart ${SERVICE_NAME}"
echo "======================================================================"
