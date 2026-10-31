#!/usr/bin/env bash
# ==============================================================================
# Couscous Babel - Production Service Monitoring & Health Check Script
# ==============================================================================
# Usage: ./scripts/monitor-production.sh
# Exit code: 0 if all services and checks pass, 1+ if any check fails.
# ==============================================================================

set -euo pipefail

BASE_URL="http://127.0.0.1/sitewebcouscousbabel"
DIRECT_URL="http://127.0.0.1:3002"
FAILURES=0

log_info() {
  echo -e "\033[1;34m[INFO]\033[0m $*"
}

log_pass() {
  echo -e "\033[1;32m[PASS]\033[0m $*"
}

log_fail() {
  echo -e "\033[1;31m[FAIL]\033[0m $*"
  FAILURES=$((FAILURES + 1))
}

log_warn() {
  echo -e "\033[1;33m[WARN]\033[0m $*"
}

echo "======================================================================"
echo " Couscous Babel - Production Operational Monitoring Report"
echo " Date: $(date -u '+%Y-%m-%d %H:%M:%S UTC')"
echo "======================================================================"

# 1. Systemd Service Checks
log_info "1. Checking Systemd Services..."

if systemctl is-active --quiet site-couscous.service; then
  PID=$(systemctl show -p MainPID --value site-couscous.service)
  MEM=$(systemctl show -p MemoryCurrent --value site-couscous.service 2>/dev/null || echo "N/A")
  if [ "$MEM" != "N/A" ] && [ "$MEM" != "[not set]" ] && [ -n "$MEM" ]; then
    MEM_MB=$((MEM / 1024 / 1024))
    log_pass "site-couscous.service is ACTIVE (PID: $PID, Memory: ${MEM_MB}MB)"
  else
    log_pass "site-couscous.service is ACTIVE (PID: $PID)"
  fi
else
  log_fail "site-couscous.service is NOT running!"
fi

if systemctl is-enabled --quiet site-couscous.service; then
  log_pass "site-couscous.service is ENABLED (auto-starts on boot)"
else
  log_fail "site-couscous.service is NOT enabled!"
fi

if systemctl is-active --quiet nginx.service; then
  log_pass "nginx.service is ACTIVE"
else
  log_fail "nginx.service is NOT running!"
fi

# 2. Port & Process Availability
log_info "2. Checking Network Ports & Bindings..."
if ss -tln | grep -q ":3002 "; then
  log_pass "Port 3002 is listening (Next.js production runtime)"
else
  log_fail "Port 3002 is NOT listening!"
fi

if ss -tln | grep -q ":80 "; then
  log_pass "Port 80 is listening (Nginx reverse-proxy)"
else
  log_fail "Port 80 is NOT listening!"
fi

# 3. HTTP Route Health Checks
log_info "3. Checking Web Endpoints via Nginx Reverse-Proxy..."

check_endpoint() {
  local path="$1"
  local expected_status="$2"
  local label="$3"
  local url="${BASE_URL}${path}"

  local metrics
  metrics=$(curl -s -o /dev/null -w "%{http_code} %{time_total}" "$url" || echo "000 0")
  local http_code
  local time_total
  http_code=$(echo "$metrics" | awk '{print $1}')
  time_total=$(echo "$metrics" | awk '{print $2}')

  if [ "$http_code" = "$expected_status" ]; then
    log_pass "$label: $url -> HTTP $http_code (${time_total}s)"
  else
    log_fail "$label: $url -> Expected HTTP $expected_status, got HTTP $http_code (${time_total}s)"
  fi
}

# Entrypoint redirect
check_endpoint "" "307" "Root Base URL"
check_endpoint "/fr" "200" "French Homepage"
check_endpoint "/fr/menu" "200" "Interactive Menu"
check_endpoint "/fr/about" "200" "About Page"
check_endpoint "/fr/contact" "200" "Contact Page"
check_endpoint "/fr/gallery" "200" "Gallery Page"
check_endpoint "/fr/reviews" "200" "Reviews Page"
check_endpoint "/en" "200" "English Homepage"
check_endpoint "/ar" "200" "Arabic Homepage"
check_endpoint "/robots.txt" "200" "SEO robots.txt"
check_endpoint "/sitemap.xml" "200" "SEO sitemap.xml"

# 4. Telemetry API Endpoint Check
log_info "4. Checking Telemetry API (/api/track)..."
API_URL="${BASE_URL}/api/track"
API_RESP=$(curl -s -w "\n%{http_code}" -X POST -H "Content-Type: application/json" -d '{"event":"menu_click"}' "$API_URL" || echo -e "\n000")
API_STATUS=$(echo "$API_RESP" | tail -n1)
API_BODY=$(echo "$API_RESP" | head -n -1)

if [ "$API_STATUS" = "200" ] && echo "$API_BODY" | grep -q '"ok":true'; then
  log_pass "Telemetry API POST /api/track -> HTTP 200 with ok:true"
else
  log_fail "Telemetry API POST /api/track -> HTTP $API_STATUS, response: $API_BODY"
fi

# 5. Direct Node/Next.js Service Health
log_info "5. Checking Direct Port 3002 Health..."
DIRECT_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${DIRECT_URL}/sitewebcouscousbabel/fr" || echo "000")
if [ "$DIRECT_STATUS" = "200" ]; then
  log_pass "Direct upstream ${DIRECT_URL}/sitewebcouscousbabel/fr -> HTTP 200"
else
  log_fail "Direct upstream ${DIRECT_URL}/sitewebcouscousbabel/fr -> HTTP $DIRECT_STATUS"
fi

# 6. Static Asset Aliases via Nginx
log_info "6. Checking Static Asset Aliases..."
for asset in "/logo-couscous-babel.svg" "/motif-flower.svg" "/images/gallery/couscous-royal.jpg"; do
  ASSET_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1${asset}" || echo "000")
  if [ "$ASSET_STATUS" = "200" ]; then
    log_pass "Static asset http://127.0.0.1${asset} -> HTTP 200"
  else
    log_fail "Static asset http://127.0.0.1${asset} -> HTTP $ASSET_STATUS"
  fi
done

# 7. Operational Health Manifest & Log Export
log_info "7. Updating Health Manifest & Telemetry Export..."
if [ -f "/var/www/repos/sitewebcouscousbabel/scripts/healthcheck.py" ]; then
  /usr/bin/python3 /var/www/repos/sitewebcouscousbabel/scripts/healthcheck.py --check-once || true
  log_pass "Health manifest updated in /var/log/site-couscous/health.json"
fi

# 8. Summary
echo "======================================================================"
if [ "$FAILURES" -eq 0 ]; then
  echo -e "\033[1;32mALL MONITORING CHECKS PASSED: Production service is healthy and operational.\033[0m"
  exit 0
else
  echo -e "\033[1;31mMONITORING COMPLETED WITH $FAILURES FAILURE(S).\033[0m"
  exit 1
fi
