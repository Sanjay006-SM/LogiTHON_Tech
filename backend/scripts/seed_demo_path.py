"""Re-runnable seed script for the LogiConnect hackathon demo path.

Creates idempotent demo accounts (exporter, 3 freight forwarders, transporter, customs)
in the configured data backend (PostgreSQL or JSON) without touching existing users.

Usage:
    python scripts/seed_demo_path.py
"""

from __future__ import annotations

import sys
import uuid
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from dotenv import load_dotenv

load_dotenv(BACKEND_ROOT / ".env")

from app.data_loader import LogisticsDataLoader
from app.ecosystem.ecosystem_schemas import (
    EcosystemDocumentStatus,
    EcosystemDocumentType,
    EcosystemShipmentCreateRequest,
    ProviderAccount,
    ProviderCategory,
    QuotationCreateRequest,
    RegisteredUserRecord,
    ServiceAssignmentRequest,
    ServiceCategory,
    ServiceRequestCreateRequest,
    ShipmentTransportMode,
    VehicleDetailsSubmitRequest,
    VerificationStatusEnum,
)
from app.ecosystem.ecosystem_service import EcosystemService, _hash_password

DEMO_PASSWORD = "DemoPass123!"

DEMO_ACCOUNTS = [
    {
        "email": "demo.exporter@logiconnect.local",
        "name": "Ramanathan K",
        "company": "Tiruppur Knitwear Exports",
        "role": "exporter",
        "title": "Managing Partner",
        "phone": "+91 98422 11001",
        "location": "Tiruppur, Tamil Nadu",
        "category": None,
    },
    {
        "email": "demo.forwarder@logiconnect.local",
        "name": "Arjun Menon",
        "company": "Coromandel Freight Forwarders",
        "role": "freight_forwarder",
        "title": "Senior Forwarder",
        "phone": "+91 98401 22002",
        "location": "Chennai, India",
        "category": ProviderCategory.FREIGHT_FORWARDER,
        "services_offered": ["Sea Freight", "LCL Consolidation", "Customs Coordination"],
        "supported_modes": ["SEA_FREIGHT", "AIR_FREIGHT"],
        "service_locations": ["Chennai Port (INMAA)", "Tiruppur", "Port of Jebel Ali (AEDXB)", "Dubai"],
        "trade_lanes": ["Chennai -> Dubai", "Tiruppur -> Jebel Ali"],
        "supported_cargo_types": ["Textiles & Apparel", "General Cargo"],
        "max_vehicle_capacity_kg": 28000.0,
    },
    {
        "email": "demo.forwarder2@logiconnect.local",
        "name": "PriyaSundaram",
        "company": "BayLink Global Logistics",
        "role": "freight_forwarder",
        "title": "Export Desk Lead",
        "phone": "+91 98401 22003",
        "location": "Chennai, India",
        "category": ProviderCategory.FREIGHT_FORWARDER,
        "services_offered": ["Sea Freight", "Air Cargo", "Export Consolidation"],
        "supported_modes": ["SEA_FREIGHT", "AIR_FREIGHT"],
        "service_locations": ["Chennai Port (INMAA)", "Tuticorin (INTUT)", "Dubai", "Port of Jebel Ali (AEDXB)"],
        "trade_lanes": ["Chennai -> Dubai", "Tuticorin -> Dubai"],
        "supported_cargo_types": ["Textiles & Apparel", "General Cargo", "Agricultural & Food Products"],
        "max_vehicle_capacity_kg": 25000.0,
    },
    {
        "email": "demo.forwarder3@logiconnect.local",
        "name": "Vikram Rao",
        "company": "Deccan Maritime & Air",
        "role": "freight_forwarder",
        "title": "Corridor Manager",
        "phone": "+91 98401 22004",
        "location": "Coimbatore, India",
        "category": ProviderCategory.FREIGHT_FORWARDER,
        "services_offered": ["LCL Consolidation", "Door-to-Port Sea Freight"],
        "supported_modes": ["SEA_FREIGHT"],
        "service_locations": ["Tiruppur", "Chennai Port (INMAA)", "Cochin (INCOK)", "Dubai"],
        "trade_lanes": ["Chennai -> Dubai", "Cochin -> Jebel Ali"],
        "supported_cargo_types": ["Textiles & Apparel", "General Cargo"],
        "max_vehicle_capacity_kg": 22000.0,
    },
    {
        "email": "demo.transporter@logiconnect.local",
        "name": "Murugan S",
        "company": "Kongu Roadlines",
        "role": "transporter",
        "title": "Owner-Driver",
        "phone": "+91 98422 33003",
        "location": "Tiruppur, India",
        "category": ProviderCategory.TRANSPORTER,
        "services_offered": ["Road Freight", "Port Drayage", "First-Mile Pickup"],
        "supported_modes": [],
        "service_locations": ["Tiruppur", "Coimbatore", "Chennai", "Chennai Port (INMAA)"],
        "trade_lanes": ["Tiruppur -> Chennai Port"],
        "supported_cargo_types": ["Textiles & Apparel", "General Cargo"],
        "available_vehicle_types": ["LCV 7T", "20ft Container Trailer"],
        "max_vehicle_capacity_kg": 18000.0,
    },
    {
        "email": "demo.customs@logiconnect.local",
        "name": "Lakshmi Narayanan",
        "company": "Harbour Customs House Agents",
        "role": "customs_broker",
        "title": "Licensed Customs Broker",
        "phone": "+91 98401 44004",
        "location": "Chennai, India",
        "category": ProviderCategory.CUSTOMS_BROKER,
        "services_offered": ["Export Customs Clearance", "Shipping Bill Filing", "HS Classification"],
        "supported_modes": ["SEA_FREIGHT", "AIR_FREIGHT"],
        "service_locations": ["Chennai Port (INMAA)", "Tiruppur ICD", "Dubai"],
        "trade_lanes": ["Chennai -> Dubai"],
        "supported_cargo_types": ["Textiles & Apparel", "General Cargo"],
    },
]


