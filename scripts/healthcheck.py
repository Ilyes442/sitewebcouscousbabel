#!/usr/bin/env python3
"""Couscous Babel Production Infrastructure & Application Health Check & Monitoring Probe

Performs end-to-end operational surveillance of:
1. Systemd unit states (nginx.service, site-couscous.service)
2. Service process health (PID, RSS memory consumption, uptime)
3. Direct upstream Node/Next.js responsiveness (http://127.0.0.1:3002/sitewebcouscousbabel/fr)
4. Nginx reverse-proxy routing and response latencies (http://127.0.0.1/sitewebcouscousbabel/...)
5. Comprehensive route matrix:
   - Multilingual pages (/fr, /en, /ar)
   - Interactive islands and features (/fr/menu, /fr/contact, /fr/about, /fr/gallery, /fr/reviews)
   - Static assets (/logo-couscous-babel.svg, /icon.svg)
   - API telemetry endpoint (POST /api/track)
6. Automatic service recovery if production upstream is unresponsive
7. Export of operational health manifest to public/health.json and /var/log/site-couscous/health.json
"""

import argparse
import json
import logging
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

LOG_DIR = Path("/var/log/site-couscous")
LOG_FILE = LOG_DIR / "health.log"
PUBLIC_DIR = Path("/var/www/repos/sitewebcouscousbabel/public")
HEALTH_JSON_PUBLIC = PUBLIC_DIR / "health.json"
HEALTH_JSON_LOG = LOG_DIR / "health.json"

BASE_URL = "http://127.0.0.1"
DIRECT_URL = "http://127.0.0.1:3002"
APP_PREFIX = "/sitewebcouscousbabel"
TIMEOUT = 4.0
MAX_RSS_MB = 300.0


def setup_logging(verbose: bool = False) -> None:
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    level = logging.DEBUG if verbose else logging.INFO
    logging.basicConfig(
        level=level,
        format="%(asctime)s [%(levelname)s] %(message)s",
        handlers=[
            logging.FileHandler(LOG_FILE, encoding="utf-8"),
            logging.StreamHandler(sys.stdout),
        ],
    )


def check_systemd_unit(unit_name: str) -> Tuple[bool, str]:
    try:
        res = subprocess.run(
            ["systemctl", "is-active", unit_name],
            capture_output=True,
            text=True,
            timeout=3.0,
        )
        status = res.stdout.strip()
        return (status == "active", status)
    except Exception as e:
        return (False, f"error: {e}")


def get_service_pid(unit_name: str) -> int:
    try:
        res = subprocess.run(
            ["systemctl", "show", unit_name, "--property=MainPID"],
            capture_output=True,
            text=True,
            timeout=3.0,
        )
        line = res.stdout.strip()
        if "=" in line:
            return int(line.split("=")[1])
    except Exception:
        pass
    return 0


def check_process_memory(pid: int) -> Tuple[bool, float, str]:
    if pid <= 0:
        return (False, 0.0, "invalid PID")
    try:
        proc_status = Path(f"/proc/{pid}/status")
        if not proc_status.exists():
            return (False, 0.0, f"PID {pid} not found in /proc")

        rss_kb = 0.0
        with open(proc_status, "r", encoding="utf-8") as f:
            for line in f:
                if line.startswith("VmRSS:"):
                    parts = line.split()
                    rss_kb = float(parts[1])
                    break
        rss_mb = round(rss_kb / 1024.0, 2)
        if rss_mb > MAX_RSS_MB:
            return (
                False,
                rss_mb,
                f"Memory threshold exceeded: {rss_mb} MB > {MAX_RSS_MB} MB",
            )
        return (True, rss_mb, f"{rss_mb} MB")
    except Exception as e:
        return (False, 0.0, f"Error checking memory: {e}")


def http_get(url: str, timeout: float = TIMEOUT) -> Tuple[int, float, Dict[str, str], str]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "CouscousBabel-MonitoringProbe/1.0"},
    )
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            latency_ms = round((time.time() - t0) * 1000, 2)
            headers = {}
            for k in response.headers.keys():
                headers[k.lower()] = ", ".join(response.headers.get_all(k))
            body = response.read(65536).decode("utf-8", errors="replace")
            return (response.status, latency_ms, headers, body)
    except urllib.error.HTTPError as e:
        latency_ms = round((time.time() - t0) * 1000, 2)
        headers = {k.lower(): v for k, v in e.headers.items()} if hasattr(e, "headers") else {}
        body = e.read(2048).decode("utf-8", errors="replace") if hasattr(e, "read") else ""
        return (e.code, latency_ms, headers, body)
    except Exception as e:
        latency_ms = round((time.time() - t0) * 1000, 2)
        return (0, latency_ms, {}, str(e))


