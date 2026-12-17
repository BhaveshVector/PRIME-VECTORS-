# Hackathon Presentation Outline (9 Slides) — SolarScope 3D / SuryaMap (EN2-26)

> **Tip:** You can present directly using [`presentation.html`](presentation.html) in Chrome/Edge (Full Screen `F11`, navigate with `←` / `→` keys, or press `P` to save as PDF), OR copy these points into PowerPoint / Google Slides.

---

### Slide 1: Title & Team
- **Project Name:** SolarScope 3D / SuryaMap
- **Problem Code:** EN2-26
- **Tagline:** AI-Assisted Rooftop Solar Potential & Instant Net-Metering ROI Engine (Jaipur / JVVNL Ready)
- **Team Roles:**
  - **Gaurav:** Real Solar & FinTech Benchmarks (`solar_data.json`), Demo Presets, ROI Verification & Pitch
  - **Bhavesh:** FinTech & ROI Engine (PM Surya Ghar Subsidies, JVVNL Tariffs, 40% Accelerated Depreciation)
  - **Dubey:** Satellite/3D Map UI, Quick-Jump Dropdown & Obstacle Detection Flow

### Slide 2: The Problem
- Homeowners and factory owners **guess** solar capacity before installing.
- **30–40%** of Indian flat rooftops are blocked by water tanks, stairwells (mumty), chillers, and parapet shadows.
- **Wrong sizing = Financial loss:** Oversizing wastes CapEx; undersizing loses ₹7–₹11/unit savings.
- Traditional EPC manual surveys take 3–7 days per site.

### Slide 3: Our Solution
- **Satellite / LiDAR-inspired Rooftop Detection:** Measures gross roof area & maps 550W panels (~2.6 sq.m each).
- **AI Obstacle Filtering:** Excludes water tanks, AC units, and shaded zones.
- **Instant Net-Metering ROI:** Calculates exact CapEx, subsidy/tax shield, and 25-year payback in <10 seconds.

### Slide 4: System Architecture
`Satellite Map (Jaipur Presets)` → `AI Vision (Obstacle & Shadow Mask)` → `FinTech Engine (Subsidy + Tariff + 40% AD)` → `25-Yr Payback & EPC Lead Report`

### Slide 5: Live Demo Slide (Stage Transition)
- **Preset 1 (Residential):** Malviya Nagar House (`26.8535, 75.8311`) — 5 kW, ₹78,000 subsidy.
- **Preset 2 (Industrial):** Sitapura Industrial Shed (`26.7840, 75.8278`) — 100 kW, 40% Accelerated Depreciation.
- **Preset 3 (Institutional):** MNIT Jaipur Block (`26.8622, 75.8156`) — 60 kW, partial shadow obstacles.

### Slide 6: FinTech Impact (Residential vs Industrial Comparison)
| Metric | Residential (5 kW) | Industrial (100 kW) | Institutional (60 kW) |
|---|---|---|---|
| Gross CapEx | ₹2,62,500 | ₹42,50,000 | ₹26,40,000 |
| Benefit | ₹78,000 PM Surya Ghar Subsidy | ₹4,27,890 Yr-1 Tax Shield (40% AD) | ₹0 Subsidy (CAPEX) |
| Net CapEx | ₹1,84,500 | ₹38,22,110 | ₹26,40,000 |
| Tariff & Yr-1 Net Savings | ₹7.5/kWh → ₹57,375/yr | ₹10.0/kWh → ₹15,57,500/yr | ₹9.5/kWh → ₹8,85,600/yr |
| Payback Period | **3.22 yrs** (Conservative: 3.96 yrs) | **2.45 yrs** (Conservative: 3.10 yrs) | **2.98 yrs** |
| 25-Yr Net Profit | **₹17.95 Lakh** | **₹4.97 Crore** | **₹2.78 Crore** |

### Slide 7: Future Scope (LiDAR Upgrade)
- **Honesty Wins:** Hackathon MVP runs on satellite imagery + AI obstacle detection + solar azimuth modeling (works pan-India right now).
- **Production Upgrade:** Pipeline is `.las` / DSM ready to plug in **ISRO Bhuvan / OpenTopography / Drone LiDAR** for sub-centimeter 3D shading.

### Slide 8: Business Model
- **B2B SaaS for Solar EPC Installers:** ₹4,999/month subscription for instant proposals & site qualification.
- **Pay-Per-Qualified-Lead:** ₹500–₹1,500 per pre-audited residential/commercial lead.
- **FinTech / NBFC API:** Bankable solar loan underwriting score.

### Slide 9: Thank You & Q&A
- Recap problem code **EN2-26**, verified payback numbers, and open floor for Judge Q&A.
