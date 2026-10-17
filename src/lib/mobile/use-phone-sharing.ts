import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { phoneCapabilities, type PhoneNavigator } from '@/lib/platform/bridge';
import { PHONE_INTERVAL_MS, phoneReadingSchema, type SavedPhone } from './rules';
import { savePhoneReading } from './readings.functions';

export function usePhoneSharing(ownerId: string | null) {
  const save = useServerFn(savePhoneReading);
  const [enabled, setEnabled] = useState(false);
  const [supported, setSupported] = useState(false);
  const [latest, setLatest] = useState<SavedPhone | null>(null);
  const [error, setError] = useState('');
  const [deviceId, setDeviceId] = useState<string | null>(null);
  useEffect(() => {
    setSupported(phoneCapabilities(navigator as PhoneNavigator).android);
    if (!ownerId) { setEnabled(false); setLatest(null); setDeviceId(null); return; }
    try {
      const key = `command.phone.${ownerId}`;
      const stored = localStorage.getItem(key);
      const id = stored && phoneReadingSchema.shape.deviceId.safeParse(stored).success ? stored : crypto.randomUUID();
      localStorage.setItem(key, id);
      setDeviceId(id);
    } catch { setDeviceId(crypto.randomUUID()); }
  }, [ownerId]);
  useEffect(() => {
    if (!enabled || !ownerId || !deviceId || !supported) return;
    let cancelled = false;
    let busy = false;
    const nav = navigator as PhoneNavigator;
    const run = async () => {
      if (busy || document.visibilityState !== 'visible' || !navigator.onLine) return;
      busy = true;
      try {
        const caps = phoneCapabilities(nav);
        const battery = caps.battery ? await nav.getBattery?.().catch(() => null) : null;
        const connection = caps.network ? nav.connection : null;
        const networkClass = phoneReadingSchema.shape.effectiveType.safeParse(connection?.effectiveType);
        const bounded = (n: number | undefined, max: number) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= max ? n : null;
        const reading = phoneReadingSchema.parse({ deviceId, active: true,
          batteryPct: battery && Number.isFinite(battery.level) && battery.level >= 0 && battery.level <= 1 ? Math.round(battery.level * 100) : null,
          charging: battery ? battery.charging : null, online: navigator.onLine,
          effectiveType: networkClass.success ? networkClass.data : null,
          downlinkMbps: bounded(connection?.downlink, 10000), rttMs: bounded(connection?.rtt, 60000),
        });
        if (cancelled || document.visibilityState !== 'visible') return;
        const result = await save({ data: reading });
        if (!cancelled) { setLatest(result); setError(''); }
      } catch { if (!cancelled) setError('Readings could not be sent. Retrying…'); }
      finally { busy = false; }
    };
    void run();
    const timer = window.setInterval(run, PHONE_INTERVAL_MS);
    document.addEventListener('visibilitychange', run);
    window.addEventListener('online', run);
    return () => { cancelled = true; clearInterval(timer); document.removeEventListener('visibilitychange', run); window.removeEventListener('online', run); };
  }, [enabled, ownerId, deviceId, supported, save]);
  const stop = async () => {
    setEnabled(false);
    if (!latest || !ownerId) return;
    const { receivedAt: _receivedAt, ...reading } = latest;
    try { setLatest(await save({ data: { ...reading, active: false } })); setError(''); }
    catch { setError('Sharing stopped. Last saved readings will expire shortly.'); }
  };
  return { enabled, supported, latest, error, start: () => setEnabled(true), stop };
}