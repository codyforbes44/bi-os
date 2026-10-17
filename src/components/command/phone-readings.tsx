import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Battery, Smartphone, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { listPhoneReadings } from '@/lib/mobile/readings.functions';
import { phoneIsLive, type SavedPhone } from '@/lib/mobile/rules';
import { useCommand } from './context';

export function PhoneReadings() {
  const c = useCommand();
  const sharing = c.phoneSharing;
  const list = useServerFn(listPhoneReadings);
  const query = useQuery({ queryKey: ['phone-readings', c.session?.user.id], queryFn: () => list(), enabled: !!c.data?.owner, refetchInterval: 15_000 });
  if (!c.data?.owner) return null;
  const saved = (query.data ?? []) as SavedPhone[];
  const phones = sharing.latest ? [sharing.latest, ...saved.filter((p) => p.deviceId !== sharing.latest.deviceId)] : saved;
  return <section aria-label="Phone companion" className="border-y border-border py-4 space-y-3">
    <div className="flex flex-wrap items-center gap-3">
      <Smartphone className="text-primary size-5" />
      <h2 className="flex-1">Phone companion</h2>
      {sharing.supported && <Button variant={sharing.enabled ? 'outline' : 'default'} onClick={() => sharing.enabled ? void sharing.stop() : sharing.start()}>
        {sharing.enabled ? 'Stop sharing' : 'Share phone readings'}
      </Button>}
    </div>
    {sharing.error && <p role="alert" className="text-destructive text-sm">{sharing.error}</p>}
    {query.error && <Button variant="outline" onClick={() => void query.refetch()}>Retry phone readings</Button>}
    {!phones.length && <p className="text-muted-foreground text-sm">No phone readings yet.</p>}
    {phones.map((p, i) => <div key={p.deviceId} className="space-y-2 text-sm">
      <div className="flex flex-wrap items-center gap-2"><strong>Android {phones.length > 1 ? i + 1 : ''}</strong><span className="text-muted-foreground">{phoneIsLive(p, c.now?.getTime() ?? Date.now()) ? 'Live · app open' : 'Last known'} · {new Date(p.receivedAt).toLocaleTimeString()}</span></div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <span className="inline-flex items-center gap-2"><Battery className="size-4 text-primary" />{p.batteryPct === null ? 'Battery unavailable' : `${p.batteryPct}%`}{p.charging === true ? ' · charging' : p.charging === false ? ' · on battery' : ''}</span>
        <span className="inline-flex items-center gap-2"><Wifi className="size-4 text-primary" />{p.online ? 'Online' : 'Offline'}{p.effectiveType ? ` · ${p.effectiveType} estimate` : ''}</span>
        {p.downlinkMbps !== null && <span className="text-muted-foreground">~{p.downlinkMbps} Mbps</span>}
      </div>
    </div>)}
  </section>;
}