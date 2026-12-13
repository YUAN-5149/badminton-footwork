param([string[]]$Ids, [int]$Parallel = 4, [string]$Ref)
# Generate realistic photos via draw-gpt (ChatGPT subscription). Pure ASCII on purpose (PS 5.1).
$root = Split-Path -Parent $PSScriptRoot
$skill = Join-Path $env:USERPROFILE '.claude\skills\draw-gpt\draw-gpt.ps1'
$raw = Join-Path $root 'img\real\_raw'
New-Item -ItemType Directory -Force $raw | Out-Null
$Ids = @($Ids | ForEach-Object { $_ -split ',' } | Where-Object { $_ })
if (-not $Ids) { $Ids = Get-ChildItem (Join-Path $root 'prompts\real') -Filter *.txt | ForEach-Object { $_.BaseName } }
$Ids = $Ids | Where-Object { -not (Get-ChildItem $raw -Filter "$($_)_*.png" -ErrorAction SilentlyContinue) }
$jobs = @()
foreach ($id in $Ids) {
    while (@($jobs | Where-Object { $_.State -eq 'Running' }).Count -ge $Parallel) { Start-Sleep -Seconds 3 }
    $p = Join-Path $root "prompts\real\$id.txt"
    $jobs += Start-Job -Name $id -ScriptBlock {
        param($skill, $p, $id, $raw, $ref)
        $a = @('-NoProfile','-ExecutionPolicy','Bypass','-File',$skill,'-Prompt',$p,'-Name',$id,'-Aspect','landscape','-OutDir',$raw,'-TimeoutSec','600')
        if ($ref) { $a += @('-Ref', $ref) }
        & powershell @a
    } -ArgumentList $skill, $p, $id, $raw, $Ref
    Start-Sleep -Seconds 3
}
$jobs | Wait-Job | Out-Null
foreach ($j in $jobs) { "--- $($j.Name)"; Receive-Job $j 2>&1 | Select-Object -Last 3 }
