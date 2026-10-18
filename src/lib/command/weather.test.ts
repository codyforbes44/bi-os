import { describe, expect, it } from "vitest";
import { parseNws, parseOpenMeteo } from "./weather";

describe("weather readers", () => {
  it("reads Open-Meteo current and daily values", () =>
    expect(parseOpenMeteo({ current: { temperature_2m: 52.5, weather_code: 0, time: "t" }, daily: { temperature_2m_max: [65.3], temperature_2m_min: [43.1] } }))
      .toEqual({ temperature: 52.5, code: 0, high: 65.3, low: 43.1, time: "t" }));
  it("treats an incomplete reply as unavailable", () => expect(parseOpenMeteo({ current: {} })).toBeNull());
  it("reads the National Weather Service backup with today's high and low", () => {
    const w = parseNws({ properties: { periods: [
      { startTime: "2026-10-17T22:00-05:00", temperature: 52, shortForecast: "Clear" },
      { startTime: "2026-10-17T23:00-05:00", temperature: 48, shortForecast: "Clear" },
      { startTime: "2026-10-18T00:00-05:00", temperature: 40, shortForecast: "Clear" },
    ] } }, "fahrenheit");
    expect(w).toMatchObject({ temperature: 52, high: 52, low: 48, code: 0 });
  });
});
