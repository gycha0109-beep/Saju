# Run only with an already authenticated Docker credential helper.
# No login, IAM changes, Cloud Run changes or job execution.
$ErrorActionPreference = 'Stop'
$repo = 'asia-southeast1-docker.pkg.dev/myeongha/myeongha'
$pins = [ordered]@{
  worker = 'sha256:1abc9b85f15a5cccb802d7a9913007505847e6c4ad9849729460776208e51c81'
  issuer = 'sha256:a376044dbd0634586be916675d5ec9d972bc6d4f393b5148594c7271bcfaac3a'
}
function Get-PilotRemoteDigest([string]$Target) {
  $result = docker buildx imagetools inspect $Target 2>&1
  $status = $LASTEXITCODE
  $summary = $result -join [Environment]::NewLine
  if ($status -eq 0 -and $summary -match '(?m)^Digest:\s+(sha256:[a-f0-9]{64})\s*$') { return $Matches[1] }
  if ($status -ne 0 -and $summary -notmatch '403|401|denied|anonymous|unauthorized' -and $summary -match 'manifest unknown|MANIFEST_UNKNOWN|: not found') { return 'absent' }
  throw 'Remote state unavailable. Confirm Docker authentication for asia-southeast1-docker.pkg.dev.'
}
$publish = @()
foreach ($kind in $pins.Keys) {
  $source = "local/family-pilot-${kind}:candidate"
  $target = "$repo/family-pilot-${kind}:aa04d116"
  $local = docker image inspect --format '{{.Id}}' $source
  if ($LASTEXITCODE -ne 0 -or $local -cne $pins[$kind]) { throw 'Unexpected candidate image' }
  $remote = Get-PilotRemoteDigest $target
  if ($remote -ceq $pins[$kind]) { Write-Output "$kind already verified"; continue }
  if ($remote -ne 'absent') { throw 'Existing image differs. No overwrite allowed.' }
  $publish += $kind
}
foreach ($kind in $publish) {
  $target = "$repo/family-pilot-${kind}:aa04d116"
  docker image tag $pins[$kind] $target
  if ($LASTEXITCODE -ne 0) { throw 'Local tagging failed' }
  $null = docker image push $target 2>&1
  $remote = Get-PilotRemoteDigest $target
  if ($remote -cne $pins[$kind]) { throw 'Remote digest unverified. Stop and inspect before resuming.' }
  Write-Output "$kind verified $remote"
}
