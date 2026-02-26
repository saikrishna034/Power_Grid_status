# Testing Guide: Intelligent Outage Validation System

## Quick Start

### Login Credentials
| Role | Email | Password | Access |
|------|-------|----------|--------|
| Admin | admin@smartgrid.ai | admin123 | Full system, validation data, regional stats |
| Customer | customer@smartgrid.ai | customer123 | Report outages, see feedback |

---

## Test Scenarios

### Scenario 1: Invalid Complaint (False Report)
**Goal**: System detects false outage report when power is actually available

**Steps**:
1. Login as customer (`customer@smartgrid.ai` / `customer123`)
2. Click "Report Power Outage"
3. Select Area: **Guntur South** (power is ON with minor voltage issues)
4. Landmark: "Any location"
5. Description: "No power"
6. Click "Submit Report"

**Expected Result**:
- Red alert box appears
- Status: "Invalid Complaint"
- Message: "Grid monitoring shows power is currently ON in Guntur South"
- Checklist shown: Circuit breaker, test devices, check neighbors, call electrician
- Confidence: 95%

**What It Demonstrates**:
- System correctly identifies false reports
- Protects resources from unnecessary dispatch
- Guides customer to check local connections

---

### Scenario 2: Real Technical Fault
**Goal**: System recognizes real outage and generates technical reason

**Steps**:
1. Login as customer
2. Click "Report Power Outage"
3. Select Area: **Mangalagiri West** (power is OFF - cable fault)
4. Landmark: "Near AIIMS Junction"
5. Description: "Complete power failure"
6. Click "Submit Report"

**Expected Result**:
- Blue info box appears
- Status: "Outage Registered"
- Message: One of these technical reasons:
  - "Transformer overload and circuit breaker tripped"
  - "Underground cable malfunction in distribution network"
  - "Substation equipment failure"
  - "Distribution transformer oil leakage"
  - "Cable insulation breakdown in network segment"
- ETA: "1-2 hours"
- Confidence: 70-88%

**What It Demonstrates**:
- System recognizes legitimate outages
- Generates realistic technical reasons
- Varies reasons to match actual conditions

---

### Scenario 3: Duplicate Report
**Goal**: System recognizes already-reported outage

**Steps**:
1. Login as customer
2. Click "Report Power Outage"
3. Select Area: **Vijayawada Central** (has active OUT-001)
4. Landmark: "Any"
5. Description: "Power out"
6. Click "Submit Report"

**Expected Result**:
- Blue info box appears
- Status: "Outage Confirmed"
- Message: "Outage already registered in system: Transformer overload"
- Shows: Crew assignment (CREW-01), ETA (45 min)
- Confidence: 100%

**What It Demonstrates**:
- Prevents duplicate reports
- Shows existing crew dispatch info
- Provides current status to customer

---

### Scenario 4: Scheduled Maintenance
**Goal**: System identifies planned maintenance

**Steps**:
1. Login as customer
2. Click "Report Power Outage"
3. Select Area: **Tenali East** (has scheduled maintenance OUT-003)
4. Landmark: "Railway Station Road"
5. Description: "No power"
6. Click "Submit Report"

**Expected Result**:
- Green/blue box appears
- Status: "Scheduled Outage Detected"
- Message: "Scheduled maintenance by APSPDCL for substation upgrade"
- ETA: "As per scheduled time"
- Confidence: 95%

**What It Demonstrates**:
- Recognizes planned maintenance
- Sets customer expectations
- No emergency response triggered

---

## Admin Dashboard Testing

### View Validation Data
**Steps**:
1. Login as admin (`admin@smartgrid.ai` / `admin123`)
2. Go to Admin Dashboard
3. Check "Outage Management" table

**What You'll See**:
- New "Weather Valid." column
- Badges showing:
  - ✓ Real (green) - confirmed outages
  - ⚠ Suspect (red) - invalid complaints
- Hover over badge to see validation reason

**Example**:
| ID | Area | Type | Status | Weather Valid | Crew |
|----|------|------|--------|--------------|------|
| OUT-001 | Vijayawada | Unexpected | Active | ✓ Real | CREW-01 |
| OUT-004 | Mangalagiri | Unexpected | Active | ✓ Real | CREW-02 |

---

### Regional Statistics
**Steps**:
1. Stay logged in as admin
2. Scroll down to "Regional Statistics"
3. View grid data visualization

**What You'll See**:
- Top 5 deficit regions
- Power requirement vs availability
- Region names with % deficit
- Interactive charts showing power gaps

---

## Email Notification Testing

