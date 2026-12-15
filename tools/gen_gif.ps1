param([string[]]$Ids, [int]$Parallel = 3, [string]$Model = 'gpt-6.3-astra')
# Generate continuous-motion contact sheets (for GIFs) via draw-gpt. Pure ASCII on purpose (PS 5.1).
$root  = Split-Path -Parent $PSScriptRoot
$skill = Join-Path $env:USERPROFILE '.claude\skills\draw-gpt\draw-gpt.ps1'
$raw   = Join-Path $root 'img\gif\_raw'
$real  = Join-Path $root 'img\real\_raw'
New-Item -ItemType Directory -Force $raw | Out-Null
# reference photo per pattern (already verified right-handed)
$refs = @{ fh_rear='fh_rear_5'; bh_rear='bh_rear_5'; fh_net='fh_net_4'; bh_net='bh_net_4'; fh_mid='fh_mid_4';
           bh_mid='bh_mid_3'; fh_kill='fh_kill_4'; bh_kill='bh_kill_4'; smash_net='fh_kill_4'; bh_smash_net='bh_smash_4' }
$Ids = @($Ids | ForEach-Object { $_ -split ',' } | Where-Object { $_ })
$Ids = $Ids | Where-Object { -not (Get-ChildItem $raw -Filter "$($_)_*.png" -ErrorAction SilentlyContinue) }
$jobs = @()
foreach ($id in $Ids) {
    while (@($jobs | Where-Object { $_.State -eq 'Running' }).Count -ge $Parallel) { Start-Sleep -Seconds 3 }
    $p = Join-Path $root "prompts\gif\$id.txt"
    $ref = $null
    if ($refs[$id]) { $ref = (Get-ChildItem $real -Filter "$($refs[$id])_*.png" -ErrorAction SilentlyContinue | Select-Object -Last 1).FullName }
    $lines = (Get-Content $p | Where-Object { $_ -match '^Panel \d' }).Count
    $aspect = 'wide'; if ($lines -eq 6) { $aspect = 'landscape' }
    $jobs += Start-Job -Name $id -ScriptBlock {
        param($skill, $p, $id, $raw, $ref, $aspect, $model)
        $a = @('-NoProfile','-ExecutionPolicy','Bypass','-File',$skill,'-Prompt',$p,'-Name',$id,'-Aspect',$aspect,'-OutDir',$raw,'-TimeoutSec','600','-Model',$model)
        if ($ref) { $a += @('-Ref', $ref) }
        & powershell @a 2>&1
    } -ArgumentList $skill, $p, $id, $raw, $ref, $aspect, $Model
    Start-Sleep -Seconds 3
}
foreach ($j in $jobs) {
    $out = Receive-Job $j -Wait
    "--- $($j.Name)"
    $out | Where-Object { $_ -match '^(OK|FAIL)' }
}
