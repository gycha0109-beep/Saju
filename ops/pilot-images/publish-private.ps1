# Run only with an already authenticated Docker credential helper.
# No login, IAM changes, Cloud Run changes or job execution.
$ErrorActionPreference = 'Stop'
$repo = 'asia-southeast1-docker.pkg.dev/myeongha/myeongha'
$pins = [ordered]@{
  worker = 'sha256:1abc9b85f15a5cccb802d7a9913007505847e6c4ad9849729460776208e51c81'
  issuer = 'sha256:a376044dbd0634586be916675d5ec9d972bc6d4f393b5148594c7271bcfaac3a'
}
function Get-PilotRemoteImage([string]$Target) {
  $result = docker buildx imagetools inspect $Target 2>&1
  $status = $LASTEXITCODE
  $summary = $result -join [Environment]::NewLine
  if ($status -ne 0) {
    if ($summary -notmatch '403|401|denied|anonymous|unauthorized' -and $summary -match 'manifest unknown|MANIFEST_UNKNOWN|: not found') { return $null }
    throw 'Remote state unavailable. Confirm Docker authentication for asia-southeast1-docker.pkg.dev.'
  }
  if ($summary -notmatch '(?m)^Digest:\s+(sha256:[a-f0-9]{64})\s*$') { throw 'Missing remote manifest digest.' }
  $manifestDigest = $Matches[1]
  $repositoryName = $Target -replace ':[^/:]+$', ''
  $raw = docker buildx imagetools inspect --raw "$repositoryName@$manifestDigest" 2>&1
  if ($LASTEXITCODE -ne 0) { throw 'Remote manifest could not be inspected by digest.' }
  $manifest = ($raw -join [Environment]::NewLine) | ConvertFrom-Json -ErrorAction Stop
  if ($manifest.schemaVersion -ne 2 -or $manifest.mediaType -notin @('application/vnd.oci.image.manifest.v1+json','application/vnd.docker.distribution.manifest.v2+json') -or $manifest.config.digest -notmatch '^sha256:[a-f0-9]{64}$' -or @($manifest.layers).Count -eq 0) {
    throw 'Expected a single-platform Docker/OCI manifest with a config digest.'
  }
  return @{ Manifest = $manifestDigest; Config = $manifest.config.digest }
}
$publish = @()
foreach ($kind in $pins.Keys) {
  $source = "local/family-pilot-${kind}:candidate"
  $target = "$repo/family-pilot-${kind}:aa04d116"
  $local = docker image inspect --format '{{.Id}}' $source
  if ($LASTEXITCODE -ne 0 -or $local -cne $pins[$kind]) { throw 'Unexpected candidate image config digest.' }
  $remote = Get-PilotRemoteImage $target
  if ($remote) {
    if ($remote.Config -cne $pins[$kind]) { throw 'Existing image differs. No overwrite allowed.' }
    Write-Output "$kind already verified $($remote.Manifest)"
    continue
  }
  $publish += $kind
}
foreach ($kind in $publish) {
  $target = "$repo/family-pilot-${kind}:aa04d116"
  if (Get-PilotRemoteImage $target) { throw 'Target appeared after preflight. No overwrite allowed.' }
  docker image tag $pins[$kind] $target
  if ($LASTEXITCODE -ne 0) { throw 'Local tagging failed.' }
  $null = docker image push $target 2>&1
  if ($LASTEXITCODE -ne 0) { throw 'Push returned a failure. Verify remote state before retrying.' }
  $remote = Get-PilotRemoteImage $target
  if (!$remote -or $remote.Config -cne $pins[$kind]) { throw 'Remote image config unverified. Stop and inspect before resuming.' }
  Write-Output "$kind verified $($remote.Manifest)"
}
