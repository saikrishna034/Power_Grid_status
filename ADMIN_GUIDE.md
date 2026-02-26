# Smart Outage System - Admin Guide

## Authentication

The system uses role-based authentication with the following default credentials:

### Admin Login
- **Username:** `admin`
- **Password:** `admin123`

### Customer Login
- **Username:** `customer`
- **Password:** `customer123`

## Admin Dashboard Features

### 1. **Email Notifications**
When a customer reports an outage, the admin receives an automated email containing:
- Complaint details (area, landmark, description)
- Weather validation data (wind speed, rainfall, temperature)
- AI assessment of whether the outage is legitimate or potentially fraudulent
- Timestamp of the report

**Configuration Required:**
- `RESEND_API_KEY`: Obtain from [resend.com](https://resend.com)
- `ADMIN_EMAIL`: The email address that will receive notifications

### 2. **Weather Validation**
Each outage report is automatically validated against real-time weather data:
- **Wind Speed Threshold:** Outages are likely if wind > 25 km/h
- **Rainfall Threshold:** Outages are likely if rainfall > 2 mm
- **Data Source:** Open-Meteo API (free, no API key required)

The validation appears as:
- **✓ Real** (green badge) - Weather conditions support the outage claim
- **⚠ Suspect** (red badge) - No significant weather, claim may be fraudulent

### 3. **Regional Power Statistics (CSV Data)**
Admin-only dashboard showing India's power grid status (November 2023):

#### Available Metrics:
- **Top 5 Critical Regions:** Highest energy deficits
- **All India Statistics:** Total requirement vs availability
- **Energy Deficit Charts:** Visual comparison for each region
- **Deficit Percentage:** Shows which regions are most affected

#### Data Points:
- **Energy Requirement:** Total demand in Million Units (MU)
- **Energy Availability:** Total supply in Million Units (MU)
- **Deficit:** Gap between demand and supply
- **Deficit %:** Percentage of unmet demand

#### 27 Regions Tracked:
Northern, Western, Southern, Eastern, and North-Eastern India regions including states like:
Delhi, Mumbai, Bangalore, Chennai, Kolkata, and all major power distribution regions.

### 4. **Outage Management**
The admin dashboard displays:
- All reported outages with real-time status
- Weather validation indicators
- Ability to assign crews to outages
- Scheduled maintenance tracking

## Role-Based Access Control

### Admin Can See:
✅ Weather validation data for each outage  
✅ Regional power statistics and deficit analysis  
✅ Detailed complaint analysis  
✅ Email notification status  
✅ All system metrics and grid health  

### Customers Can See:
✅ Their own outage reports  
✅ Status and ETA of outages  
✅ Simple dashboard with current outages  
❌ Cannot see weather validation  
❌ Cannot see regional statistics  
❌ Cannot see other customers' complaints  

## How to Use

### Reporting an Outage (Customer)
1. Go to Customer Dashboard
2. Click "Report Power Outage"
3. Fill in:
   - Area name
   - Nearest landmark
   - Description of issue
4. Submit - Admin will receive email notification

### Managing Outages (Admin)
1. Go to Admin Dashboard
2. Review new outage reports with weather validation
3. Check Regional Statistics to understand grid stress
4. Verify outage legitimacy using weather data
5. Assign crews if needed
6. Update outage status (investigating → resolved)

## API Integration

### Resend Email Service
Sends formatted email alerts when outages are reported:
```
From: SmartGrid AI <onboarding@resend.dev>
To: [ADMIN_EMAIL]
Subject: 🚨 New Power Outage Reported - SmartGrid Alert
```

### Weather API (Open-Meteo)
Real-time weather validation for outage claims - completely free, no authentication required.

### CSV Data Processing
Power statistics are parsed and analyzed in real-time to show:
- Which regions need the most attention
- Current grid stress levels
- Predictive indicators for where outages are most likely

## Environment Variables

Required to be set in your Vercel project or `.env.local`:

```
RESEND_API_KEY=your_resend_api_key_here
ADMIN_EMAIL=admin@yourcompany.com
```

## Testing the System

### Test an Outage Report
1. Login as customer
2. Use area name from the regional stats (e.g., "Mumbai", "Delhi")
3. Submit report
4. Check admin email for notification with weather data

### Verify Weather Validation
- Reports during high wind/rain → Shows "✓ Real"
- Reports during clear weather → Shows "⚠ Suspect"

### View Regional Statistics
- Admin dashboard shows top 5 deficit regions
- Use data to inform grid management decisions
