# Fix weather on every device

Weather shows "unavailable" on the TV, PC and phone. The weather service itself answers correctly for Durant (checked: 52.5°F right now), so the fault is between your app's server and that service.

## Steps
1. **Find the real cause first.** Call the app's weather lookup on the live site and in preview and log the exact failure (blocked/rate-limited request, timeout, or unexpected reply). Today any failure is silently turned into "unavailable", which hides the reason.
2. **Make the lookup reliable:**
   - Send an identifying header and an 8-second timeout, retry once.
   - If the main weather source fails (e.g. shared-server rate limits), fall back to a second free source (US National Weather Service for your Oklahoma location).
   - Keep the last good reading for up to 1 hour and show it with "updated hh:mm" instead of "unavailable".
3. **Keep it working on the TV/phone:** if the server lookup still fails, the screen fetches weather directly from the device as a backup.
4. **Check everywhere weather appears:** top status bar, Overview, Dashboard, Desktop launcher, signed in and signed out, at TV, phone and PC sizes.

## Technical details
- `getWeather` in `src/lib/command/services.functions.ts`: log status/body on failure, `AbortSignal.timeout`, User-Agent, one retry, api.weather.gov fallback (points → forecastHourly), module-level last-good cache; switch to POST if GET serverFn caching/URL issues are the cause.
- `context.tsx`: keep `placeholderData` of last result; client-side Open-Meteo fallback when server returns null.
- Test: weather parser for both sources and the fallback order.
