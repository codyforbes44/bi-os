import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Mail,
  Send,
  Play,
  Trash2,
  Monitor,
  Activity,
  MemoryStick,
  HardDrive,
  Wifi,
  Sparkles,
  Square,
  Download,
  ContactRound,
  CalendarDays,
  CheckCircle2,
  ArrowUpRight,
  Save,
} from "lucide-react";
import { useCommand, type Entry } from "./context";
import { Section, Empty, TaskRows, AddAction, IconButton } from "./shared";
import { createEvent, sendEmail, pairPC } from "@/lib/command/services.functions";
import { TIME_ZONE, youtubeId, telemetryIsFresh } from "@/lib/command/rules";
import type { PcInventory } from "@/lib/platform/bridge";
import mountain from "@/assets/focus-landscape.jpg";
import { toast } from "sonner";
import { SettingsSources } from "./settings-sources";
import {
  formatClock,
  formatDay,
  formatTime,
  formatDateTime,
  formatZoneName,
  dayKey,
} from "@/lib/time/format";
import { youtubePlaylistId } from "@/lib/command/settings";
import { PageHeading, EntryDialog } from "./common";
import { companionLoop } from "@/lib/pcchat/companion-jobs";
import { companionSetup } from "@/lib/pcchat/companion-setup";
import { COMPANION_TELEMETRY_ENDPOINT } from "@/lib/pcchat/endpoint";
export function SystemScreen() {
  const c = useCommand();
  const fresh = telemetryIsFresh(c.data?.pc?.updated_at || null);
  const readings = (c.data?.pc?.readings || {}) as Record<string, any>;
  const inv = (c.data?.pc?.inventory || null) as PcInventory | null;
  const pair = useServerFn(pairPC);
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const { token } = await pair();
      const script = `param([string]$Endpoint = "${COMPANION_TELEMETRY_ENDPOINT}")\n$Token = "${token}"\n$ErrorActionPreference = 'Continue'\n$inventory = $null\n$invSent = $false\ntry {\n $cpuInfo = Get-CimInstance Win32_Processor | Select-Object -First 1\n $osInfo = Get-CimInstance Win32_OperatingSystem\n $board = Get-CimInstance Win32_BaseBoard\n $bios = Get-CimInstance Win32_BIOS\n $gpus = @(Get-CimInstance Win32_VideoController | ForEach-Object { [PSCustomObject]@{ name = [string]$_.Name; driver = [string]$_.DriverVersion } })\n $ramSlots = @(Get-CimInstance Win32_PhysicalMemory | ForEach-Object { [PSCustomObject]@{ capacityGb = [math]::Round($_.Capacity/1GB,1); speed = [int]$_.ConfiguredClockSpeed } })\n $drives = @(Get-CimInstance Win32_DiskDrive | ForEach-Object { [PSCustomObject]@{ model = [string]$_.Model; sizeGb = [math]::Round($_.Size/1GB,0); interface = [string]$_.InterfaceType } })\n $adapters = @(Get-CimInstance Win32_NetworkAdapter -Filter "PhysicalAdapter=True AND NetEnabled=True" | ForEach-Object { [PSCustomObject]@{ name = [string]$_.Name; linkMbps = [math]::Round($_.Speed/1000000,0) } })\n $displays = @(Get-CimInstance Win32_VideoController | ForEach-Object { [PSCustomObject]@{ resolution = ([string]$_.CurrentHorizontalResolution + " x " + [string]$_.CurrentVerticalResolution); refreshHz = [int]$_.CurrentRefreshRate } })\n $ramTotal = [math]::Round(($ramSlots | Measure-Object -Property capacityGb -Sum).Sum,1)\n if (-not $ramTotal) { $ramTotal = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory/1GB,1) }\n $inventory = @{ cpu = [string]$cpuInfo.Name; cores = [int]$cpuInfo.NumberOfCores; os = ([string]$osInfo.Caption + " " + [string]$osInfo.Version); gpus = $gpus; ramTotalGb = $ramTotal; ramSlots = $ramSlots; drives = $drives; board = ([string]$board.Manufacturer + " " + [string]$board.Product).Trim(); bios = ([string]$bios.Manufacturer + " " + [string]$bios.SMBIOSBIOSVersion).Trim(); network = $adapters; displays = $displays; collectedAt = (Get-Date).ToUniversalTime().ToString("o") }\n} catch { Write-Warning "Hardware inventory could not be read: $($_.Exception.Message)" }\n` + companionLoop(` try {\n  $cpu = (Get-CimInstance Win32_Processor | Measure-Object -Property LoadPercentage -Average).Average\n  $os = Get-CimInstance Win32_OperatingSystem\n  $ram = 100 * (1 - $os.FreePhysicalMemory / $os.TotalVisibleMemorySize)\n  $disk = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"\n  $network = (Get-CimInstance Win32_PerfFormattedData_Tcpip_NetworkInterface | Measure-Object -Property BytesTotalPersec -Sum).Sum\n  $procs = @(Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 200 | ForEach-Object { @{name=$_.ProcessName; pid=$_.Id; cpu=$null; memoryMb=[math]::Round($_.WorkingSet64/1MB,1)} })\n  $body = @{cpu=$cpu; ram=$ram; disk=100*(1-$disk.FreeSpace/$disk.Size); network=$network; processes=$procs}\n  if (-not $invSent -and $inventory) { $body.inventory = $inventory; $invSent = $true }\n  Invoke-RestMethod -Uri $Endpoint -Method Post -Headers @{Authorization="Bearer $Token"} -ContentType "application/json" -Body ($body | ConvertTo-Json -Depth 6) | Out-Null\n } catch { Write-Warning "Telemetry could not be sent: $($_.Exception.Message)" }\n`);
      const blob = new Blob([companionSetup(script)], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "command-center-setup.ps1";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Setup downloaded — run it once on your PC");
    } catch (e) {
      toast.error(String(e));
    }
    setBusy(false);
  };
  const invRows = inv
    ? (
        [
          ["Processor", inv.cpu + (inv.cores ? " · " + inv.cores + " cores" : "")],
          ["Windows", inv.os],
          [
            "Graphics",
            inv.gpus
              .map((g) => g.name + (g.driver ? " (driver " + g.driver + ")" : ""))
              .join(", ") || "—",
          ],
          [
            "Memory",
            inv.ramTotalGb +
              " GB" +
              (inv.ramSlots.length
                ? " · " + inv.ramSlots.length + " module" + (inv.ramSlots.length === 1 ? "" : "s")
                : ""),
          ],
          [
            "Storage",
            inv.drives
              .map(
                (d) =>
                  d.model +
                  " · " +
                  d.sizeGb +
                  " GB" +
                  (d.interface ? " (" + d.interface + ")" : ""),
              )
              .join(" / ") || "—",
          ],
          ["Motherboard", inv.board || "—"],
          ["BIOS", inv.bios || "—"],
          [
            "Network",
            inv.network
              .map((n) => n.name + (n.linkMbps ? " · " + n.linkMbps + " Mbps" : ""))
              .join(", ") || "—",
          ],
          [
            "Display",
            inv.displays
              .map((d) => (d.resolution || "—") + (d.refreshHz ? " @ " + d.refreshHz + " Hz" : ""))
              .join(", ") || "—",
          ],
        ] as [string, string][]
      ).map(([k, v]) => (
        <div className="event-row" key={k}>
          <span>{k}</span>
          <span className="muted">{v}</span>
        </div>
      ))
    : [];
  return (
    <>
      <PageHeading
        title="System Monitoring"
        description="Your Windows PC, without the guesswork."
        action={
          <span className={`tag ${fresh ? "mint" : "neutral"}`}>
            {fresh ? "Connected" : "Awaiting Windows companion"}
          </span>
        }
      />
      <div className="overview-metrics">
        {[
          { label: "CPU usage", key: "cpu", Icon: Activity },
          { label: "Memory usage", key: "ram", Icon: MemoryStick },
          { label: "C: drive used", key: "disk", Icon: HardDrive },
          { label: "Network bytes/sec", key: "network", Icon: Wifi },
        ].map((m) => (
          <div className="metric-tile" key={m.key}>
            <div className="metric-top">
              <span>{m.label}</span>
              <m.Icon size={18} />
            </div>
            <strong>
              {fresh && readings[m.key] != null
                ? Math.round(readings[m.key]) + (m.key === "network" ? "" : "%")
                : "—"}
            </strong>
            <span className="muted">{fresh ? "Companion reading" : "Unavailable"}</span>
          </div>
        ))}
      </div>
      <Section title="Windows connection" kicker="READ-ONLY TELEMETRY">
        <div className="system-empty">
          <Monitor size={64} />
          <h2>{fresh ? "Your PC is connected" : "Waiting for your Windows PC"}</h2>
          <p>
            {fresh
              ? "Readings refresh every 15 seconds."
              : "CPU, memory, storage and network readings are not available until the companion runs on your PC."}
          </p>
          <Button disabled={busy || !c.data?.owner} onClick={download}>
            <Download />
            {busy ? "Preparing…" : "Download Windows companion setup"}
          </Button>
          <details>
            <summary>Companion setup</summary>
            <ol>
              <li>Save the setup file to your Windows PC.</li>
              <li>Open PowerShell in the saved folder.</li>
              <li>
                Run{" "}
                <code>powershell -ExecutionPolicy Bypass -File .\command-center-setup.ps1</code>
              </li>
              <li>That's it. The companion runs in the background and starts by itself whenever you sign in to Windows. No window to keep open.</li>
              <li>
                To remove it, run the same command with <code>-Uninstall</code> at the end.
              </li>
            </ol>
            <p>
              Keep the downloaded file private; it contains your pairing token. Downloading again
              replaces the previous pairing and re-sends the hardware report. The command applies
              only to this script process; nothing on your PC is controlled or changed.
            </p>
          </details>
        </div>
      </Section>
      <Section
        title="Your PC hardware"
        kicker="READ-ONLY INVENTORY"
        action={
          <span className={`tag ${inv ? "mint" : "neutral"}`}>
            {inv ? "Received" : "Not reported yet"}
          </span>
        }
      >
        {invRows.length ? (
          <div>{invRows}</div>
        ) : (
          <div className="system-empty">
            <Monitor size={48} />
            <h2>Hardware not reported yet</h2>
            <p>
              The latest companion reports your CPU, graphics, memory, drives, motherboard, network
              and display once it runs on your PC. Download it again below, then run it.
            </p>
          </div>
        )}
      </Section>
      <Section title="Additional sensors">
        <div className="event-row">
          <span>GPU temperature</span>
          <span className="tag neutral">Unavailable</span>
        </div>
        <div className="event-row">
          <span>Fan speed</span>
          <span className="tag neutral">Unavailable</span>
        </div>
      </Section>
    </>
  );
}
