from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import (
    User, Dataset, DataPoint, TrainingRun, TrainingResult,
    ParameterStatistics, Anomaly, Forecast,
)
from schemas import TrainingRequest, TrainingRunResponse, ModelMetricsResponse, StatisticsResponse
from auth import get_current_user
from ml.preprocessing import preprocess_data, calculate_statistics
from ml.arima_model import train_arima
from ml.prophet_model import train_prophet
from ml.isolation_forest import detect_anomalies
from datetime import datetime, timezone
import json

router = APIRouter(prefix="/api/train", tags=["Training"])


@router.post("/", response_model=TrainingRunResponse)
def start_training(
    request: TrainingRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not request.dataset_ids:
        raise HTTPException(status_code=400, detail="No datasets selected")
    if not request.models:
        raise HTTPException(status_code=400, detail="No models selected")

    # Validate models
    valid_models = {"arima", "prophet", "isolation_forest"}
    for m in request.models:
        if m not in valid_models:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid model: {m}. Choose from: {valid_models}",
            )

    # Load data points from selected datasets
    datasets = (
        db.query(Dataset)
        .filter(Dataset.id.in_(request.dataset_ids), Dataset.user_id == current_user.id)
        .all()
    )

    if not datasets:
        raise HTTPException(status_code=404, detail="No matching datasets found")

    dataset_ids_found = [ds.id for ds in datasets]
    all_points = (
        db.query(DataPoint)
        .filter(DataPoint.dataset_id.in_(dataset_ids_found))
        .order_by(DataPoint.dataset_id, DataPoint.row_index)
        .all()
    )

    if not all_points:
        raise HTTPException(status_code=400, detail="Selected datasets have no data points")

    # Extract parameter arrays
    tds_values = [dp.tds for dp in all_points]
    ph_values = [dp.ph for dp in all_points]
    tss_values = [dp.tss for dp in all_points]

    # Create training run record
    run = TrainingRun(
        user_id=current_user.id,
        dataset_ids=json.dumps(dataset_ids_found),
        models_used=json.dumps(request.models),
        status="running",
        total_rows=len(all_points),
    )
    db.add(run)
    db.commit()
    db.refresh(run)

    try:
        # Preprocess data
        cleaned = preprocess_data(tds_values, ph_values, tss_values)

        # Calculate and store statistics
        for param_name, series in cleaned.items():
            stats = calculate_statistics(series)
            stat_record = ParameterStatistics(
                run_id=run.id,
                parameter=param_name,
                mean=stats["mean"],
                std=stats["std"],
                min_val=stats["min_val"],
                max_val=stats["max_val"],
            )
            db.add(stat_record)

        # Run selected models
        arima_results = {}
        prophet_results = {}
        isolation_results = {}

        if "arima" in request.models:
            # Run ARIMA for each parameter
            for param_name, series in cleaned.items():
                result = train_arima(series)
                arima_results[param_name] = result

                # Store forecasts
                for fc in result["forecasts"]:
                    forecast_record = Forecast(
                        run_id=run.id,
                        model_name="arima",
                        parameter=param_name,
                        period_index=fc["period_index"],
                        date_label=fc["date_label"],
                        value=fc["value"],
                        upper_bound=fc["upper_bound"],
                        lower_bound=fc["lower_bound"],
                    )
                    db.add(forecast_record)

            # Average metrics across parameters
            all_mse = [r["metrics"]["mse"] for r in arima_results.values()]
            all_rmse = [r["metrics"]["rmse"] for r in arima_results.values()]
            all_mae = [r["metrics"]["mae"] for r in arima_results.values()]

            arima_result_record = TrainingResult(
                run_id=run.id,
                model_name="arima",
                mse=round(sum(all_mse) / len(all_mse), 6) if all_mse else 0,
                rmse=round(sum(all_rmse) / len(all_rmse), 6) if all_rmse else 0,
                mae=round(sum(all_mae) / len(all_mae), 6) if all_mae else 0,
            )
            db.add(arima_result_record)

        if "prophet" in request.models:
            for param_name, series in cleaned.items():
                result = train_prophet(series)
                prophet_results[param_name] = result

                for fc in result["forecasts"]:
                    forecast_record = Forecast(
                        run_id=run.id,
                        model_name="prophet",
                        parameter=param_name,
                        period_index=fc["period_index"],
                        date_label=fc["date_label"],
                        value=fc["value"],
                        upper_bound=fc["upper_bound"],
                        lower_bound=fc["lower_bound"],
                    )
                    db.add(forecast_record)

            all_mse = [r["metrics"]["mse"] for r in prophet_results.values()]
            all_rmse = [r["metrics"]["rmse"] for r in prophet_results.values()]
            all_mae = [r["metrics"]["mae"] for r in prophet_results.values()]

            prophet_result_record = TrainingResult(
                run_id=run.id,
                model_name="prophet",
                mse=round(sum(all_mse) / len(all_mse), 6) if all_mse else 0,
                rmse=round(sum(all_rmse) / len(all_rmse), 6) if all_rmse else 0,
                mae=round(sum(all_mae) / len(all_mae), 6) if all_mae else 0,
            )
            db.add(prophet_result_record)

        if "isolation_forest" in request.models:
            iso_result = detect_anomalies(
                cleaned.get("TDS"),
                cleaned.get("pH"),
                cleaned.get("TSS"),
            )
            isolation_results = iso_result

            # Store anomalies
            for anomaly in iso_result["anomalies"]:
                anomaly_record = Anomaly(
                    run_id=run.id,
                    parameter=anomaly["parameter"],
                    value=anomaly["value"],
                    deviation=anomaly["deviation"],
                    severity=anomaly["severity"],
                    data_point_index=anomaly["data_point_index"],
                )
                db.add(anomaly_record)

            iso_result_record = TrainingResult(
                run_id=run.id,
                model_name="isolation_forest",
                anomalies_detected=iso_result["total_anomalies"],
                contamination=iso_result["contamination_rate"],
            )
            db.add(iso_result_record)

        # Mark training as complete
        run.status = "completed"
        run.completed_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(run)

        # Build response
        return _build_run_response(run, db)

    except Exception as e:
        run.status = "failed"
        db.commit()
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")


