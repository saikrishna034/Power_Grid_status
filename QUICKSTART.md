# Quick Start - 5 Minutes to Full Setup

## 1. Set Environment Variables (1 min)
Click the **Vars** button in the left sidebar and add:
```
RESEND_API_KEY = [Get from resend.com]
ADMIN_EMAIL = your-admin@email.com
```

## 2. Install Dependencies (1 min)
Terminal or in Vercel:
```bash
pnpm install
```

## 3. Test as Customer (1 min)
1. Open preview/app
2. Click "Customer Dashboard"
3. Login: `customer` / `customer123`
4. Click "Report Power Outage"
5. Fill in any area (e.g., "Mumbai", "Delhi") and submit

## 4. Check Admin Dashboard (1 min)
1. Login: `admin` / `admin123`
2. See the new outage with:
   - **Weather Valid.** column (✓ Real or ⚠ Suspect)
   - **Regional Statistics** section at bottom showing power deficits
3. Check email for notification

## 5. Verify Email (1 min)
Check your `ADMIN_EMAIL` inbox for:
- ✅ Outage notification email
- ✅ Weather validation data
- ✅ AI assessment of complaint legitimacy

---

## What You Now Have

✅ **Email Alerts** - Admin notified when customers report outages  
✅ **Weather Validation** - Fake vs real complaint detection  
✅ **Power Statistics** - Regional energy deficit analysis  
✅ **Role-Based Access** - Customers see simple status, admins see analysis  

## Key Features in Action

### Email Content Shows:
- Area & landmark
- Wind speed & rainfall
- AI verdict: "✓ Real" or "⚠ Suspect"
- Confidence score

### Admin Dashboard Shows:
- Top 5 regions with power deficit
- All-India statistics (requirement vs availability)
- Weather validation for each complaint
- Crew assignment tools

### Customers See:
- Simple outage status
- ETA for restoration
- Confirmation their report was received
- No analysis data

---

## Need Help?

**Email not sending?**
- Verify RESEND_API_KEY is correct
- Check ADMIN_EMAIL spelling
- Open browser console for error messages

**Weather badge not showing?**
- Should appear automatically on outage submission
- Check browser network tab for weather API calls
- Works offline with default values

**Statistics not visible?**
- Must be logged in as admin
- Should appear at bottom of admin dashboard
- Contains 27 Indian regions data

---

## File Structure
```
/lib
  ├── email.ts           ← Email service
  ├── weather.ts         ← Weather validation
  ├── csv-data.ts        ← Power statistics
  └── auth-utils.ts      ← Role checking

/components/admin
  └── regional-stats.tsx ← Admin stats dashboard

/app/api
  └── outages/route.ts   ← Updated with email & weather
```

---

## Try These Scenarios

**Scenario 1: Stormy Outage**
- Submit during rainy/windy weather
- Weather badge shows: **✓ Real** (green)
- Reason: "High wind/rainfall detected"

**Scenario 2: Fake Report**
- Submit on clear weather day
- Weather badge shows: **⚠ Suspect** (red)
- Reason: "No significant weather conditions"

**Scenario 3: Check Power Grid**
- Go to admin dashboard
- Scroll to "Regional Statistics"
- See which states have most energy deficit

---

## Next Steps
- See `ADMIN_GUIDE.md` for complete features
- See `SETUP_INSTRUCTIONS.md` for troubleshooting
- See `IMPLEMENTATION_SUMMARY.md` for technical details
