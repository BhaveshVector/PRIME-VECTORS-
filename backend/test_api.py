import base64
import csv
import io
from types import SimpleNamespace

from fastapi.testclient import TestClient

import main
from services import irradiance as irradiance_svc
from services import vision as vision_svc

client = TestClient(main.app)

TINY_PNG_BYTES = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
)
TINY_PNG_B64 = base64.b64encode(TINY_PNG_BYTES).decode("ascii")


def test_health_and_demo_locations(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    res = client.get("/")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["service"] == "Solar ROI Backend Live"
    assert body["vision_ready"] is False
    assert body["model"] == "gemini-3.5-flash-lite"
    assert body["locations_count"] == 3

    loc_res = client.get("/api/demo-locations")
    assert loc_res.status_code == 200
    loc_body = loc_res.json()
    assert loc_body["tariff_rates_inr"] == {"residential": 8.0, "industrial": 9.5}
    assert {loc["id"] for loc in loc_body["locations"]} == {
        "home-vdn",
        "campus-kukas",
        "factory-sitapura",
    }


def test_cors_headers_allow_credentials_false():
    res = client.get("/", headers={"Origin": "http://localhost:5173"})
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == "*"
    assert res.headers.get("access-control-allow-credentials") is None

    preflight = client.options(
        "/api/calculate-roi",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert preflight.status_code == 200
    assert preflight.headers.get("access-control-allow-origin") == "*"
    assert preflight.headers.get("access-control-allow-credentials") is None


def test_pm_surya_ghar_residential_slabs():
    # 7.8 sqm @ 100% -> 3 panels -> 1.65 kW -> 1.65 * 30,000 = 49,500
    r_1_65 = client.post(
        "/api/calculate-roi",
        json={
            "area_sqm": 7.8,
            "usable_percent": 100,
            "building_type": "residential",
            "monthly_bill_inr": 5000,
        },
    )
    assert r_1_65.status_code == 200
    b_1_65 = r_1_65.json()
    assert b_1_65["capacity_kw"] == 1.65
    assert b_1_65["subsidy_inr"] == 49500
    assert b_1_65["ad_tax_savings_5yr_inr"] == 0
    assert b_1_65["tax_benefit_inr"] == 0

    # 13.0 sqm @ 100% -> 5 panels -> 2.75 kW -> 60,000 + 0.75 * 18,000 = 73,500
    r_2_75 = client.post(
        "/api/calculate-roi",
        json={
            "area_sqm": 13.0,
            "usable_percent": 100,
            "building_type": "residential",
            "monthly_bill_inr": 8000,
        },
    )
    assert r_2_75.status_code == 200
    b_2_75 = r_2_75.json()
    assert b_2_75["capacity_kw"] == 2.75
    assert b_2_75["subsidy_inr"] == 73500

    # 15.6 sqm @ 100% -> 6 panels -> 3.3 kW -> capped at 78,000
    r_3_3 = client.post(
        "/api/calculate-roi",
        json={
            "area_sqm": 15.6,
            "usable_percent": 100,
            "building_type": "residential",
            "monthly_bill_inr": 10000,
        },
    )
    assert r_3_3.status_code == 200
    b_3_3 = r_3_3.json()
    assert b_3_3["capacity_kw"] == 3.3
    assert b_3_3["subsidy_inr"] == 78000


def test_industrial_wdv_ad_schedule():
    payload = {
        "area_sqm": 100,
        "usable_percent": 78,
        "building_type": "industrial",
        "monthly_bill_inr": 50000,
        "tax_rate": 0.25,
        "put_to_use_180_days": True,
    }
    res_full = client.post("/api/calculate-roi", json=payload)
    assert res_full.status_code == 200
    full = res_full.json()

    assert full["subsidy_inr"] == 0
    inst_cost = full["installation_cost"]
    assert full["yearly_cashflow"][0]["tax_saving_inr"] == round(inst_cost * 0.40 * 0.25)
    assert full["yearly_cashflow"][1]["tax_saving_inr"] == round(
        (inst_cost * 0.60) * 0.40 * 0.25
    )
    assert all(row["tax_saving_inr"] == 0 for row in full["yearly_cashflow"][5:])
    assert full["ad_tax_savings_5yr_inr"] == sum(
        row["tax_saving_inr"] for row in full["yearly_cashflow"][:5]
    )
    assert full["tax_benefit_inr"] == full["ad_tax_savings_5yr_inr"]

    # Half-year rule when put to use < 180 days (20% in Year 1, then 40% WDV)
    payload_half = {**payload, "put_to_use_180_days": False}
    res_half = client.post("/api/calculate-roi", json=payload_half)
    assert res_half.status_code == 200
    half = res_half.json()

    assert half["yearly_cashflow"][0]["tax_saving_inr"] == round(inst_cost * 0.20 * 0.25)
    assert half["yearly_cashflow"][1]["tax_saving_inr"] == round(
        (inst_cost * 0.80) * 0.40 * 0.25
    )
    assert half["ad_tax_savings_5yr_inr"] == sum(
        row["tax_saving_inr"] for row in half["yearly_cashflow"][:5]
    )


def test_calculate_roi_edge_cases():
    neg = client.post(
        "/api/calculate-roi",
        json={
            "area_sqm": -10,
            "usable_percent": 78,
            "building_type": "residential",
            "monthly_bill_inr": 3000,
        },
    )
    assert neg.status_code == 422

    tiny = client.post(
        "/api/calculate-roi",
        json={
            "area_sqm": 100,
            "usable_percent": 78,
            "building_type": "residential",
            "monthly_bill_inr": 0.01,
        },
    )
    assert tiny.status_code == 200
    body = tiny.json()
    assert body["payback_years"] == 25.0
    assert len(body["yearly_cashflow"]) == 25


def test_irradiance_pvgis_mock_success_and_fallback(monkeypatch):
    irradiance_svc.clear_irradiance_cache()
    calls = []

    def fake_get(url, params=None, timeout=None):
        calls.append((url, params, timeout))
        return SimpleNamespace(
            raise_for_status=lambda: None,
            json=lambda: {"outputs": {"totals": {"fixed": {"E_y": 1642.34}}}},
        )

    monkeypatch.setattr(irradiance_svc.httpx, "get", fake_get)

    res = client.post(
        "/api/calculate-roi",
        json={
            "area_sqm": 120,
            "usable_percent": 78,
            "building_type": "residential",
            "monthly_bill_inr": 4500,
            "lat": 26.9612,
            "lng": 75.7788,
            "use_live_irradiance": True,
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["yield_source"] == "pvgis_5_3"
    assert body["annual_yield_per_kw"] == 1642.3
    assert len(calls) == 1

    # Second call with same rounded coordinates hits in-memory cache
    res_cached = client.post(
        "/api/calculate-roi",
        json={
            "area_sqm": 120,
            "usable_percent": 78,
            "building_type": "residential",
            "monthly_bill_inr": 4500,
            "lat": 26.9614,
            "lng": 75.7789,
            "use_live_irradiance": True,
        },
    )
    assert res_cached.status_code == 200
    assert res_cached.json()["yield_source"] == "pvgis_5_3"
    assert len(calls) == 1

    # Failure fallback for uncached coordinates
    irradiance_svc.clear_irradiance_cache()

    def failing_get(url, params=None, timeout=None):
        raise RuntimeError("PVGIS unreachable")

    monkeypatch.setattr(irradiance_svc.httpx, "get", failing_get)
    res_fail = client.post(
        "/api/calculate-roi",
        json={
            "area_sqm": 120,
            "usable_percent": 78,
            "building_type": "residential",
            "monthly_bill_inr": 4500,
            "lat": 27.0289,
            "lng": 75.8938,
            "use_live_irradiance": True,
        },
    )
    assert res_fail.status_code == 200
    fail_body = res_fail.json()
    assert fail_body["yield_source"] == "jaipur_default"
    assert fail_body["annual_yield_per_kw"] == 1500.0


def test_analyze_roof_fallbacks_and_upload_oversize(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key-for-test")

    assert client.post("/api/analyze-roof", json={}).json()["source"] == "mock_fallback"
    assert (
        client.post("/api/analyze-roof", json={"image_base64": "bad!!base64"}).json()["source"]
        == "mock_fallback"
    )

    oversized_bytes = b"\x89PNG\r\n\x1a\n" + b"0" * vision_svc.MAX_IMAGE_BYTES
    oversized_b64 = base64.b64encode(oversized_bytes).decode("ascii")
    assert (
        client.post("/api/analyze-roof", json={"image_base64": oversized_b64}).json()["source"]
        == "mock_fallback"
    )

    res_upload_big = client.post(
        "/api/analyze-roof-upload",
        files={"file": ("big.png", oversized_bytes, "image/png")},
    )
    assert res_upload_big.status_code == 200
    assert res_upload_big.json()["source"] == "mock_fallback"


def test_analyze_roof_gemini_success_and_exception(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "fake-key-for-test")
    captured = []

    class FakeInteractions:
        def create(self, **kwargs):
            captured.append(kwargs)
            return SimpleNamespace(
                output_text='{"usable_percent": 150.0, "obstacles": ["Water Tank", "Parapet Wall"], "shadow_risk": "Medium"}'
            )

    class FakeClient:
        def __init__(self, api_key: str):
            self.interactions = FakeInteractions()

    monkeypatch.setattr(vision_svc.genai, "Client", FakeClient)

    res_json = client.post(
        "/api/analyze-roof",
        json={"image_base64": f"data:image/png;base64,{TINY_PNG_B64}", "lat": 26.96, "lng": 75.78},
    )
    assert res_json.status_code == 200
    body = res_json.json()
    assert body["source"] == "gemini_vision"
    assert body["usable_percent"] == 100.0
    assert body["obstacles"] == ["Water Tank", "Parapet Wall"]
    assert body["shadow_risk"] == "Medium"
    assert captured[0]["model"] == "gemini-3.5-flash-lite"
    assert captured[0]["store"] is False

    res_upload = client.post(
        "/api/analyze-roof-upload",
        files={"file": ("roof.png", TINY_PNG_BYTES, "image/png")},
    )
    assert res_upload.status_code == 200
    assert res_upload.json()["source"] == "gemini_vision"

    class FailingInteractions:
        def create(self, **kwargs):
            raise RuntimeError("Simulated Gemini outage")

    class FailingClient:
        def __init__(self, api_key: str):
            self.interactions = FailingInteractions()

    monkeypatch.setattr(vision_svc.genai, "Client", FailingClient)

    res_err = client.post("/api/analyze-roof", json={"image_base64": TINY_PNG_B64})
    assert res_err.status_code == 200
    assert res_err.json()["source"] == "safety_fallback"


def test_export_csv():
    res = client.post(
        "/api/export-csv",
        json={
            "area_sqm": 120,
            "usable_percent": 78,
            "building_type": "residential",
            "monthly_bill_inr": 4500,
        },
    )
    assert res.status_code == 200
    assert res.headers["content-type"].startswith("text/csv")
    assert "solar_roi_cashflow.csv" in res.headers.get("content-disposition", "")

    rows = list(csv.reader(io.StringIO(res.text)))
    assert rows[0] == ["year", "savings_inr", "tax_saving_inr", "cumulative_cashflow_inr"]
    assert len(rows) == 26  # 1 header + 25 years
    assert rows[1][0] == "1"
    assert rows[25][0] == "25"
