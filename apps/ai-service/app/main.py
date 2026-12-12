from datetime import datetime, timezone
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(
    title="SRBIS AI Service",
    description="Anomaly Detection, Market Basket Analysis & Demand Forecasting API",
    version="0.1.0",
)


class HealthResponse(BaseModel):
    status: str
    service: str
    timestamp: str


class SalesAnomalyRequest(BaseModel):
    tenant_id: str
    branch_id: str
    daily_totals_rwf: list[float] = Field(min_length=1)


class DemandForecastRequest(BaseModel):
    tenant_id: str
    branch_id: str
    product_id: str
    horizon_days: int = Field(default=7, ge=1, le=90)


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def get_health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="srbis-ai-service",
        timestamp=datetime.now(timezone.utc).isoformat(),
    )


@app.post("/api/v1/anomalies/sales", tags=["Anomaly Detection"])
def detect_sales_anomalies(payload: SalesAnomalyRequest) -> dict:
    mean_val = sum(payload.daily_totals_rwf) / len(payload.daily_totals_rwf)
    return {
        "tenant_id": payload.tenant_id,
        "branch_id": payload.branch_id,
        "baseline_mean_rwf": round(mean_val, 2),
        "anomalies": [],
        "note": "Baseline scaffold; Isolation Forest model integration in Phase 5.",
    }


@app.post("/api/v1/forecast/demand", tags=["Demand Forecasting"])
def forecast_demand(payload: DemandForecastRequest) -> dict:
    return {
        "tenant_id": payload.tenant_id,
        "branch_id": payload.branch_id,
        "product_id": payload.product_id,
        "horizon_days": payload.horizon_days,
        "forecast": [],
        "note": "Baseline scaffold; forecasting model integration in Phase 5.",
    }
