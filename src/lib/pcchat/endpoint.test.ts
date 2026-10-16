import { expect, it } from 'vitest';
import { COMPANION_TELEMETRY_ENDPOINT } from './endpoint';

it('routes external PC readings and jobs through the published public endpoints', () => {
  const telemetry = new URL(COMPANION_TELEMETRY_ENDPOINT);
  expect(telemetry.origin).toBe('https://os.3bi.io');
  expect(telemetry.pathname).toBe('/api/public/telemetry');
  expect(COMPANION_TELEMETRY_ENDPOINT.replace(/telemetry$/, 'pc-requests')).toBe('https://os.3bi.io/api/public/pc-requests');
});