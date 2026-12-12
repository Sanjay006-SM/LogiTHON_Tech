"""Tests for Transporter Registration Enhancement, profile prepopulation, editing, and recommendation access."""

from __future__ import annotations

from pathlib import Path
from typing import Dict

from fastapi.testclient import TestClient

from app.api import create_app, get_data_loader
from app.data_loader import LogisticsDataLoader


def _build_client(tmp_path: Path, monkeypatch) -> TestClient:
    monkeypatch.setenv("USER_AUTH_SECRET", "transporter-reg-test-secret-0123456789")
    monkeypatch.setenv("APP_ENV", "development")
    loader = LogisticsDataLoader(backend="json", state_dir=tmp_path / "state")
    app = create_app()
    app.dependency_overrides[get_data_loader] = lambda: loader
    return TestClient(app)


def _register(client: TestClient, payload: dict) -> tuple[Dict[str, str], dict]:
    resp = client.post("/api/v1/auth/register", json=payload)
    assert resp.status_code == 201, resp.text
    data = resp.json()
    return {"Authorization": f"Bearer {data['token']}"}, data


def test_transporter_registration_persistence_and_recommendation(
    tmp_path: Path, monkeypatch
) -> None:
    client = _build_client(tmp_path, monkeypatch)

    # 1. Register Transporter with full onboarding capabilities (no sea/air freight assumed)
    tr_headers, tr_session = _register(
        client,
        {
            "name": "Karthik Subramanian",
            "company": "Deccan Haulage & Drayage",
            "email": "karthik@deccanhaulage.in",
            "password": "Password123!",
            "role": "transporter",
            "title": "Fleet Director",
            "phone": "+91 98400 11223",
            "location": "Chennai, India",
            "registration_number": "33AABCD1234E1Z5",
            "business_address": "Plot 42, Ambattur Industrial Estate, Chennai",
            "road_transport": True,
            "rail_transport": True,
            "supported_cargo_types": ["General Cargo", "Industrial Machinery & Components"],
            "service_locations": ["Chennai", "Bengaluru", "Hosur"],
            "operating_regions": ["Chennai", "Bengaluru", "Hosur"],
            "trade_lanes": ["Chennai -> Bengaluru", "Chennai -> Hosur"],
            "services_offered": ["Road Freight", "Port Drayage", "Rail Container Shuttle"],
            "available_vehicle_types": ["LCV 7T", "20ft Container Trailer"],
            "fleet_size": 8,
            "max_vehicle_capacity_kg": 24000,
            "container_handling_capability": True,
            "special_handling_capabilities": ["GPS Tracking", "Tail-Lift"],
            "is_available": True,
            "availability_note": "Same-day dispatch from Chennai",
        },
    )

    user = tr_session["user"]
    provider = tr_session["provider"]
    assert user["role"] == "transporter"
    assert provider is not None
    assert provider["user_id"] == user["user_id"]
    assert user["provider_id"] == provider["provider_id"]
    assert provider["category"] == "transporter"
    assert provider["supported_modes"] == []
    assert provider["road_transport"] is True
    assert provider["rail_transport"] is True
    assert provider["fleet_size"] == 8
    assert provider["max_vehicle_capacity_kg"] == 24000
    assert provider["container_handling_capability"] is True
    assert provider["business_address"] == "Plot 42, Ambattur Industrial Estate, Chennai"
    assert provider["registration_number"] == "33AABCD1234E1Z5"
    assert provider["service_locations"] == ["Chennai", "Bengaluru", "Hosur"]
    assert provider["trade_lanes"] == ["Chennai -> Bengaluru", "Chennai -> Hosur"]
    assert provider["profile_complete"] is True

    # 2. Profile Settings prepopulation via GET /api/v1/auth/profile
    prof_resp = client.get("/api/v1/auth/profile", headers=tr_headers)
    assert prof_resp.status_code == 200, prof_resp.text
    prof_provider = prof_resp.json()["provider"]
    assert prof_provider["provider_id"] == provider["provider_id"]
    assert prof_provider["fleet_size"] == 8
    assert prof_provider["container_handling_capability"] is True

    # 3. Edit transporter capabilities via PUT /api/v1/auth/profile
    upd_resp = client.put(
        "/api/v1/auth/profile",
        headers=tr_headers,
        json={
            "fleet_size": 12,
            "max_vehicle_capacity_kg": 28000,
            "availability_note": "24/7 port drayage available",
        },
    )
    assert upd_resp.status_code == 200, upd_resp.text
    upd_prov = upd_resp.json()["provider"]
    assert upd_prov["fleet_size"] == 12
    assert upd_prov["max_vehicle_capacity_kg"] == 28000
    assert upd_prov["availability_note"] == "24/7 port drayage available"

    # 4. Register Exporter & Freight Forwarder (unchanged flows) and verify directory security & matching
    exp_headers, exp_session = _register(
        client,
        {
            "name": "Meera Krishnan",
            "company": "Southern Exports Ltd",
            "email": "meera@southernexports.in",
            "password": "Password123!",
            "role": "exporter",
        },
    )
    assert exp_session["provider"] is None

    ff_headers, ff_session = _register(
        client,
        {
            "name": "Arjun Mehta",
            "company": "Horizon Global Logistics",
            "email": "arjun@horizonglobal.in",
            "password": "Password123!",
            "role": "freight_forwarder",
            "supported_modes": ["SEA_FREIGHT", "AIR_FREIGHT"],
        },
    )
    assert ff_session["provider"]["supported_modes"] == ["SEA_FREIGHT", "AIR_FREIGHT"]

    # Exporter queries recommendation engine for transporter
    rec_resp = client.get(
        "/api/v1/ecosystem/providers",
        headers=exp_headers,
        params={
            "category": "transporter",
            "origin": "Chennai",
            "destination": "Bengaluru",
            "cargo_type": "General Cargo",
            "transport_mode": "ROAD_TRANSPORT",
            "weight_kg": 15000,
        },
    )
    assert rec_resp.status_code == 200, rec_resp.text
    matches = rec_resp.json()["providers"]
    assert len(matches) == 1
    matched_prov = matches[0]["provider"]
    assert matched_prov["provider_id"] == provider["provider_id"]
    assert matches[0]["is_recommended"] is True
    # Private business registration credentials must not be exposed to exporters
    assert matched_prov["registration_number"] == ""
    assert matched_prov["tax_id"] == ""
    assert matched_prov["verification_documents"] == []

    # 5. Unauthenticated profile edit rejected
    unauth_resp = client.put("/api/v1/auth/profile", json={"fleet_size": 99})
    assert unauth_resp.status_code == 401
