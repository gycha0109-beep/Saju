param(
 [Parameter(Mandatory=$true)][int]$Months,
 [ValidateSet('single','pair')][string]$Pair='single',
 [string]$Scope='selected',
 [ValidateSet('known','unknown')][string]$Birth='known',
 [int]$HeapMiB=10000,
 [int]$MaxRssMiB=12288,
 [int]$MinFreeMiB=3072,
 [int]$MinDiskMiB=10240
)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
Set-Location $root
$free=[math]::Floor((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)
$drive=(Get-Item $root).PSDrive
if($free -lt ($MinFreeMiB+4096) -or $drive.Free/1MB -lt ($MinDiskMiB+2048)){throw "Local preflight resource limit: freeMiB=$free diskMiB=$([math]::Floor($drive.Free/1MB))"}
$logs=Join-Path $root '.cache/service-v3'
New-Item -Path $logs -ItemType Directory -Force | Out-Null
$stem="efficiency-$Months-$Scope-$Pair-$Birth"
$out=Join-Path $logs "$stem.log"
$err=Join-Path $logs "$stem.stderr.log"
$env:MYEONGHA_DELIVERY_PROFILE='1'
$node=(Get-Command node.exe).Source
$p=Start-Process -FilePath $node -ArgumentList @("--max-old-space-size=$HeapMiB",'scripts/verify-expert-v11-service-delivery-v3.mjs',"$Months",$Scope,$Pair,$Birth,'stored') -WorkingDirectory $root -RedirectStandardOutput $out -RedirectStandardError $err -PassThru
$start=Get-Date
$reason=$null
$peak=0
while(!$p.HasExited){
 $p.Refresh()
 $rss=[math]::Ceiling($p.WorkingSet64/1MB)
 $peak=[math]::Max($peak,$rss)
 $free=[math]::Floor((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)
 $disk=[math]::Floor((Get-PSDrive -Name $drive.Name).Free/1MB)
 if($rss -gt $MaxRssMiB -or $free -lt $MinFreeMiB -or $disk -lt $MinDiskMiB){
  $reason="LOCAL_RESOURCE_GUARD rssMiB=$rss freeMiB=$free diskMiB=$disk"
  if(!$p.HasExited){taskkill.exe /PID $p.Id /T /F | Out-Null}
  break
 }
 Start-Sleep -Seconds 2
}
$p.WaitForExit()
$exitCode=$p.ExitCode
$result=[ordered]@{months=$Months;scope=$Scope;pair=$Pair;birth=$Birth;pid=$p.Id;exitCode=$exitCode;guard=$reason;sampledPeakRssMiB=$peak;elapsedSeconds=((Get-Date)-$start).TotalSeconds;log=$out;stderr=$err}
$result | ConvertTo-Json | Set-Content -Encoding UTF8 (Join-Path $logs "$stem-guard.json")
$result | ConvertTo-Json -Compress
if($reason -or $exitCode -ne 0){exit 1}
exit 0
