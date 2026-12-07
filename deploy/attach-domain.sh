#!/usr/bin/env bash
# ==============================================================================
# Attach & Enable HTTPS for purrfectlyadhena.com (Cloudflare + GCP VM + Caddy)
#
# Mode 1 (Default — Automatic Let's Encrypt HTTPS):
#   sudo bash deploy/attach-domain.sh purrfectlyadhena.com
#   (In Cloudflare: set DNS A records -> VM IP, SSL/TLS mode -> "Full (strict)".
#    Keep Proxy "DNS only" for ~15s while Caddy issues the first cert, or leave Grey Cloud.)
#
# Mode 2 (Cloudflare 15-Year Origin Certificate — Orange Cloud Proxy ON from minute 1):
#   sudo bash deploy/attach-domain.sh purrfectlyadhena.com \
#     --origin-cert /path/to/origin.pem \
#     --origin-key /path/to/origin.key
# ==============================================================================
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Please run as root: sudo bash deploy/attach-domain.sh purrfectlyadhena.com" >&2
  exit 1
fi

DOMAIN="purrfectlyadhena.com"
ORIGIN_CERT=""
ORIGIN_KEY=""

# Parse optional positional domain + flags
if [[ $# -gt 0 && "$1" != --* ]]; then
  DOMAIN="$1"
  shift
fi

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)
      DOMAIN="${2:-purrfectlyadhena.com}"
      shift 2
      ;;
    --origin-cert)
      ORIGIN_CERT="${2:-}"
      shift 2
      ;;
    --origin-key)
      ORIGIN_KEY="${2:-}"
      shift 2
      ;;
    -h|--help)
      echo "Usage: sudo bash deploy/attach-domain.sh [purrfectlyadhena.com] [--origin-cert cert.pem --origin-key key.pem]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

# Normalize domain (strip protocol, trailing slash, leading www.)
DOMAIN="${DOMAIN#https://}"
DOMAIN="${DOMAIN#http://}"
DOMAIN="${DOMAIN%%/*}"
DOMAIN="${DOMAIN#www.}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
ENV_FILE="${APP_DIR}/.env"
SERVICE_NAME="wedding-invite"
APP_PORT="$(grep '^PORT=' "${ENV_FILE}" 2>/dev/null | cut -d= -f2- || echo 4000)"
APP_PORT="${APP_PORT:-4000}"

echo "==> Configuring HTTPS for https://${DOMAIN} (+ www.${DOMAIN} redirect) -> 127.0.0.1:${APP_PORT}"

# 1. Update BASE_URL in .env
if [[ -f "${ENV_FILE}" ]]; then
  if grep -q '^BASE_URL=' "${ENV_FILE}"; then
    sed -i "s|^BASE_URL=.*|BASE_URL=https://${DOMAIN}|" "${ENV_FILE}"
  else
    echo "BASE_URL=https://${DOMAIN}" >> "${ENV_FILE}"
  fi
fi

# 2. Build Caddyfile (either Cloudflare Origin Cert OR Automatic Let's Encrypt TLS)
if [[ -n "${ORIGIN_CERT}" || -n "${ORIGIN_KEY}" ]]; then
  if [[ ! -f "${ORIGIN_CERT}" || ! -f "${ORIGIN_KEY}" ]]; then
    echo "ERROR: Both --origin-cert and --origin-key files must exist." >&2
    exit 1
  fi
  echo "==> Installing Cloudflare Origin Certificate for ${DOMAIN}..."
  mkdir -p /etc/caddy/certs
  cp "${ORIGIN_CERT}" "/etc/caddy/certs/${DOMAIN}.pem"
  cp "${ORIGIN_KEY}" "/etc/caddy/certs/${DOMAIN}.key"
  chown -R caddy:caddy /etc/caddy/certs
  chmod 644 "/etc/caddy/certs/${DOMAIN}.pem"
  chmod 600 "/etc/caddy/certs/${DOMAIN}.key"

  cat > /etc/caddy/Caddyfile <<EOF
${DOMAIN} {
    tls /etc/caddy/certs/${DOMAIN}.pem /etc/caddy/certs/${DOMAIN}.key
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
    tls /etc/caddy/certs/${DOMAIN}.pem /etc/caddy/certs/${DOMAIN}.key
    redir https://${DOMAIN}{uri} permanent
}
EOF
else
  echo "==> Configuring Automatic Let's Encrypt HTTPS via Caddy for ${DOMAIN}..."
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
fi

# 3. Validate Caddyfile syntax before reloading
caddy validate --config /etc/caddy/Caddyfile

# 4. Ensure firewall allows ports 80 & 443
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp
  ufw allow 443/tcp
fi

# 5. Restart backend & reload Caddy
systemctl restart "${SERVICE_NAME}"
systemctl enable caddy
systemctl reload caddy || systemctl restart caddy

# 6. Live DNS diagnostic helper
VM_IP="$(curl -fsS -m 3 -H 'Metadata-Flavor: Google' http://metadata.google.internal/computeMetadata/v1/instance/network-interfaces/0/access-configs/0/external-ip 2>/dev/null || curl -fsS -m 3 https://ifconfig.me 2>/dev/null || echo 'UNKNOWN')"
RESOLVED_IP="$(getent ahostsv4 "${DOMAIN}" 2>/dev/null | awk '{print $1; exit}' || true)"

echo ""
echo "======================================================================"
echo "  HTTPS CONFIGURED FOR: https://${DOMAIN}"
echo "======================================================================"
echo "  GCP VM External IP:  ${VM_IP}"
echo "  Current DNS lookup:  ${RESOLVED_IP:-not resolved yet}"
echo ""
echo "  Cloudflare Checklist (IMPORTANT — prevents redirect loops!):"
echo "    1. DNS -> Records:"
echo "         A record | Name: @   | Content: ${VM_IP}"
echo "         A record | Name: www | Content: ${VM_IP}"
echo "    2. SSL/TLS -> Overview:"
echo "         Set encryption mode to: Full (strict)"
echo "         (Do NOT use 'Flexible' — Flexible causes redirect loops!)"
if [[ -z "${ORIGIN_CERT}" ]]; then
  echo "    3. Initial Let's Encrypt Issuance:"
  echo "         Set Proxy status to 'DNS only' (Grey Cloud) until"
  echo "         https://${DOMAIN} loads with the padlock (~15 seconds)."
  echo "         Then you may keep Grey Cloud OR switch to Proxied (Orange Cloud)."
else
  echo "    3. Cloudflare Origin Cert Active:"
  echo "         Keep Proxy status set to 'Proxied' (Orange Cloud) + 'Full (strict)'."
fi
echo "    4. GCP Firewall: Ensure ports 80 and 443 are open on your VM."
echo ""
echo "  Inspect live TLS/Caddy logs: sudo journalctl -u caddy -n 40 -f"
echo "======================================================================"
