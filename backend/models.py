from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    datasets = relationship("Dataset", back_populates="user")
    training_runs = relationship("TrainingRun", back_populates="user")
    thresholds = relationship("AlertThreshold", back_populates="user")


class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(255), nullable=False)
    upload_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    row_count = Column(Integer, default=0)

    user = relationship("User", back_populates="datasets")
    data_points = relationship("DataPoint", back_populates="dataset", cascade="all, delete-orphan")


class DataPoint(Base):
    __tablename__ = "data_points"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"), nullable=False)
    row_index = Column(Integer, nullable=False)
    timestamp = Column(String(100), nullable=True)
    tds = Column(Float, nullable=True)
    ph = Column(Float, nullable=True)
    tss = Column(Float, nullable=True)

    dataset = relationship("Dataset", back_populates="data_points")


class TrainingRun(Base):
    __tablename__ = "training_runs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    dataset_ids = Column(Text, nullable=False)  # JSON list of dataset IDs
    models_used = Column(Text, nullable=False)   # JSON list of model names
    status = Column(String(20), default="pending")  # pending, running, completed, failed
    total_rows = Column(Integer, default=0)
    started_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="training_runs")
    results = relationship("TrainingResult", back_populates="run", cascade="all, delete-orphan")
    anomalies = relationship("Anomaly", back_populates="run", cascade="all, delete-orphan")
    forecasts = relationship("Forecast", back_populates="run", cascade="all, delete-orphan")
    statistics = relationship("ParameterStatistics", back_populates="run", cascade="all, delete-orphan")


class TrainingResult(Base):
    __tablename__ = "training_results"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("training_runs.id"), nullable=False)
    model_name = Column(String(50), nullable=False)  # arima, prophet, isolation_forest
    mse = Column(Float, nullable=True)
    rmse = Column(Float, nullable=True)
    mae = Column(Float, nullable=True)
    anomalies_detected = Column(Integer, nullable=True)
    contamination = Column(Float, nullable=True)

    run = relationship("TrainingRun", back_populates="results")


class ParameterStatistics(Base):
    __tablename__ = "parameter_statistics"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("training_runs.id"), nullable=False)
    parameter = Column(String(10), nullable=False)  # TDS, pH, TSS
    mean = Column(Float, nullable=False)
    std = Column(Float, nullable=False)
    min_val = Column(Float, nullable=False)
    max_val = Column(Float, nullable=False)

    run = relationship("TrainingRun", back_populates="statistics")


class Anomaly(Base):
    __tablename__ = "anomalies"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("training_runs.id"), nullable=False)
    parameter = Column(String(10), nullable=False)
    value = Column(Float, nullable=False)
    deviation = Column(Float, nullable=False)
    severity = Column(String(10), nullable=False)  # high, medium
    data_point_index = Column(Integer, nullable=False)

    run = relationship("TrainingRun", back_populates="anomalies")


class Forecast(Base):
    __tablename__ = "forecasts"

    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(Integer, ForeignKey("training_runs.id"), nullable=False)
    model_name = Column(String(50), nullable=False)
    parameter = Column(String(10), nullable=False)
    period_index = Column(Integer, nullable=False)
    date_label = Column(String(50), nullable=False)
    value = Column(Float, nullable=False)
    upper_bound = Column(Float, nullable=True)
    lower_bound = Column(Float, nullable=True)

    run = relationship("TrainingRun", back_populates="forecasts")


class AlertThreshold(Base):
    __tablename__ = "alert_thresholds"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    tds = Column(Float, default=500.0)
    tss = Column(Float, default=200.0)
    ph_min = Column(Float, default=6.5)
    ph_max = Column(Float, default=8.5)

    user = relationship("User", back_populates="thresholds")