def seed_demo_accounts() -> None:
    import os

    app_env = os.getenv("APP_ENV", "development").strip().lower()
    if app_env == "production":
        raise RuntimeError(
            "Refusing to run demo seed script when APP_ENV=production."
        )
    loader = LogisticsDataLoader()
    svc = EcosystemService(data_loader=loader)

    with svc._lock:
        state = svc._load_state()
        changed = False

        for acct in DEMO_ACCOUNTS:
            email = acct["email"].lower()
            existing_user = next((u for u in state.users if u.email.lower() == email), None)
            if existing_user is not None:
                if existing_user.role != acct["role"]:
                    existing_user.role = acct["role"]
                    prov = next((p for p in state.providers if p.user_id == existing_user.user_id), None)
                    if prov is not None:
                        prov.role = acct["role"]
                    changed = True
                continue

            role = acct["role"]
            prefix = "EXP" if role == "exporter" else role[:3].upper()
            user_id = f"USR-{prefix}-{uuid.uuid4().hex[:8].upper()}"
            pw_hash, pw_salt = _hash_password(DEMO_PASSWORD)

            provider_id = None
            category = acct["category"]
            if category is not None:
                provider_id = f"PRV-{category.value[:2].upper()}-{uuid.uuid4().hex[:6].upper()}"
                initials = "".join(p[0].upper() for p in acct["company"].split()[:2]) or "LC"
                provider = ProviderAccount(
                    provider_id=provider_id,
                    user_id=user_id,
                    role=role,
                    company_name=acct["company"],
                    logo_initials=initials,
                    category=category,
                    location=acct["location"],
                    country="India",
                    latitude=13.0827,
                    longitude=80.2707,
                    services_offered=acct.get("services_offered", []),
                    supported_modes=acct.get("supported_modes", ["SEA_FREIGHT"]),
                    operating_regions=acct.get("service_locations", [acct["location"]]),
                    service_locations=acct.get("service_locations", [acct["location"]]),
                    trade_lanes=acct.get("trade_lanes", []),
                    supported_cargo_types=acct.get("supported_cargo_types", ["General Cargo"]),
                    available_vehicle_types=acct.get("available_vehicle_types", []),
                    max_vehicle_capacity_kg=acct.get("max_vehicle_capacity_kg"),
                    road_transport=(role == "transporter"),
                    is_available=True,
                    contact_name=acct["name"],
                    contact_email=email,
                    contact_phone=acct["phone"],
                    verification_status=VerificationStatusEnum.VERIFIED,
                    rating=4.7,
                    rating_source="platform",
                    review_count=5,
                    completed_jobs_count=12,
                )
                state.providers.append(provider)

            user_rec = RegisteredUserRecord(
                user_id=user_id,
                email=email,
                password_hash=pw_hash,
                password_salt=pw_salt,
                name=acct["name"],
                company=acct["company"],
                role=role,
                title=acct["title"],
                phone=acct["phone"],
                location=acct["location"],
                country="India",
                provider_id=provider_id,
            )
            state.users.append(user_rec)
            changed = True
            print(f"Seeded {role}: {email} ({user_id})")

        if changed:
            svc._save_state(state)
        else:
            print("All demo accounts already exist (idempotent).")

    # Seed one clean document set and one set with a deliberate weight mismatch
    exporter_user = next(
        (u for u in svc._load_state().users if u.email.lower() == "demo.exporter@logiconnect.local"),
        None,
    )
    if exporter_user is not None:
        _seed_demo_documents(svc, exporter_user.user_id, exporter_user.company)


