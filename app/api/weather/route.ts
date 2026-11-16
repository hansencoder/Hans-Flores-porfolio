import { NextResponse } from "next/server";
import { PORTFOLIO_CONFIG } from "@/data/portfolio-config";

// Maps WMO standard weather code to human readable description
function getWeatherDescription(code: number): string {
  if (code === 0) return "clear";
  if (code >= 1 && code <= 3) return "partly cloudy";
  if (code === 45 || code === 48) return "foggy";
  if (code >= 51 && code <= 55) return "drizzle";
  if (code >= 61 && code <= 65) return "rain";
  if (code >= 71 && code <= 77) return "snow";
  if (code >= 80 && code <= 82) return "showers";
  if (code >= 95) return "thunderstorm";
  return "clear";
}

export async function GET() {
  const fallback = PORTFOLIO_CONFIG.liveLayer.weather;

  try {
    const lat = 14.5995;
    const lon = 120.9842;

    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`,
      {
        next: { revalidate: 1800 }, // Cache response for 30 minutes
      }
    );

    if (!res.ok) {
      return NextResponse.json(fallback);
    }

    const data = await res.json();
    const temp = Math.round(data?.current?.temperature_2m ?? 24);
    const code = data?.current?.weather_code ?? 0;
    const condition = getWeatherDescription(code);

    return NextResponse.json({
      temperature: `${temp}°C`,
      condition,
      isLive: true,
    });
  } catch {
    return NextResponse.json({
      ...fallback,
      isLive: false,
    });
  }
}