### When It Triggers
Email is sent to `ADMIN_EMAIL` (from .env) when:
1. Customer reports outage
2. Validation is complete
3. Contains: Area, landmark, weather data, validation status

### Email Content Includes
- Outage report details
- Weather conditions
- Validation status (Real/Suspect/Weather-Related)
- Wind speed, rainfall, temperature
- Admin actionable insights

---

## Weather Data Testing

### How Weather Affects Validation
The system uses real weather data from Open-Meteo API.

**Weather Thresholds**:
- Wind > 50 km/h = Extreme conditions → Weather reason
- Rain > 20 mm = Heavy rain → Weather reason
- Wind 30-50 km/h = Strong wind → Weather reason
- Rain 10-20 mm = Moderate rain → Weather reason
- Wind < 30 & Rain < 10 = Normal → Technical reason

**Test in Different Weather Conditions**:
1. On a windy/rainy day, submit outage report
2. System should generate weather-related reason
3. Check confidence score (typically 85-92%)

---

## Validation Status Codes Explained

| Status | Meaning | Example Reason | Confidence |
|--------|---------|-----------------|-----------|
| REAL_OUTAGE | Already reported | Existing crew dispatched | 100% |
| POWER_AVAILABLE | False report | Power is ON in grid | 95% |
| WEATHER_RELATED | Real outage from weather | Heavy rainfall causing damage | 85-92% |
| TECHNICAL_FAULT | Real outage from equipment | Transformer failure | 70-88% |
| SCHEDULED_MAINTENANCE | Planned outage | Utility maintenance | 95% |

---

## Debugging Tips

### Check Grid Status
Grid statuses are defined in `/lib/grid-status.ts`:
- Areas with `hasPower: false` will show real outage reasons
- Areas with `hasPower: true` will show invalid complaint alerts

### Check Weather Data
Weather is fetched from Open-Meteo API based on area coordinates:
- Real weather impacts validation
- Test during different weather conditions
- Check API by visiting: https://open-meteo.com/

### Check Validation Logic
Main logic in `/lib/outage-validator.ts`:
- `validateOutageReport()` function
- Uses `isGridPowerOn()` from grid-status.ts
- Generates reasons based on weather severity

---

## Common Test Cases

### Case 1: Low Wind + Power Off = Technical Reason
- Wind: 15 km/h
- Rain: 2 mm
- Area Power: OFF
- Expected: "Transformer overload" or similar technical reason

### Case 2: High Wind + Power Off = Weather Reason
- Wind: 45 km/h
- Rain: 5 mm
- Area Power: OFF
- Expected: "High winds causing tree falls on power lines"

### Case 3: Extreme Weather + Power On = Local Damage
- Wind: 60 km/h
- Rain: 25 mm
- Area Power: ON
- Expected: "Weather damage to local infrastructure"

### Case 4: Any Weather + Power On + No Existing Outage = Invalid
- Any wind/rain
- Area Power: ON
- Expected: "Invalid complaint - Power is ON"

---

## Confidence Score Reference

- **100%**: Existing outage found
- **95%**: Power available (false report) or scheduled maintenance
- **92%**: Severe weather with real outage
- **88%**: Technical fault confirmed
- **85%**: Weather-related with grid power off
- **70%**: Default technical fault

Higher confidence = More reliable recommendation for crew dispatch

---

## Notes

- **Real Data**: Grid status and weather data are semi-simulated for demo
- **Production**: Connect to actual SCADA systems and meteorological APIs
- **Mock Data**: Outages defined in `/lib/mock-data.ts` show as active
- **Areas Tested**: All areas in the dropdown have pre-configured grid statuses

---

## Troubleshooting

### Issue: All reports marked as valid
**Solution**: Check grid status in `/lib/grid-status.ts`. Some areas need `hasPower: false` to trigger real outage scenarios.

### Issue: Weather always affects reason
**Solution**: This is correct behavior. Check wind/rain thresholds in `/lib/outage-validator.ts` if they need adjustment.

### Issue: Same area always shows same reason
**Solution**: Reasons are randomized from pools. Try different areas or wait for weather changes.

### Issue: Email not sending
**Solution**: Check `.env.local` has valid RESEND_API_KEY and ADMIN_EMAIL set.

---

## Success Criteria

You'll know the system is working correctly when:

✅ Invalid complaints (power available) trigger red alert
✅ Real outages generate specific, realistic technical reasons
✅ Weather conditions affect the generated reasons
✅ Duplicate reports are recognized
✅ Scheduled maintenance is identified
✅ Confidence scores vary based on validation type
✅ Admin sees validation status in outage table
✅ Emails are sent with validation details
✅ Customer gets clear, actionable feedback