def _seed_demo_documents(svc: EcosystemService, exporter_user_id: str, exporter_company: str) -> None:
    state = svc._load_state()
    fixtures = [
        ("SHP-DEMO-CLEAN", "Tiruppur Garments — Clean Set", "1850 kg", False),
        ("SHP-DEMO-MISMATCH", "Tiruppur Garments — Weight Mismatch", "2450 kg", True),
    ]
    sample_pdf = b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"
    for shp_id, shp_name, doc_weight, has_mismatch in fixtures:
        if not any(s.shipment_id == shp_id for s in state.shipments):
            svc.create_shipment(
                EcosystemShipmentCreateRequest(
                    shipment_id=shp_id,
                    transport_mode=ShipmentTransportMode.SEA_FREIGHT,
                    shipment_name=shp_name,
                    exporter_name=exporter_company,
                    origin="Tiruppur, Tamil Nadu",
                    origin_port="Chennai Port (INMAA)",
                    destination="Dubai",
                    destination_port="Port of Jebel Ali (AEDXB)",
                    cargo_name="100% combed cotton knitwear",
                    cargo_type="Textiles & Apparel",
                    hs_code="6109.10",
                    gross_weight_kg=1850.0,
                    container_type="ISPM-15 Certified Timber Crates (LCL)",
                    service_mode_detail="LCL",
                    required_service_date="2026-12-25",
                ),
                exporter_user_id=exporter_user_id,
                exporter_role="exporter",
            )
            state = svc._load_state()

        if not any(d.shipment_id == shp_id for d in state.documents):
            uploaded = svc.upload_document_binary(
                shp_id,
                actor_user_id=exporter_user_id,
                actor_role="exporter",
                file_name=f"{shp_id.lower()}_invoice.pdf",
                data=sample_pdf,
                content_type="application/pdf",
                document_type=EcosystemDocumentType.COMMERCIAL_INVOICE,
                summary=f"Seeded {'mismatch' if has_mismatch else 'clean'} commercial invoice.",
            )
            with svc._lock:
                st = svc._load_state()
                rec = next((d for d in st.documents if d.document_id == uploaded.document_id), None)
                if rec is not None:
                    rec.extracted_fields = {
                        "invoice_number": f"INV-{shp_id[-4:]}",
                        "gross_weight": doc_weight,
                        "hs_code": "6109.10",
                    }
                    rec.field_comparison = [
                        {
                            "field": "gross_weight",
                            "extracted_value": doc_weight,
                            "shipment_value": "1850 kg",
                            "status": "mismatch" if has_mismatch else "match",
                        },
                        {
                            "field": "hs_code",
                            "extracted_value": "6109.10",
                            "shipment_value": "6109.10",
                            "status": "match",
                        },
                    ]
                    if has_mismatch:
                        rec.status = EcosystemDocumentStatus.REJECTED
                    else:
                        rec.status = EcosystemDocumentStatus.APPROVED
                    svc._save_state(st)
                    print(f"Seeded document {rec.document_id} on {shp_id} (mismatch={has_mismatch})")
            state = svc._load_state()

    # Assign forwarder, transporter (+ vehicle), and customs broker to SHP-DEMO-CLEAN, and forwarder to SHP-DEMO-MISMATCH
    ff_prov = next((p for p in state.providers if p.contact_email.lower() == "demo.forwarder@logiconnect.local"), None)
    mismatch_shp = next((s for s in state.shipments if s.shipment_id == "SHP-DEMO-MISMATCH"), None)
    if mismatch_shp is not None and ff_prov is not None and ProviderCategory.FREIGHT_FORWARDER.value not in mismatch_shp.assigned_providers:
        svc.assign_provider_direct(
            "SHP-DEMO-MISMATCH",
            ServiceAssignmentRequest(provider_id=ff_prov.provider_id, category=ProviderCategory.FREIGHT_FORWARDER),
            actor_user_id=exporter_user_id,
            actor_role="exporter",
        )
        state = svc._load_state()
    clean_shp = next((s for s in state.shipments if s.shipment_id == "SHP-DEMO-CLEAN"), None)
    if clean_shp is not None:
        tr_prov = next((p for p in state.providers if p.contact_email.lower() == "demo.transporter@logiconnect.local"), None)
        cb_prov = next((p for p in state.providers if p.contact_email.lower() == "demo.customs@logiconnect.local"), None)
        for prov, cat in [
            (ff_prov, ProviderCategory.FREIGHT_FORWARDER),
            (tr_prov, ProviderCategory.TRANSPORTER),
            (cb_prov, ProviderCategory.CUSTOMS_BROKER),
        ]:
            if prov is not None and cat.value not in clean_shp.assigned_providers:
                svc.assign_provider_direct(
                    "SHP-DEMO-CLEAN",
                    ServiceAssignmentRequest(
                        provider_id=prov.provider_id,
                        category=cat,
                    ),
                    actor_user_id=exporter_user_id,
                    actor_role="exporter",
                )
        state = svc._load_state()
        if tr_prov is not None and not any(v.shipment_id == "SHP-DEMO-CLEAN" for v in state.vehicles):
            svc.submit_vehicle_details(
                "SHP-DEMO-CLEAN",
                VehicleDetailsSubmitRequest(
                    vehicle_number="TN-39-LC-2026",
                    vehicle_type="LCV 7T",
                    vehicle_capacity="7,000 kg",
                    driver_name="Murugan S",
                    driver_contact="+91 98422 33003",
                    transport_company_name=tr_prov.company_name,
                    pickup_location="Tiruppur, Tamil Nadu",
                    delivery_destination="Chennai Port (INMAA)",
                    expected_departure_time="2026-12-20T09:00",
                    expected_arrival_time="2026-12-20T18:00",
                ),
                actor_user_id=tr_prov.user_id,
                actor_role="transporter",
            )

        # Ensure all 3 seeded forwarders have quotations on SHP-DEMO-CLEAN for comparison
        state = svc._load_state()
        demo_quotes = [
            (
                "demo.forwarder@logiconnect.local",
                95000.0,
                14,
                "[Demo Data] Standard LCL ocean freight with customs coordination via Chennai Port.",
                "Maersk",
            ),
            (
                "demo.forwarder2@logiconnect.local",
                88500.0,
                18,
                "[Demo Data] Economy LCL consolidation via Chennai Port (lowest cost option).",
                "MSC",
            ),
            (
                "demo.forwarder3@logiconnect.local",
                112000.0,
                11,
                "[Demo Data] Express ocean feeder with priority Dubai Jebel Ali clearance.",
                "CMA CGM",
            ),
        ]
        for ff_email, total_cost, transit_days, details, carrier in demo_quotes:
            prov = next((p for p in state.providers if p.contact_email.lower() == ff_email), None)
            if prov is None:
                continue
            if any(
                q.shipment_id == "SHP-DEMO-CLEAN" and q.provider_user_id == prov.user_id
                for q in state.quotations
            ):
                continue
            req = next(
                (
                    r
                    for r in state.service_requests
                    if r.shipment_id == "SHP-DEMO-CLEAN" and r.provider_id == prov.provider_id
                ),
                None,
            )
            if req is None:
                req = svc.create_service_request(
                    ServiceRequestCreateRequest(
                        shipment_id="SHP-DEMO-CLEAN",
                        service_category=ServiceCategory.FREIGHT_QUOTATION,
                        provider_id=prov.provider_id,
                        required_service_date="2026-12-25",
                        additional_instructions="[Demo Data] Provide door-to-port LCL quote for cotton knitwear.",
                    ),
                    actor_user_id=exporter_user_id,
                    actor_role="exporter",
                )
            svc.submit_quotation(
                QuotationCreateRequest(
                    service_request_id=req.request_id,
                    currency="INR",
                    total_cost=total_cost,
                    freight_charges=round(total_cost * 0.72, 2),
                    handling_charges=round(total_cost * 0.16, 2),
                    customs_charges=round(total_cost * 0.12, 2),
                    carrier_or_shipping_line=carrier,
                    origin="Chennai Port (INMAA)",
                    destination="Port of Jebel Ali (AEDXB)",
                    transit_time_days=transit_days,
                    service_details=details,
                    included_charges=["Ocean Freight", "Origin Handling", "Export Customs"],
                    excluded_charges=["Destination Duties"],
                    validity_until="2026-12-31",
                ),
                actor_user_id=prov.user_id,
                actor_role="freight_forwarder",
            )
            state = svc._load_state()
            print(f"Seeded demo quotation from {ff_email} on SHP-DEMO-CLEAN")


if __name__ == "__main__":
    seed_demo_accounts()
