# LogiConnect — Hackathon Demo Guide

## 1. Prerequisites & Environment

- Python 3.11+ with backend dependencies installed (`backend/requirements.txt`)
- Node.js 18+ with frontend dependencies installed (`npm install`)
- Configure `backend/.env` from `backend/.env.example` (PostgreSQL / S3 / JWT secret). Never commit `.env` files.
- Optional frontend env flags (in `.env.local`):
  - `VITE_ENABLE_CHATBOT=false` (default `false`; hides the floating AI assistant widget during the demo)
  - `VITE_SHOW_PREVIEW=false` (default `false`; hides preview-only sidebar items such as Liner, Warehouse, and Analytics)

---

## 2. Starting the Backend & Frontend

### Backend (FastAPI on port 8000)
```powershell
cd backend
python -m uvicorn app.api:app --host 127.0.0.1 --port 8000
```

### Frontend (Vite on port 5173)
```powershell
npm run dev
```

Open **http://localhost:5173** in Chrome.

---

## 3. Demo Accounts (Seeded)

All seeded demo accounts use the local demo password `DemoPass123!` (do not use in production):

| Role | Name / Company | Email | Purpose in Demo |
| :--- | :--- | :--- | :--- |
| **Exporter** | Ramanathan K (`Tiruppur Knitwear Exports`) | `demo.exporter@logiconnect.local` | Creates shipments, compares 3 quotes, uploads & fixes documents, views live timeline |
| **Freight Forwarder (Primary)** | Arjun Menon (`Coromandel Freight Forwarders`) | `demo.forwarder@logiconnect.local` | Receives requests, submits quote, reviews & approves corrected documents, live chat |
| **Freight Forwarder 2** | Priya Sundaram (`BayLink Global Logistics`) | `demo.forwarder2@logiconnect.local` | Provides lowest-cost comparison quote (`INR 88,500`, `18 days`) |
| **Freight Forwarder 3** | Vikram Rao (`Deccan Maritime & Air`) | `demo.forwarder3@logiconnect.local` | Provides fastest-transit comparison quote (`INR 112,000`, `11 days`) |
| **Transporter** | Murugan S (`Kongu Roadlines`) | `demo.transporter@logiconnect.local` | Accepts transport job and posts pickup/gate milestones (`TN-39-LC-2026`) |
| **Customs Broker** | Lakshmi Narayanan (`Harbour Customs House Agents`) | `demo.customs@logiconnect.local` | Updates customs clearance & LEO status |

---

## 4. Sample Files to Upload

Two seeded shipments demonstrate document validation:

1. **`SHP-DEMO-CLEAN`** — Seeded with a matching Commercial Invoice (`1850 kg`, HS `6109.10`, status `Approved`).
2. **`SHP-DEMO-MISMATCH`** — Seeded with a deliberate weight mismatch (`2450 kg` on invoice vs `1850 kg` on shipment, status `Needs fix`).
   - To fix it during the demo, upload any PDF containing matching values:
     ```text
     Commercial Invoice
     Invoice No: INV-MISMATCH
     HS Code: 6109.10
     Gross Weight: 1850 kg
     ```
   - Supported formats: PDF, DOCX, JPG, PNG.

---

## 5. 7-Step Live Demo Script

1. **Login & Exporter Dashboard (`/login` -> `/dashboard`)**
   - Sign in as `demo.exporter@logiconnect.local`. Point out the simplified 5-item sidebar (`Dashboard`, `My Shipments`, `Partners`, `Messages`, `Documents & Tasks`).
2. **Create Shipment & Port Recommendation (`/shipments/new`)**
   - Click **Load sample shipment** (Tiruppur cotton garments to Dubai, Sea LCL).
   - Jump to the **Origin & Destination** step, click **Recommend ports**, and click **Use this port** on `Chennai Port (INMAA)`.
   - Advance to **Review & Confirm** and click **Confirm & Create Shipment** to open the new shipment workspace (`/shipments/SHP-...`).
3. **Compare 3 Forwarder Quotations (`/providers?tab=quotations`)**
   - Open **Partners -> Quotations** and select `SHP-DEMO-CLEAN` to compare all 3 seeded forwarder quotes side by side (prices, transit days, and `[Demo Data]` notes).
4. **Document Mismatch & Corrected Upload (`/documents`)**
   - Filter to `SHP-DEMO-MISMATCH` and show the plain-language weight mismatch (`2450 kg` vs `1850 kg`, status `Needs fix`).
   - Click **Upload corrected version** and upload the corrected invoice PDF (`1850 kg`).
   - Switch to `demo.forwarder@logiconnect.local`, open **Documents & Tasks**, and click **Approve** on the corrected version.
5. **Live Partner Messaging (`/messages`)**
   - With `demo.exporter@logiconnect.local` and `demo.forwarder@logiconnect.local` open side by side on **Messages**, send a message from Exporter to Arjun Menon and show it appearing live for the Forwarder without refreshing.
6. **Transporter & Customs Milestones (`/transporter/updates`, `/customs/clearance`)**
   - Sign in as `demo.transporter@logiconnect.local`, open **Transport Updates**, and post a gate/pickup update on `SHP-DEMO-CLEAN`.
   - Sign in as `demo.customs@logiconnect.local`, open **Clearance Management**, and update `SHP-DEMO-CLEAN` to `Clearance Approved` with a LEO note.
7. **Exporter Timeline Verification (`/shipments/SHP-DEMO-CLEAN`)**
   - Return to `demo.exporter@logiconnect.local` and open `SHP-DEMO-CLEAN` to show both partner milestones on the timeline labelled **"reported by partner"**.

---

## 6. Reset / Re-Seed Command

The demo seed script is idempotent and refuses to run when `APP_ENV=production`:

```powershell
cd backend
python scripts/seed_demo_path.py
```
