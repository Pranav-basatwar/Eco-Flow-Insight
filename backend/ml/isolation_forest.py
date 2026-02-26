import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest as IForest


def detect_anomalies(
    tds_series: pd.Series | None,
    ph_series: pd.Series | None,
    tss_series: pd.Series | None,
    contamination: float = 0.05,
) -> dict:
    """
    Run Isolation Forest anomaly detection on water quality parameters.
    Returns detected anomalies with severity classification.
    """
    anomalies = []

    for param_name, series in [("TDS", tds_series), ("pH", ph_series), ("TSS", tss_series)]:
        if series is None or len(series) < 5:
            continue

        values = series.values.reshape(-1, 1)

        try:
            # Fit Isolation Forest
            model = IForest(
                contamination=min(contamination, 0.5),
                random_state=42,
                n_estimators=100,
            )
            predictions = model.fit_predict(values)

            # Get anomaly scores
            scores = model.decision_function(values)

            mean_val = float(np.mean(series))
            std_val = float(np.std(series))

            for idx, (pred, score, val) in enumerate(zip(predictions, scores, series)):
                if pred == -1:  # Anomaly
                    deviation = abs(float(val) - mean_val)
                    severity = "high" if deviation > 3 * std_val else "medium"
                    anomalies.append({
                        "parameter": param_name,
                        "value": round(float(val), 2),
                        "deviation": round(deviation, 2),
                        "severity": severity,
                        "data_point_index": int(idx),
                    })
        except Exception:
            # Fallback: z-score based detection
            mean_val = float(np.mean(series))
            std_val = float(np.std(series)) if len(series) > 1 else 1.0

            for idx, val in enumerate(series):
                z_score = abs(float(val) - mean_val) / std_val if std_val > 0 else 0
                if z_score > 2:
                    severity = "high" if z_score > 3 else "medium"
                    anomalies.append({
                        "parameter": param_name,
                        "value": round(float(val), 2),
                        "deviation": round(abs(float(val) - mean_val), 2),
                        "severity": severity,
                        "data_point_index": int(idx),
                    })

    total_points = sum(
        len(s) for s in [tds_series, ph_series, tss_series] if s is not None
    )
    total_anomalies = len(anomalies)
    contamination_rate = total_anomalies / total_points if total_points > 0 else 0.0

    return {
        "anomalies": anomalies,
        "total_anomalies": total_anomalies,
        "contamination_rate": round(contamination_rate, 4),
    }
