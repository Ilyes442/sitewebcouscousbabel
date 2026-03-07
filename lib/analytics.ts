"use client";

type TrackPayload = {
  event: string;
  label?: string;
  href?: string;
  locale?: string;
  page?: string;
};

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

const pushToDataLayer = (payload: TrackPayload) => {
  if (typeof window === "undefined") {
    return;
  }

  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(payload);
};

const pushToGtag = (payload: TrackPayload) => {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  window.gtag("event", payload.event, payload);
};

const pushToApi = (payload: TrackPayload) => {
  if (typeof window === "undefined") {
    return;
  }

  const body = JSON.stringify({
    ...payload,
    path: window.location.pathname,
    timestamp: new Date().toISOString()
  });

  if (typeof navigator !== "undefined" && navigator.sendBeacon) {
    const blob = new Blob([body], { type: "application/json" });
    navigator.sendBeacon("/api/track", blob);
    return;
  }

  void fetch("/api/track", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body
  });
};

export const trackConversion = (payload: TrackPayload) => {
  pushToDataLayer(payload);
  pushToGtag(payload);
  pushToApi(payload);
};
