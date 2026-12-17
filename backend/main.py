from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Literal, Optional

app = FastAPI(title="Solar ROI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ROIRequest(BaseModel):
    area_sqm: float = Field(..., gt=0, description="Total rooftop area in sq. meters")
    usable_percent: float = Field(78.0, ge=10, le=100)
    building_type: Literal["residential", "industrial"] = "residential"
    monthly_bill_inr: float = Field(..., gt=0)


class AnalyzeRoofRequest(BaseModel):
    image_base64: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None


@app.get("/")
def health_check():
    return {"status": "ok", "service": "Solar ROI Backend Live"}


@app.post("/api/calculate-roi")
def calculate_roi(data: ROIRequest):
    usable_area = data.area_sqm * (data.usable_percent / 100.0)
    panel_count = max(1, int(usable_area / 2.6))
    capacity_kw = round(panel_count * 0.55, 2)
    annual_kwh = round(capacity_kw * 1500, 1)

    cost_per_kw = 55000 if data.building_type == "residential" else 48000
    installation_cost = round(capacity_kw * cost_per_kw)

    tax_benefit_inr = 0
    if data.building_type == "residential":
        if capacity_kw < 2:
            subsidy_inr = 30000
        elif capacity_kw < 3:
            subsidy_inr = 60000
        else:
            subsidy_inr = 78000
    else:
        subsidy_inr = 0
        tax_benefit_inr = round(installation_cost * 0.40 * 0.25)

    net_cost = max(0, installation_cost - subsidy_inr - tax_benefit_inr)

    tariff_per_kwh = 8.0 if data.building_type == "residential" else 9.5
    max_annual_bill_savings = data.monthly_bill_inr * 12
    year1_savings = min(annual_kwh * tariff_per_kwh, max_annual_bill_savings)

    yearly_cashflow: List[dict] = []
    cumulative = -net_cost
    payback_years = 25.0
    payback_found = False

    for year in range(1, 26):
        degradation = (1 - 0.005) ** (year - 1)
        escalation = (1 + 0.03) ** (year - 1)
        yearly_saving = round(year1_savings * degradation * escalation)
        cumulative += yearly_saving

        if not payback_found and cumulative >= 0:
            prev_cum = cumulative - yearly_saving
            fraction = abs(prev_cum) / yearly_saving if yearly_saving else 0
            payback_years = round((year - 1) + fraction, 1)
            payback_found = True

        yearly_cashflow.append({
            "year": year,
            "savings_inr": yearly_saving,
            "cumulative_cashflow_inr": round(cumulative),
        })

    co2_saved_tons = round((annual_kwh * 25 * 0.82) / 1000, 1)

    return {
        "panel_count": panel_count,
        "capacity_kw": capacity_kw,
        "annual_kwh": annual_kwh,
        "installation_cost": installation_cost,
        "subsidy_inr": subsidy_inr,
        "tax_benefit_inr": tax_benefit_inr,
        "net_cost": net_cost,
        "payback_years": payback_years,
        "co2_saved_tons": co2_saved_tons,
        "yearly_cashflow": yearly_cashflow,
    }


@app.post("/api/analyze-roof")
def analyze_roof(data: AnalyzeRoofRequest):
    try:
        return {
            "usable_percent": 78,
            "obstacles": ["Parapet Wall", "Water Tank"],
            "shadow_risk": "Low",
            "source": "mock_fallback",
        }
    except Exception:
        return {
            "usable_percent": 78,
            "obstacles": ["Parapet Wall", "Water Tank"],
            "shadow_risk": "Low",
            "source": "safety_fallback",
        }


@app.get("/api/demo-locations")
def get_demo_locations():
    return {
        "tariff_rates_inr": {
            "residential": 8.0,
            "industrial": 9.5,
        },
        "locations": [
            {
                "id": "home-vdn",
                "name": "Vidyadhar Nagar Home",
                "building_type": "residential",
                "lat": 26.9612,
                "lng": 75.7788,
                "area_sqm": 120,
                "monthly_bill_inr": 4500,
            },
            {
                "id": "campus-kukas",
                "name": "Arya College Campus (Kukas)",
                "building_type": "industrial",
                "lat": 27.0289,
                "lng": 75.8938,
                "area_sqm": 850,
                "monthly_bill_inr": 150000,
            },
            {
                "id": "factory-sitapura",
                "name": "Sitapura Industrial Unit",
                "building_type": "industrial",
                "lat": 26.7824,
                "lng": 75.8266,
                "area_sqm": 600,
                "monthly_bill_inr": 95000,
            },
        ],
    }