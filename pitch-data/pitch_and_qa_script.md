# Pitch Script, Manual ROI Check & Judge Q&A — SolarScope 3D / SuryaMap (EN2-26)

---

## 1. Last-4-Hours Manual ROI Check (Verify Bhavesh's App Output)

Before going on stage, run Bhavesh's app on the **Residential** and **Industrial** presets and verify the numbers match these exact hand-verified benchmarks (also verified by `python roi_verification.py`):

### Check A: Residential (5 kW Home — Malviya Nagar, Jaipur)
- **Panel Count:** `5,000 W / 550 W` = **9 panels** (`9 × 2.6 sq.m = 23.4 sq.m` panel footprint; ~40 sq.m usable roof with spacing).
- **Gross Cost:** `5 kW × ₹52,500` = **₹2,62,500** *(Range: ₹2.50L – ₹2.75L)*
- **PM Surya Ghar Subsidy (≥ 3 kW cap):** **₹78,000**
- **Net Cost:** `₹2,62,500 − ₹78,000` = **₹1,84,500**
- **Annual Generation (Jaipur):** `5 kW × 1,600 kWh/kW` = **8,000 kWh/yr** *(~22 units/day)*
- **Annual Net Savings (at ₹7.5/unit minus 1% O&M ₹2,625):** `₹60,000 − ₹2,625` = **₹57,375/yr**
- **Expected App Payback:** **3.22 years** *(Conservative @ ₹55k/kW, ₹7/unit, 1,500 kWh/kW = **3.96 years** — right inside the realistic **3.5–4.5 yr** window!)*

### Check B: Industrial (100 kW Factory — Sitapura Industrial Area, Jaipur)
- **Panel Count:** `100,000 W / 550 W` = **182 panels** (`473.2 sq.m` footprint; ~800 sq.m usable shed roof).
- **Gross Cost:** `100 kW × ₹42,500` = **₹42,50,000**
- **Subsidy:** **₹0** (No central subsidy for commercial/industrial)
- **40% Accelerated Depreciation (Yr-1 Tax Shield @ 25.17% corporate tax):** `₹42,50,000 × 0.40 × 0.2517` = **₹4,27,890**
- **Net Effective Cost (after Yr-1 AD):** `₹42,50,000 − ₹4,27,890` = **₹38,22,110**
- **Annual Generation:** `100 kW × 1,600 kWh/kW` = **1,60,000 kWh/yr**
- **Annual Net Savings (at ₹10/unit minus 1% O&M ₹42,500):** `₹16,00,000 − ₹42,500` = **₹15,57,500/yr**
- **Expected App Payback:** **2.45 years** *(Conservative @ ₹45k/kW, ₹9/unit, 1,500 kWh/kW = **3.10 years** — right inside the **2.5–3.5 yr** window!)*

> **Pass Rule for Bhavesh's App:** Residential payback should show **3.1–4.2 years** and Industrial payback should show **2.4–3.3 years**. If it shows 1 year or 8+ years, check the tariff or subsidy formula!

---

## 2. 3-Minute Hackathon Pitch Script (Stage Delivery)

- **[0:00 – 0:25] Slide 1 & 2 (Hook & Problem):**
  > "Good afternoon judges! We are Team SolarScope 3D — Problem Code **EN2-26**. Today in India, homeowners and factory owners **guess** their solar capacity before buying. On Indian rooftops, **30 to 40%** of space is blocked by water tanks, stairwells, and shadows. Wrong sizing causes direct financial loss—oversizing wastes CapEx, undersizing loses ₹7 to ₹11 per unit."

- **[0:25 – 0:55] Slide 3 & 4 (Solution & Architecture):**
  > "Our solution combines **Satellite Rooftop Detection**, **AI Obstacle Filtering**, and a **Hyperlocal Indian FinTech Engine**. First, our vision pipeline masks out water tanks and shaded zones so only productive area is counted using real **550W panel footprints (2.6 sq.m)**. Next, our FinTech engine applies **Jaipur JVVNL tariff slabs**, **PM Surya Ghar subsidies (₹30k, ₹60k, capped at ₹78k)**, and for factories, **40% Accelerated Depreciation**."

