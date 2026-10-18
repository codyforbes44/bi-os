// Weather readers shared by the server lookup and the device-side backup.
export type Weather = { temperature: number; code: number; high: number; low: number; time: string };
export type WeatherQuery = { latitude: number; longitude: number; timeZone: string; temperatureUnit: "fahrenheit" | "celsius" };

export function openMeteoUrl(q: WeatherQuery) {
  const p = new URLSearchParams({
    latitude: String(q.latitude), longitude: String(q.longitude), temperature_unit: q.temperatureUnit,
    current: "temperature_2m,weather_code,wind_speed_10m", daily: "temperature_2m_max,temperature_2m_min",
    wind_speed_unit: "mph", timezone: q.timeZone, forecast_days: "1",
  });
  return `https://api.open-meteo.com/v1/forecast?${p}`;
}

export function parseOpenMeteo(d: any): Weather | null {
  const t = d?.current?.temperature_2m, hi = d?.daily?.temperature_2m_max?.[0], lo = d?.daily?.temperature_2m_min?.[0];
  if (![t, hi, lo].every((v) => typeof v === "number")) return null;
  return { temperature: t, code: Number(d.current.weather_code) || 0, high: hi, low: lo, time: String(d.current.time) };
}

/** NWS hourly periods → current reading plus today's high/low. Maps the short forecast to a rough WMO code. */
export function parseNws(d: any, unit: "fahrenheit" | "celsius"): Weather | null {
  const periods: any[] = d?.properties?.periods;
  if (!Array.isArray(periods) || !periods.length) return null;
  const conv = (f: number) => (unit === "celsius" ? ((f - 32) * 5) / 9 : f);
  const day = String(periods[0].startTime).slice(0, 10);
  const temps = periods.filter((p) => String(p.startTime).slice(0, 10) === day).map((p) => Number(p.temperature));
  const text = String(periods[0].shortForecast || "").toLowerCase();
  const code = /rain|shower|storm/.test(text) ? 61 : /cloud|overcast/.test(text) ? 3 : /fog/.test(text) ? 45 : 0;
  return { temperature: conv(Number(periods[0].temperature)), code, high: conv(Math.max(...temps)), low: conv(Math.min(...temps)), time: String(periods[0].startTime) };
}
