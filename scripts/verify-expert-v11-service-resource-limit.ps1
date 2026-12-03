param(
 [Parameter(Mandatory=$true)][int]$Months,
 [ValidateSet('single','pair')][string]$Pair='single',
 [string]$Scope='selected',
 [ValidateSet('known','unknown')][string]$Birth='known',
 [int]$HeapMiB=10000,
 [int]$MaxRssMiB=12288,
 [int]$MinFreeMiB=4096,
 [int]$MinDiskMiB=10240
)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
Set-Location $root
$logs=Join-Path $root '.cache/service-v3'
New-Item -Path $logs -ItemType Directory -Force | Out-Null
$lock=[IO.File]::Open((Join-Path $logs 'resource-run.lock'),'OpenOrCreate','ReadWrite','None')
$runRoot=$null
$p=$null
try{
 $other=Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object {$_.CommandLine -match 'verify-expert-v11-service-delivery-v3\.mjs|saju-v3-efficiency-full-regression\.json|saju-v3-final-full-regression\.json'}
 if($other){throw 'Another engine stress or full regression process is active'}
 $free=[math]::Floor((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)
 $tempBase=[IO.Path]::GetFullPath($env:TEMP)
 $drive=(Get-Item -LiteralPath $tempBase).PSDrive
 if($free -lt ($MinFreeMiB+4096) -or $drive.Free/1MB -lt ($MinDiskMiB+2048)){throw "Local preflight resource limit: freeMiB=$free diskMiB=$([math]::Floor($drive.Free/1MB))"}
 $stem="efficiency-$Months-$Scope-$Pair-$Birth"
 $out=Join-Path $logs "$stem.log"
 $err=Join-Path $logs "$stem.stderr.log"
 $runRoot=Join-Path $tempBase ('expert-v11-resource-run-'+[Guid]::NewGuid().ToString('N'))
 New-Item -Path $runRoot -ItemType Directory | Out-Null
 $prevTemp=$env:TEMP;$prevTmp=$env:TMP
 try{
  $env:TEMP=$runRoot;$env:TMP=$runRoot;$env:MYEONGHA_DELIVERY_PROFILE='1'
  $node=(Get-Command node.exe).Source
  $p=Start-Process -FilePath $node -ArgumentList @("--max-old-space-size=$HeapMiB",'scripts/verify-expert-v11-service-delivery-v3.mjs',"$Months",$Scope,$Pair,$Birth,'stored') -WorkingDirectory $root -RedirectStandardOutput $out -RedirectStandardError $err -PassThru
  $null=$p.Handle
 }finally{$env:TEMP=$prevTemp;$env:TMP=$prevTmp}
 $start=Get-Date
 $reason=$null
 $peak=0;$peakDisk=0L;$minFree=$free;$minDisk=[math]::Floor($drive.Free/1MB)
 while(!$p.HasExited){
  $p.Refresh()
  $rss=[math]::Ceiling($p.WorkingSet64/1MB)
  $peak=[math]::Max($peak,$rss)
  $free=[math]::Floor((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)
  $disk=[math]::Floor((Get-PSDrive -Name $drive.Name).Free/1MB)
  $minFree=[math]::Min($minFree,$free);$minDisk=[math]::Min($minDisk,$disk)
  $size=0L
  foreach($file in (Get-ChildItem -LiteralPath $runRoot -Recurse -File -ErrorAction SilentlyContinue)){$size+=$file.Length}
  $peakDisk=[math]::Max($peakDisk,$size)
  if($rss -gt $MaxRssMiB -or $free -lt $MinFreeMiB -or $disk -lt $MinDiskMiB){
   $reason="LOCAL_RESOURCE_GUARD rssMiB=$rss freeMiB=$free diskMiB=$disk"
   if(!$p.HasExited){taskkill.exe /PID $p.Id /T /F | Out-Null}
   break
  }
  Start-Sleep -Seconds 3
 }
 $p.WaitForExit()
 $exitCode=$p.ExitCode
 $passMarker=([bool](Get-Content $out -Tail 1 | Where-Object {$_ -match "^PASS "}))
 $runnerClean=!(Get-ChildItem -LiteralPath $runRoot -Force | Select-Object -First 1)
 $cleanupError=$null
 try{Remove-Item -LiteralPath $runRoot -Recurse -Force -ErrorAction Stop}catch{$cleanupError=$_.Exception.Message}
 $clean=!(Test-Path -LiteralPath $runRoot)
 $result=[ordered]@{months=$Months;scope=$Scope;pair=$Pair;birth=$Birth;pid=$p.Id;exitCode=$exitCode;passMarker=$passMarker;guard=$reason;sampledPeakRssMiB=$peak;sampledPeakTempBytes=$peakDisk;minFreeMiB=$minFree;minDiskMiB=$minDisk;sampleIntervalSeconds=3;runnerCleanup=$runnerClean;wrapperCleanup=$clean;cleanupError=$cleanupError;elapsedSeconds=((Get-Date)-$start).TotalSeconds;log=$out;stderr=$err}
 $result | ConvertTo-Json | Set-Content -Encoding UTF8 (Join-Path $logs "$stem-guard.json")
 $result | ConvertTo-Json -Compress
 if($reason -or !$passMarker -or $null -eq $exitCode -or $exitCode -ne 0 -or !$runnerClean -or !$clean){exit 1}
 exit 0
}finally{
 if($p -and !$p.HasExited){taskkill.exe /PID $p.Id /T /F | Out-Null;$p.WaitForExit()}
 if($runRoot -and (Test-Path -LiteralPath $runRoot)){Remove-Item -LiteralPath $runRoot -Recurse -Force -ErrorAction Stop}
 $lock.Dispose()
}
