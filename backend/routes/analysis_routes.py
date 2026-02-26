from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from database import get_db
from models import User, TrainingRun, DataPoint, Forecast, Anomaly, TrainingResult, ParameterStatistics
from schemas import (
    ForecastResponse, ForecastPoint, HistoricalPoint,
    AnomalyListResponse, AnomalyResponse,
    DashboardResponse, DashboardMetric,
)
from auth import get_current_user
from models import Dataset, AlertThreshold
import io
import json

router = APIRouter(prefix="/api/analysis", tags=["Analysis"])


@router.get("/forecast", response_model=ForecastResponse)
def get_forecast(
    run_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    run = _get_run(run_id, current_user.id, db)

    # Get historical data points from the trained datasets
    dataset_ids = json.loads(run.dataset_ids)
    historical_points = (
        db.query(DataPoint)
        .filter(DataPoint.dataset_id.in_(dataset_ids))
        .order_by(DataPoint.dataset_id, DataPoint.row_index)
        .all()
    )

    # Take last 10 historical points
    last_points = historical_points[-10:] if len(historical_points) > 10 else historical_points

    historical = [
        HistoricalPoint(
            row_index=dp.row_index,
            tds=dp.tds,
            ph=dp.ph,
            tss=dp.tss,
        )
        for dp in last_points
    ]

    # Get forecast data
    forecasts_db = (
        db.query(Forecast)
        .filter(Forecast.run_id == run.id)
        .order_by(Forecast.model_name, Forecast.parameter, Forecast.period_index)
        .all()
    )

    forecasts = [
        ForecastPoint(
            model_name=f.model_name,
            parameter=f.parameter,
            period_index=f.period_index,
            date_label=f.date_label,
            value=f.value,
            upper_bound=f.upper_bound,
            lower_bound=f.lower_bound,
        )
        for f in forecasts_db
    ]

    return ForecastResponse(historical=historical, forecasts=forecasts)


@router.get("/anomalies", response_model=AnomalyListResponse)
def get_anomalies(
    run_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    run = _get_run(run_id, current_user.id, db)

    anomalies_db = (
        db.query(Anomaly)
        .filter(Anomaly.run_id == run.id)
        .order_by(Anomaly.deviation.desc())
        .limit(50)
        .all()
    )

    return AnomalyListResponse(
        anomalies=[
            AnomalyResponse(
                id=a.id,
                parameter=a.parameter,
                value=a.value,
                deviation=a.deviation,
                severity=a.severity,
                data_point_index=a.data_point_index,
            )
            for a in anomalies_db
        ],
        total_count=db.query(Anomaly).filter(Anomaly.run_id == run.id).count(),
    )


@router.get("/metrics")
def get_metrics(
    run_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    run = _get_run(run_id, current_user.id, db)

    results = db.query(TrainingResult).filter(TrainingResult.run_id == run.id).all()
    stats = db.query(ParameterStatistics).filter(ParameterStatistics.run_id == run.id).all()

    return {
        "run_id": run.id,
        "status": run.status,
        "total_rows": run.total_rows,
        "timestamp": run.completed_at.isoformat() if run.completed_at else run.started_at.isoformat(),
        "models": {
            r.model_name: {
                "mse": r.mse,
                "rmse": r.rmse,
                "mae": r.mae,
                "anomalies_detected": r.anomalies_detected,
                "contamination": r.contamination,
            }
            for r in results
        },
        "statistics": {
            s.parameter: {
                "mean": s.mean,
                "std": s.std,
                "min": s.min_val,
                "max": s.max_val,
            }
            for s in stats
        },
    }


@router.get("/report")
def download_report(
    run_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    run = _get_run(run_id, current_user.id, db)

    anomalies = (
        db.query(Anomaly)
        .filter(Anomaly.run_id == run.id)
        .order_by(Anomaly.deviation.desc())
        .all()
    )

    # Build CSV
    lines = ["Parameter,Value,Deviation,Severity,DataPointIndex"]
    for a in anomalies:
        lines.append(f"{a.parameter},{a.value:.2f},{a.deviation:.2f},{a.severity.upper()},{a.data_point_index}")

    csv_content = "\n".join(lines)
    buffer = io.BytesIO(csv_content.encode("utf-8"))

    return StreamingResponse(
        buffer,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=anomalies-report-run-{run.id}.csv"},
    )


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get dashboard summary data."""
    # Check for latest training run
    run = (
        db.query(TrainingRun)
        .filter(TrainingRun.user_id == current_user.id, TrainingRun.status == "completed")
        .order_by(TrainingRun.completed_at.desc())
        .first()
    )

    # Get thresholds
    thresholds = db.query(AlertThreshold).filter(
        AlertThreshold.user_id == current_user.id
    ).first()

    # Count total data points across all datasets
    total_datasets = db.query(Dataset).filter(Dataset.user_id == current_user.id).count()
    total_points = (
        db.query(DataPoint)
        .join(Dataset)
        .filter(Dataset.user_id == current_user.id)
        .count()
    )

    if not run:
        metrics = [
            DashboardMetric(title="TDS Level", value="No Data", change="Upload data to begin", status="normal"),
            DashboardMetric(title="pH Level", value="No Data", change="Upload data to begin", status="normal"),
            DashboardMetric(title="TSS Level", value="No Data", change="Upload data to begin", status="normal"),
            DashboardMetric(title="Data Points", value=str(total_points), change=f"{total_datasets} dataset(s)", status="normal"),
        ]
        return DashboardResponse(metrics=metrics, has_training_results=False)

    # Get statistics
    stats = db.query(ParameterStatistics).filter(ParameterStatistics.run_id == run.id).all()
    stats_dict = {s.parameter: s for s in stats}

    # Get anomaly count
    anomaly_count = db.query(Anomaly).filter(Anomaly.run_id == run.id).count()

    # Get model metrics
    results = db.query(TrainingResult).filter(TrainingResult.run_id == run.id).all()
    results_dict = {r.model_name: r for r in results}

    def check_status(param: str, value: float) -> str:
        if not thresholds:
            return "normal"
        if param == "TDS":
            if value > thresholds.tds * 1.2:
                return "danger"
            if value > thresholds.tds:
                return "warning"
        elif param == "TSS":
            if value > thresholds.tss * 1.2:
                return "danger"
            if value > thresholds.tss:
                return "warning"
        elif param == "pH":
            if value < thresholds.ph_min or value > thresholds.ph_max:
                return "danger"
            if value < thresholds.ph_min * 1.05 or value > thresholds.ph_max * 0.95:
                return "warning"
        return "normal"

    metrics = []

    # TDS
    tds_stat = stats_dict.get("TDS")
    if tds_stat:
        metrics.append(DashboardMetric(
            title="TDS Level",
            value=f"{tds_stat.mean:.1f} mg/L",
            change=f"Range: {tds_stat.min_val:.0f}-{tds_stat.max_val:.0f}",
            status=check_status("TDS", tds_stat.mean),
        ))
    else:
        metrics.append(DashboardMetric(title="TDS Level", value="N/A", change="No data", status="normal"))

    # pH
    ph_stat = stats_dict.get("pH")
    if ph_stat:
        metrics.append(DashboardMetric(
            title="pH Level",
            value=f"{ph_stat.mean:.2f}",
            change=f"Range: {ph_stat.min_val:.1f}-{ph_stat.max_val:.1f}",
            status=check_status("pH", ph_stat.mean),
        ))
    else:
        metrics.append(DashboardMetric(title="pH Level", value="N/A", change="No data", status="normal"))

    # TSS
    tss_stat = stats_dict.get("TSS")
    if tss_stat:
        metrics.append(DashboardMetric(
            title="TSS Level",
            value=f"{tss_stat.mean:.1f} mg/L",
            change=f"Range: {tss_stat.min_val:.0f}-{tss_stat.max_val:.0f}",
            status=check_status("TSS", tss_stat.mean),
        ))
    else:
        metrics.append(DashboardMetric(title="TSS Level", value="N/A", change="No data", status="normal"))

    # Data Points
    metrics.append(DashboardMetric(
        title="Data Points",
        value=f"{total_points:,}",
        change=f"{total_datasets} dataset(s)",
        status="normal",
    ))

    arima_accuracy = None
    prophet_accuracy = None
    if "arima" in results_dict and results_dict["arima"].rmse is not None:
        arima_accuracy = round((1 - results_dict["arima"].rmse) * 100, 1) if results_dict["arima"].rmse < 1 else None
    if "prophet" in results_dict and results_dict["prophet"].rmse is not None:
        prophet_accuracy = round((1 - results_dict["prophet"].rmse) * 100, 1) if results_dict["prophet"].rmse < 1 else None

    return DashboardResponse(
        metrics=metrics,
        has_training_results=True,
        anomalies_count=anomaly_count,
        arima_accuracy=arima_accuracy,
        prophet_accuracy=prophet_accuracy,
    )


def _get_run(run_id: int | None, user_id: int, db: Session) -> TrainingRun:
    """Get a specific or the latest completed training run."""
    if run_id:
        run = (
            db.query(TrainingRun)
            .filter(TrainingRun.id == run_id, TrainingRun.user_id == user_id)
            .first()
        )
    else:
        run = (
            db.query(TrainingRun)
            .filter(TrainingRun.user_id == user_id, TrainingRun.status == "completed")
            .order_by(TrainingRun.completed_at.desc())
            .first()
        )

    if not run:
        raise HTTPException(status_code=404, detail="No training results found. Train models first.")

    return run