@router.get("/results", response_model=TrainingRunResponse)
def get_latest_results(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    run = (
        db.query(TrainingRun)
        .filter(TrainingRun.user_id == current_user.id, TrainingRun.status == "completed")
        .order_by(TrainingRun.completed_at.desc())
        .first()
    )

    if not run:
        raise HTTPException(status_code=404, detail="No training results found")

    return _build_run_response(run, db)


@router.get("/results/{run_id}", response_model=TrainingRunResponse)
def get_run_results(
    run_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    run = (
        db.query(TrainingRun)
        .filter(TrainingRun.id == run_id, TrainingRun.user_id == current_user.id)
        .first()
    )

    if not run:
        raise HTTPException(status_code=404, detail="Training run not found")

    return _build_run_response(run, db)


def _build_run_response(run: TrainingRun, db: Session) -> TrainingRunResponse:
    """Build a complete TrainingRunResponse from a TrainingRun."""
    results = db.query(TrainingResult).filter(TrainingResult.run_id == run.id).all()
    stats = db.query(ParameterStatistics).filter(ParameterStatistics.run_id == run.id).all()

    return TrainingRunResponse(
        id=run.id,
        dataset_ids=run.dataset_ids,
        models_used=run.models_used,
        status=run.status,
        total_rows=run.total_rows,
        started_at=run.started_at,
        completed_at=run.completed_at,
        results=[
            ModelMetricsResponse(
                model_name=r.model_name,
                mse=r.mse,
                rmse=r.rmse,
                mae=r.mae,
                anomalies_detected=r.anomalies_detected,
                contamination=r.contamination,
            )
            for r in results
        ],
        statistics=[
            StatisticsResponse(
                parameter=s.parameter,
                mean=s.mean,
                std=s.std,
                min_val=s.min_val,
                max_val=s.max_val,
            )
            for s in stats
        ],
    )
