/**
 * One-time Windows setup: saves the companion to %LOCALAPPDATA%\CommandCenter, adds a hidden Startup-folder
 * shortcut (no admin rights needed) and starts it now. Re-running replaces the old copy; -Uninstall removes it.
 */
const SETUP_PS = String.raw`param([switch]$Uninstall)
$ErrorActionPreference = 'Stop'
$Dir = Join-Path $env:LOCALAPPDATA 'CommandCenter'
$Script = Join-Path $Dir 'companion.ps1'
$Startup = [Environment]::GetFolderPath('Startup')
$Link = Join-Path $Startup 'Command Center Companion.lnk'
function Stop-Companion {
 Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*CommandCenter\companion.ps1*' } | ForEach-Object { Invoke-CimMethod -InputObject $_ -MethodName Terminate | Out-Null }
}
Stop-Companion
if ($Uninstall) {
 Remove-Item $Link -ErrorAction SilentlyContinue
 Remove-Item $Dir -Recurse -Force -ErrorAction SilentlyContinue
 Write-Host 'Command Center companion removed. It will no longer start with Windows.'
 return
}
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
[IO.File]::WriteAllText($Script, [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('COMPANIONB64')))
$RunArgs = '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $Script + '"'
$shell = New-Object -ComObject WScript.Shell
$sc = $shell.CreateShortcut($Link)
$sc.TargetPath = (Join-Path $PSHOME 'powershell.exe')
$sc.Arguments = $RunArgs
$sc.WorkingDirectory = $Dir
$sc.WindowStyle = 7
$sc.Description = 'Sends PC readings to the Command Center'
$sc.Save()
Start-Process -FilePath (Join-Path $PSHOME 'powershell.exe') -ArgumentList $RunArgs -WindowStyle Hidden
Write-Host 'Done. The Command Center companion is running in the background and will start with Windows.'
Write-Host 'To remove it later: powershell -ExecutionPolicy Bypass -File .\command-center-setup.ps1 -Uninstall'
`;

const toBase64 = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};

export const companionSetup = (companionScript: string) => SETUP_PS.replace('COMPANIONB64', () => toBase64(companionScript));