- **[0:55 – 1:55] Slide 5 (LIVE DEMO — Switch to App):**
  > "Let's see it live! Using our **Quick-Jump Jaipur Dropdown**, we jump straight to a **Malviya Nagar residential home** — our system filters out the overhead water tank and recommends **5 kW (9 panels)**, applying the **₹78,000 PM Surya Ghar subsidy** for a **3.2 to 3.9-year payback**.
  > Now let's switch to **Sitapura Industrial Area** — a 100 kW factory roof. Notice there is **zero subsidy** here, **par commercial aur industrial customers ko 40% Accelerated Depreciation ka tax benefit milta hai**, which cuts net effective CapEx by over ₹4.27 lakh in Year 1 alone, bringing payback down to **2.5 to 3.1 years**!"

- **[1:55 – 2:35] Slide 6, 7 & 8 (Impact, Honesty on LiDAR & Business Model):**
  > "To be 100% transparent: our hackathon MVP runs on satellite imagery + AI shadow simulation because free residential LiDAR is scarce in India—and our pipeline is **already `.las` DSM ready** to plug into ISRO or OpenTopography LiDAR in production. We monetize via **B2B SaaS & qualified lead fees for Solar EPC installers**, turning 5-day manual site surveys into 10-second bankable proposals."

- **[2:35 – 3:00] Slide 9 (Close):**
  > "SolarScope 3D makes every Indian rooftop bankable in seconds. Thank you—we're ready for your questions!"

---

## 3. Judge Q&A Prep (Crisp, Confident Answers)

### Q1: "Raw LiDAR kahan hai? Real 3D elevation data bina shadow kaise calculate kiya?"
- **Hinglish / Stage Answer:**
  > "Sir/Ma'am, India mein free residential LiDAR availability abhi bohot limited hai. Isliye humne **AI vision + solar azimuth modeling** se uska scalable alternative banaya hai jo aaj poore India mein kaam karta hai. Saath hi hamara backend pipeline **LiDAR `.las` / DSM ready** hai—production mein ISRO ya OpenTopography data plug-in kiya ja sakta hai."
- **English Crisp Version:**
  > "Free residential LiDAR is currently scarce across India, so we built a scalable alternative using AI obstacle segmentation and Jaipur solar azimuth modeling. Our ingestion pipeline is already `.las`/DSM-ready for ISRO or OpenTopography LiDAR in production."

### Q2: "Net-metering kya hota hai? Ye bill ko kaise zero karta hai?"
- **Hinglish / Stage Answer:**
  > "Din mein jab solar extra bijli banata hai aur ghar ya factory use nahi kar rahi hoti, toh woh extra units **DISCOM grid (Jaipur mein JVVNL)** ko export ho jaati hain. Raat mein jab grid se bijli use hoti hai, toh month-end par bill sirf **net difference (Import − Export)** ka aata hai."
- **English Crisp Version:**
  > "Surplus solar power generated during the day is exported to the DISCOM grid (JVVNL), and at night power is drawn back. At billing time, the consumer only pays for the net unit difference."

### Q3: "Paise kaise kamaoge? Business model kya hai?"
- **Hinglish / Stage Answer:**
  > "Hamara B2B SaaS model hai **Solar EPC installers** ke liye. Hum unhe **lead qualification aur instant 25-year ROI report** bechte hain—either **₹4,999/month SaaS subscription** par ya **per-qualified-lead fee (₹500–₹1,500)** par. Isse installer ka site-visit cost aur customer conversion time 80% kam ho jaata hai."

### Bonus Q4: "Commercial pe toh subsidy nahi milti, phir payback residential se fast kaise aaya?"
- **Answer:**
  > "Do reasons hain: pehla, industrial tariff **₹9–₹11/unit** hota hai (vs residential ₹7–₹8), aur doosra, **40% Accelerated Depreciation** tax benefit milta hai plus bulk installation cost ₹40–45k/kW padta hai. Isliye industrial payback **2.5–3.1 years** mein aa jaata hai."

### Bonus Q5: "Panel area aur generation calculation kitni realistic hai?"
- **Answer:**
  > "Humne Jaipur aur Rajasthan ke real EPC benchmarks use kiye hain: ek **550W panel ~2.6 sq.m** leta hai, aur Jaipur mein 1 kW solar saal ke **1,500–1,650 kWh (~4.5–5 units/day)** generate karta hai, plus humne **0.5%/year panel degradation** aur **1% annual O&M cost** bhi 25-year cashflow mein include kiya hai."
