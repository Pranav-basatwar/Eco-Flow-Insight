from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


# ============ Auth Schemas ============

class UserCreate(BaseModel):
    username: str
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ============ Dataset Schemas ============

class DatasetResponse(BaseModel):
    id: int
    name: str
    upload_date: datetime
    row_count: int

    class Config:
        from_attributes = True


class DatasetListResponse(BaseModel):
    datasets: List[DatasetResponse]


# ============ Training Schemas ============

class TrainingRequest(BaseModel):
    dataset_ids: List[int]
    models: List[str]  # ["arima", "prophet", "isolation_forest"]


class ModelMetricsResponse(BaseModel):
    model_name: str
    mse: Optional[float] = None
    rmse: Optional[float] = None
    mae: Optional[float] = None
    anomalies_detected: Optional[int] = None
    contamination: Optional[float] = None


class StatisticsResponse(BaseModel):
    parameter: str
    mean: float
    std: float
    min_val: float
    max_val: float


class TrainingRunResponse(BaseModel):
    id: int
    dataset_ids: str
    models_used: str
    status: str
    total_rows: int
    started_at: datetime
    completed_at: Optional[datetime] = None
    results: List[ModelMetricsResponse] = []
    statistics: List[StatisticsResponse] = []

    class Config:
        from_attributes = True


# ============ Analysis Schemas ============

class ForecastPoint(BaseModel):
    model_name: str
    parameter: str
    period_index: int
    date_label: str
    value: float
    upper_bound: Optional[float] = None
    lower_bound: Optional[float] = None


class HistoricalPoint(BaseModel):
    row_index: int
    tds: Optional[float] = None
    ph: Optional[float] = None
    tss: Optional[float] = None


class ForecastResponse(BaseModel):
    historical: List[HistoricalPoint]
    forecasts: List[ForecastPoint]


class AnomalyResponse(BaseModel):
    id: int
    parameter: str
    value: float
    deviation: float
    severity: str
    data_point_index: int

    class Config:
        from_attributes = True


class AnomalyListResponse(BaseModel):
    anomalies: List[AnomalyResponse]
    total_count: int


# ============ Settings Schemas ============

class ThresholdUpdate(BaseModel):
    tds: float = 500.0
    tss: float = 200.0
    ph_min: float = 6.5
    ph_max: float = 8.5


class ThresholdResponse(BaseModel):
    tds: float
    tss: float
    ph_min: float
    ph_max: float

    class Config:
        from_attributes = True


# ============ Dashboard Schemas ============

class DashboardMetric(BaseModel):
    title: str
    value: str
    change: str
    status: str  # normal, warning, danger


class DashboardResponse(BaseModel):
    metrics: List[DashboardMetric]
    has_training_results: bool
    anomalies_count: int = 0
    arima_accuracy: Optional[float] = None
    prophet_accuracy: Optional[float] = None
