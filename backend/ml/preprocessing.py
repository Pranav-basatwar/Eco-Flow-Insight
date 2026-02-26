import pandas as pd
import numpy as np


def preprocess_data(tds_values: list, ph_values: list, tss_values: list) -> dict:
    """
    Clean and preprocess water quality data.
    Returns dict with cleaned pandas Series for each parameter.
    """
    result = {}

    for name, values in [("TDS", tds_values), ("pH", ph_values), ("TSS", tss_values)]:
        if not values or all(v is None for v in values):
            continue

        series = pd.Series(values, dtype=float)

        # Remove obvious outliers (values that are negative or unreasonably large)
        if name == "pH":
            series = series.where((series >= 0) & (series <= 14))
        elif name == "TDS":
            series = series.where((series >= 0) & (series <= 10000))
        elif name == "TSS":
            series = series.where((series >= 0) & (series <= 5000))

        # Interpolate missing values (linear)
        series = series.interpolate(method="linear", limit_direction="both")

        # Drop any remaining NaN
        series = series.dropna().reset_index(drop=True)

        if len(series) > 0:
            result[name] = series

    return result


def calculate_statistics(series: pd.Series) -> dict:
    """Calculate descriptive statistics for a parameter series."""
    return {
        "mean": float(series.mean()),
        "std": float(series.std()) if len(series) > 1 else 0.0,
        "min_val": float(series.min()),
        "max_val": float(series.max()),
    }
