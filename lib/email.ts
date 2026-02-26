import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailOutageData {
  area: string;
  landmark: string;
  description: string;
  status: string;
  weatherValidation?: {
    isLikely: boolean;
    windSpeed: number;
    rainfall: number;
    temperature: number;
    reason: string;
  };
  reportedBy: string;
}

export async function sendOutageEmail(data: EmailOutageData) {
  try {
    if (!process.env.RESEND_API_KEY || !process.env.ADMIN_EMAIL) {
      console.warn("Email service not configured. Skipping email notification.");
      return { success: false, error: "Email service not configured" };
    }

    const validationText = data.weatherValidation
      ? `
        <p><strong>Weather Validation:</strong></p>
        <ul>
          <li><strong>Wind Speed:</strong> ${data.weatherValidation.windSpeed.toFixed(1)} km/h</li>
          <li><strong>Rainfall:</strong> ${data.weatherValidation.rainfall.toFixed(1)} mm</li>
          <li><strong>Temperature:</strong> ${data.weatherValidation.temperature.toFixed(1)}°C</li>
          <li><strong>Assessment:</strong> ${data.weatherValidation.reason}</li>
        </ul>
      `
      : "<p><strong>Weather Data:</strong> Unable to fetch weather data</p>";

    await resend.emails.send({
      from: "SmartGrid AI <onboarding@resend.dev>",
      to: process.env.ADMIN_EMAIL,
      subject: "🚨 New Power Outage Reported - SmartGrid Alert",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0;">⚡ New Outage Complaint</h2>
          </div>
          
          <div style="padding: 20px; background: #f9f9f9; border: 1px solid #ddd; border-radius: 0 0 8px 8px;">
            <h3>Complaint Details:</h3>
            <p><strong>Area:</strong> ${data.area}</p>
            <p><strong>Landmark:</strong> ${data.landmark || "Not specified"}</p>
            <p><strong>Description:</strong> ${data.description}</p>
            <p><strong>Status:</strong> ${data.status}</p>
            <p><strong>Reported By:</strong> ${data.reportedBy}</p>
            <p><strong>Reported At:</strong> ${new Date().toLocaleString()}</p>

            ${validationText}

            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
            
            <p style="color: #666; font-size: 12px;">
              This is an automated alert from SmartGrid AI System. 
              Please review the complaint and validate the weather conditions before taking action.
            </p>
          </div>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error("[Email Service] Error sending outage email:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
