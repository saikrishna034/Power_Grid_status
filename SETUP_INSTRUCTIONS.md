# Smart Outage System - Setup Instructions

## What Was Added

Your Smart Outage System now includes:

### 1. **Email Notifications** (`/lib/email.ts`)
- Automated alerts sent to admin when customers report outages
- Includes weather validation data in email
- Uses Resend API for reliable email delivery

### 2. **Weather Validation** (`/lib/weather.ts`)
- Real-time weather analysis using Open-Meteo API (free)
- Validates if outage reports are likely legitimate
- Analyzes wind speed, rainfall, temperature, and humidity
- Shows confidence indicators in admin dashboard

### 3. **CSV Data Processing** (`/lib/csv-data.ts`)
- Parses India's regional power statistics (November 2023)
- Tracks 27 regions across 5 zones
- Provides energy requirement vs availability metrics
- Calculates energy deficits per region

### 4. **Admin Statistics Dashboard** (`/components/admin/regional-stats.tsx`)
- Visual charts showing top 5 critical regions
- All-India power statistics overview
- Admin-only access (customers don't see this)

### 5. **Enhanced Outage Table** (`/components/admin/outage-table.tsx`)
- New "Weather Validation" column showing "✓ Real" or "⚠ Suspect"
- Hover tooltips with validation reasons
- Admin-only display (customers see simple status only)

## Setup Steps

### Step 1: Install Dependencies
```bash
npm install resend
# or
pnpm add resend
```

This is already added to `package.json`, so run install:
```bash
pnpm install
```

### Step 2: Configure Environment Variables
Add these to your Vercel project or `.env.local`:

```env
RESEND_API_KEY=your_key_here
ADMIN_EMAIL=admin@example.com
```

**How to get RESEND_API_KEY:**
1. Go to [resend.com](https://resend.com)
2. Sign up for free account
3. Navigate to API Keys section
4. Create new API key
5. Copy and paste here

### Step 3: Test the System

**As Customer:**
1. Login with `customer` / `customer123`
2. Click "Report Power Outage"
3. Fill in details and submit
4. Check admin email inbox

**As Admin:**
1. Login with `admin` / `admin123`
2. View outage with weather validation badge
3. See "Weather Valid." column showing if claim is likely real
4. View "Regional Statistics" section at bottom for power grid analysis

## Feature Breakdown

### Email Notifications Flow
```
Customer Reports Outage
    ↓
API validates with weather data
    ↓
Email sent to ADMIN_EMAIL with validation results
    ↓
Admin receives detailed alert with weather context
```

### Weather Validation Logic
```
Fetch weather for outage location
    ↓
Check wind speed (>25 km/h = likely outage)
    ↓
Check rainfall (>2 mm = likely outage)
    ↓
Return confidence score and assessment
    ↓
Display in admin dashboard
```

### Role-Based Data Access
```
ADMIN sees:
- Weather validation data
- Regional power statistics
- All outages with analysis
- Email sent confirmations

CUSTOMER sees:
- Their reported outages
- Basic status (investigating, resolved)
- Estimated time to fix
- NO weather data
- NO regional statistics
```

## Files Modified/Created

### New Files:
- `/lib/email.ts` - Email service integration
- `/lib/weather.ts` - Weather validation API
- `/lib/csv-data.ts` - CSV data parser and statistics
- `/lib/auth-utils.ts` - Authentication helper utilities
- `/components/admin/regional-stats.tsx` - Admin statistics dashboard

### Modified Files:
- `/lib/types.ts` - Added `WeatherContext` and `ValidationResult` types
- `/app/api/outages/route.ts` - Integrated email and weather validation
- `/app/(dashboard)/admin/page.tsx` - Added regional stats component
- `/components/admin/outage-table.tsx` - Added weather validation column
- `/package.json` - Added `resend` dependency

### Documentation Files:
- `ADMIN_GUIDE.md` - Complete admin reference guide
- `IMPLEMENTATION_SUMMARY.md` - Technical implementation details
- `SETUP_INSTRUCTIONS.md` - This file

## Testing Checklist

- [ ] Environment variables are set
- [ ] Dependencies installed (`pnpm install`)
- [ ] Customer can submit outage report
- [ ] Admin receives email notification
- [ ] Admin sees weather validation badge
- [ ] Regional statistics display on admin dashboard
- [ ] Weather "✓ Real" appears during stormy weather reports
- [ ] Weather "⚠ Suspect" appears during clear weather reports

## Troubleshooting

### Email Not Sending
- Verify `RESEND_API_KEY` is valid
- Check `ADMIN_EMAIL` format
- Look for error logs in browser console

### Weather Validation Not Showing
- Check network tab for Open-Meteo API calls
- Verify area name matches supported regions
- Weather API should work offline with default values

### Regional Stats Not Displaying
- Ensure admin is logged in
- Check that data is loading in browser console
- Verify CSV parsing in network requests

## Next Steps

### Optional Enhancements:
1. Add SMS notifications for critical outages
2. Implement real database instead of mock data
3. Add historical outage analytics
4. Create outage prediction model
5. Add multiple admin email recipients
6. Implement outage escalation workflow

For more details, see:
- `ADMIN_GUIDE.md` - How to use the system
- `IMPLEMENTATION_SUMMARY.md` - Technical architecture
