// Utility functions for managing alert threshold settings

export interface AlertThresholds {
  tds: number;
  tss: number;
  phMin: number;
  phMax: number;
}

const DEFAULT_THRESHOLDS: AlertThresholds = {
  tds: 500,
  tss: 200,
  phMin: 6.5,
  phMax: 8.5,
};

export const getAlertThresholds = (): AlertThresholds => {
  const stored = localStorage.getItem("alertThresholds");
  if (stored) {
    return JSON.parse(stored);
  }
  return DEFAULT_THRESHOLDS;
};

export const saveAlertThresholds = (thresholds: AlertThresholds) => {
  localStorage.setItem("alertThresholds", JSON.stringify(thresholds));
  window.dispatchEvent(new Event("thresholdsUpdated"));
};

export const checkParameterStatus = (
  parameter: string,
  value: number,
  thresholds: AlertThresholds
): "normal" | "warning" | "danger" => {
  switch (parameter) {
    case "TDS":
      if (value > thresholds.tds * 1.2) return "danger";
      if (value > thresholds.tds) return "warning";
      return "normal";
    case "TSS":
      if (value > thresholds.tss * 1.2) return "danger";
      if (value > thresholds.tss) return "warning";
      return "normal";
    case "pH":
      if (value < thresholds.phMin || value > thresholds.phMax) return "danger";
      if (value < thresholds.phMin * 1.05 || value > thresholds.phMax * 0.95) return "warning";
      return "normal";
    default:
      return "normal";
  }
};
