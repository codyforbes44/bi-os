import { PROTECTED_PROCESSES } from './requests';

/**
 * PowerShell for the companion's job loop. Each lookup is a fixed, read-only block; close_app is the only
 * action and only arrives after the owner approves it on the TV. Unknown tools are refused.
 */
export const COMPANION_JOBS_PS = String.raw`
$JobsEndpoint = $Endpoint -replace 'telemetry$','pc-requests'
$Protected = @(PROTECTEDLIST)
function Invoke-CompanionJob($job) {
 try {
  switch ($job.tool) {
   'uptime' { $o = Get-CimInstance Win32_OperatingSystem; $res = [PSCustomObject]@{ lastBoot = $o.LastBootUpTime.ToString('o'); uptimeHours = [math]::Round(((Get-Date) - $o.LastBootUpTime).TotalHours,1) } }
   'startup_apps' { $res = @(Get-CimInstance Win32_StartupCommand | Select-Object -First 50 | ForEach-Object { [PSCustomObject]@{ name = [string]$_.Name; command = [string]$_.Command; location = [string]$_.Location } }) }
   'recent_errors' { $res = @(Get-WinEvent -FilterHashtable @{ LogName = 'System','Application'; Level = 1,2; StartTime = (Get-Date).AddDays(-1) } -MaxEvents 25 -ErrorAction SilentlyContinue | ForEach-Object { $m = [string]$_.Message; [PSCustomObject]@{ time = $_.TimeCreated.ToString('o'); log = $_.LogName; source = $_.ProviderName; message = $m.Substring(0, [math]::Min(300, $m.Length)) } }) }
   'installed_programs' { $res = @(Get-ItemProperty 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*','HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue | Where-Object { $_.DisplayName } | Sort-Object DisplayName -Unique | Select-Object -First 200 | ForEach-Object { [PSCustomObject]@{ name = [string]$_.DisplayName; version = [string]$_.DisplayVersion; publisher = [string]$_.Publisher } }) }
   'top_cpu' { $res = @(Get-Process | Sort-Object CPU -Descending | Select-Object -First 15 | ForEach-Object { [PSCustomObject]@{ name = $_.ProcessName; cpuSecondsTotal = [math]::Round([double]$_.CPU,1); memoryMb = [math]::Round($_.WorkingSet64/1MB,1) } }) }
   'services' { $res = @(Get-Service | Where-Object { $_.Status -eq 'Running' } | Select-Object -First 150 | ForEach-Object { [PSCustomObject]@{ name = $_.Name; displayName = $_.DisplayName } }) }
   'disks' { $res = @(Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | ForEach-Object { [PSCustomObject]@{ drive = $_.DeviceID; label = [string]$_.VolumeName; sizeGb = [math]::Round($_.Size/1GB,1); freeGb = [math]::Round($_.FreeSpace/1GB,1) } }) }
   'folder_sizes' { $res = @(foreach ($n in 'Desktop','Documents','Downloads','Pictures','Videos','Music') { $p = Join-Path $env:USERPROFILE $n; $s = (Get-ChildItem $p -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum; [PSCustomObject]@{ folder = $n; sizeGb = [math]::Round([double]$s/1GB,2) } }) }
   'network' { $res = [PSCustomObject]@{ internet = (Test-Connection 1.1.1.1 -Count 1 -Quiet); addresses = @(Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -ne '127.0.0.1' } | ForEach-Object { [PSCustomObject]@{ adapter = $_.InterfaceAlias; ip = $_.IPAddress } }) } }
   'windows_update' { $res = [PSCustomObject]@{ restartPending = (Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\WindowsUpdate\Auto Update\RebootRequired'); recent = @(Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 10 | ForEach-Object { [PSCustomObject]@{ id = $_.HotFixID; description = $_.Description; installedOn = [string]$_.InstalledOn } }) } }
   'close_app' {
    $n = [string]$job.args.name
    if ($n -notmatch '^[A-Za-z0-9._ -]{1,64}$' -or $Protected -contains $n.ToLower()) { return @{ id = $job.id; ok = $false; result = @{ message = "Refused: $n is protected" } } }
    $p = @(Get-Process -Name $n -ErrorAction SilentlyContinue)
    if (-not $p.Count) { return @{ id = $job.id; ok = $false; result = @{ message = "$n is not running" } } }
    $p | ForEach-Object { [void]$_.CloseMainWindow() }
    Start-Sleep -Seconds 3
    $left = @(Get-Process -Name $n -ErrorAction SilentlyContinue)
    $left | Stop-Process -ErrorAction SilentlyContinue
    Write-Host "Closed $n (approved on the TV)"
    $res = @{ message = "Closed $($p.Count) $n process(es)" }
   }
   default { return @{ id = $job.id; ok = $false; result = @{ message = "Unknown request" } } }
  }
  return @{ id = $job.id; ok = $true; result = $res }
 } catch { return @{ id = $job.id; ok = $false; result = @{ message = $_.Exception.Message } } }
}
$lastTelemetry = [datetime]::MinValue
while ($true) {
 if (((Get-Date) - $lastTelemetry).TotalSeconds -ge 15) {
  $lastTelemetry = Get-Date
  SENDTELEMETRY
 }
 try {
  $r = Invoke-RestMethod -Uri $JobsEndpoint -Headers @{Authorization="Bearer $Token"}
  foreach ($job in @($r.jobs)) {
   $out = Invoke-CompanionJob $job
   Invoke-RestMethod -Uri $JobsEndpoint -Method Post -Headers @{Authorization="Bearer $Token"} -ContentType "application/json" -Body ($out | ConvertTo-Json -Depth 6 -Compress) | Out-Null
  }
 } catch { Write-Warning "Chat requests could not be checked: $($_.Exception.Message)" }
 Start-Sleep -Seconds 3
}
`.replace('PROTECTEDLIST', PROTECTED_PROCESSES.map((p) => `'${p}'`).join(','));

/** Builds the job loop around the existing telemetry block. */
export const companionLoop = (telemetryBlock: string) => COMPANION_JOBS_PS.replace('SENDTELEMETRY', () => telemetryBlock);