def http_post_json(url: str, payload: dict, timeout: float = TIMEOUT) -> Tuple[int, float, str]:
    data_bytes = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data_bytes,
        headers={
            "User-Agent": "CouscousBabel-MonitoringProbe/1.0",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            latency_ms = round((time.time() - t0) * 1000, 2)
            body = response.read(2048).decode("utf-8", errors="replace")
            return (response.status, latency_ms, body)
    except urllib.error.HTTPError as e:
        latency_ms = round((time.time() - t0) * 1000, 2)
        body = e.read(2048).decode("utf-8", errors="replace") if hasattr(e, "read") else ""
        return (e.code, latency_ms, body)
    except Exception as e:
        latency_ms = round((time.time() - t0) * 1000, 2)
        return (0, latency_ms, str(e))


def probe_endpoints() -> Dict[str, Any]:
    results: Dict[str, Any] = {}

    # 1. Direct upstream check on port 3002
    direct_status, direct_lat, _, direct_body = http_get(f"{DIRECT_URL}{APP_PREFIX}/fr")
    results["upstream_direct_fr"] = {
        "ok": direct_status == 200 and "Couscous" in direct_body,
        "status_code": direct_status,
        "latency_ms": direct_lat,
    }

    # 2. Key Pages via Reverse Proxy
    routes = [
        ("page_fr", f"{APP_PREFIX}/fr"),
        ("page_menu", f"{APP_PREFIX}/fr/menu"),
        ("page_contact", f"{APP_PREFIX}/fr/contact"),
        ("page_about", f"{APP_PREFIX}/fr/about"),
        ("page_gallery", f"{APP_PREFIX}/fr/gallery"),
        ("page_reviews", f"{APP_PREFIX}/fr/reviews"),
        ("page_en", f"{APP_PREFIX}/en"),
        ("page_ar", f"{APP_PREFIX}/ar"),
    ]

    for name, path in routes:
        code, lat, headers, body = http_get(f"{BASE_URL}{path}")
        is_html = "<html" in body.lower() or "<!doctype" in body.lower()
        ok = code == 200 and is_html
        results[name] = {
            "ok": ok,
            "status_code": code,
            "latency_ms": lat,
            "content_type": headers.get("content-type", ""),
        }

    # 3. Static Assets & Cache Policy check
    assets = [
        ("asset_logo", f"{APP_PREFIX}/logo-couscous-babel.svg", "svg"),
        ("asset_icon", f"{APP_PREFIX}/icon.svg", "svg"),
        ("asset_gallery_royal", f"{APP_PREFIX}/images/gallery/couscous-royal.jpg", "jpg"),
        ("asset_motif_flower", f"{APP_PREFIX}/motif-flower.svg", "svg"),
    ]
    for name, path, ext in assets:
        code, lat, headers, _ = http_get(f"{BASE_URL}{path}")
        cache_control = headers.get("cache-control", "")
        has_cache = "max-age" in cache_control
        results[name] = {
            "ok": code == 200 and has_cache,
            "status_code": code,
            "latency_ms": lat,
            "content_type": headers.get("content-type", ""),
            "cache_control": cache_control,
        }

    # 4. API Telemetry Route check (POST /api/track)
    post_code, post_lat, post_body = http_post_json(
        f"{BASE_URL}{APP_PREFIX}/api/track",
        {"event": "call_click"},
    )
    # 200 with {"ok": true}
    track_ok = post_code == 200 and '"ok":true' in post_body.replace(" ", "")
    results["api_track"] = {
        "ok": track_ok,
        "status_code": post_code,
        "latency_ms": post_lat,
        "response": post_body.strip(),
    }

    return results


def attempt_auto_recovery() -> bool:
    logging.warning("Auto-recovery: Triggering 'systemctl restart site-couscous.service'...")
    try:
        res = subprocess.run(
            ["systemctl", "restart", "site-couscous.service"],
            capture_output=True,
            text=True,
            timeout=10.0,
        )
        if res.returncode != 0:
            logging.error(f"Restart failed: {res.stderr}")
            return False

        time.sleep(3.0)
        is_active, status = check_systemd_unit("site-couscous.service")
        if is_active:
            logging.info("Auto-recovery successful: site-couscous.service is now active.")
            return True
        else:
            logging.error(f"Auto-recovery failed: site-couscous.service status is {status}")
            return False
    except Exception as e:
        logging.error(f"Auto-recovery exception: {e}")
        return False


def run_monitoring_cycle(auto_recover: bool = True) -> Dict[str, Any]:
    now_iso = datetime.now(timezone.utc).isoformat()
    report: Dict[str, Any] = {
        "timestamp": now_iso,
        "service": "couscousbabel",
        "overall_status": "UNKNOWN",
        "systemd": {},
        "process": {},
        "endpoints": {},
        "failures": [],
    }

    # 1. Check systemd units
    nginx_ok, nginx_status = check_systemd_unit("nginx.service")
    report["systemd"]["nginx"] = {"ok": nginx_ok, "status": nginx_status}
    if not nginx_ok:
        report["failures"].append("nginx.service")

    service_ok, service_status = check_systemd_unit("site-couscous.service")
    report["systemd"]["site-couscous"] = {"ok": service_ok, "status": service_status}
    if not service_ok:
        report["failures"].append("site-couscous.service")

    # 2. Check process memory
    pid = get_service_pid("site-couscous.service")
    mem_ok, rss_mb, mem_desc = check_process_memory(pid)
    report["process"] = {
        "pid": pid,
        "ok": mem_ok,
        "rss_mb": rss_mb,
        "description": mem_desc,
    }
    if not mem_ok:
        report["failures"].append("service_memory")

    # 3. Probe endpoints
    endpoints = probe_endpoints()
    report["endpoints"] = endpoints
    for key, data in endpoints.items():
        if isinstance(data, dict) and not data.get("ok"):
            report["failures"].append(key)

    # 4. Status determination & auto-recovery
    critical_triggers = {"site-couscous.service", "upstream_direct_fr", "page_fr"}
    has_critical = any(f in critical_triggers for f in report["failures"])

    if not report["failures"]:
        report["overall_status"] = "HEALTHY"
    elif has_critical:
        report["overall_status"] = "CRITICAL"
        if auto_recover:
            recovered = attempt_auto_recovery()
            report["auto_recovered"] = recovered
            if recovered:
                # Re-probe critical endpoints
                endpoints_after = probe_endpoints()
                report["endpoints_post_recovery"] = endpoints_after
                if endpoints_after.get("page_fr", {}).get("ok"):
                    report["overall_status"] = "RECOVERED"
    else:
        report["overall_status"] = "DEGRADED"

    # 5. Write JSON manifests
    try:
        PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
        tmp_pub = HEALTH_JSON_PUBLIC.with_suffix(".tmp")
        with open(tmp_pub, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        os.replace(tmp_pub, HEALTH_JSON_PUBLIC)

        LOG_DIR.mkdir(parents=True, exist_ok=True)
        tmp_log = HEALTH_JSON_LOG.with_suffix(".tmp")
        with open(tmp_log, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        os.replace(tmp_log, HEALTH_JSON_LOG)
    except Exception as e:
        logging.error(f"Failed to export health.json: {e}")

    # 6. Structured log
    lat_home = endpoints.get("page_fr", {}).get("latency_ms", 0.0)
    lat_menu = endpoints.get("page_menu", {}).get("latency_ms", 0.0)
    log_msg = (
        f"Health check [{report['overall_status']}]: "
        f"Nginx={nginx_status}, Service={service_status}, "
        f"PID={pid} ({rss_mb} MB), "
        f"Latency(Home={lat_home}ms, Menu={lat_menu}ms), "
        f"Failures={len(report['failures'])}"
    )
    if report["failures"]:
        log_msg += f" [{', '.join(report['failures'])}]"
        logging.warning(log_msg)
    else:
        logging.info(log_msg)

    return report


def main() -> None:
    parser = argparse.ArgumentParser(description="Couscous Babel Health Check & Monitoring Probe")
    parser.add_argument("--check-once", action="store_true", help="Run a single check cycle and exit")
    parser.add_argument("--json", action="store_true", help="Print result as JSON")
    parser.add_argument("--no-recovery", action="store_true", help="Disable automatic restart recovery")
    parser.add_argument("-v", "--verbose", action="store_true", help="Enable verbose debug logging")
    args = parser.parse_args()

    setup_logging(verbose=args.verbose)
    report = run_monitoring_cycle(auto_recover=not args.no_recovery)

    if args.json:
        print(json.dumps(report, indent=2, ensure_ascii=False))

    if report["overall_status"] in ("HEALTHY", "RECOVERED"):
        sys.exit(0)
    elif report["overall_status"] == "DEGRADED":
        sys.exit(1)
    else:
        sys.exit(2)


if __name__ == "__main__":
    main()
