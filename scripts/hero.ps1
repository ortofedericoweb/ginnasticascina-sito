# Video della hero: montaggio di piu spezzoni, in versione larga (desktop) e verticale (telefono).
# Uso: powershell -File scripts\hero.ps1 (il materiale originale resta in sola lettura)
$ErrorActionPreference = "Stop"
$src = "C:\Users\feder\Desktop\ginnasticascina - Materiale\Video_Sito"
$out = Join-Path $PSScriptRoot "..\public\media"
$tmp = Join-Path $env:TEMP "gc-media"
New-Item -ItemType Directory -Force $out, $tmp | Out-Null
$grade = "eq=contrast=1.10:saturation=1.15:gamma=0.97,colorbalance=rm=0.03:bm=-0.03"

# file, inizio, durata, filtro prima della scala ("" = nessuno), centro orizzontale per il taglio verticale (0-1)
$parts = @(
  @("VID_20240626_201614.mp4", 0.4, 2.3, "", 0.58), # acrobatica: rincorsa e salto indietro (prima immagine = poster)
  @("VID_20240626_194213.mp4", 10, 3.5, "", 0.46),  # artistica: parallele
  @("VID_20240603_202846.mp4", 26, 3, "", 0.47),    # pole
  @("VID_20240626_201345.mp4", 3.2, 2.6, "", 0.30), # artistica: trave
  @("VID_20240626_203403.mp4", 3.2, 3, "", 0.52),   # tricking
  @("VID_20240603_203212.mp4", 17, 3.5, "", 0.40)   # danza aerea: cerchio
)
$wide = @(); $tall = @(); $i = 0
foreach ($p in $parts) {
  $base = "$tmp\hero-$i.mp4"
  ffmpeg -loglevel error -y -ss $p[1] -t $p[2] -i (Join-Path $src $p[0]) -an -vf "$($p[3])scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,$grade" -c:v libx264 -crf 12 -preset fast $base
  $v = "$tmp\hero-v-$i.mp4"
  $cx = $p[4]
  ffmpeg -loglevel error -y -i $base -an -vf "crop=608:1080:max(0\,min(1312\,iw*$cx-304)):0" -c:v libx264 -crf 12 -preset fast $v
  $wide += "file '$($base -replace '\\','/')'"; $tall += "file '$($v -replace '\\','/')'"; $i++
}
$wide -join "`n" | Set-Content -Encoding ascii "$tmp\hero-w.txt"
$tall -join "`n" | Set-Content -Encoding ascii "$tmp\hero-t.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$tmp\hero-w.txt" -c copy "$tmp\hero-wide.mp4"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$tmp\hero-t.txt" -c copy "$tmp\hero-tall.mp4"

function Encode($in, $name, $vf) {
  ffmpeg -loglevel error -y -i $in -an -vf $vf -c:v libx264 -preset slow -crf 31 -pix_fmt yuv420p -movflags +faststart "$out\$name.mp4"
  ffmpeg -loglevel error -y -i $in -an -vf $vf -c:v libsvtav1 -crf 47 -preset 6 -pix_fmt yuv420p "$out\$name.webm"
  ffmpeg -loglevel error -y -i "$out\$name.mp4" -frames:v 1 -q:v 3 "$out\$name.jpg"
}
Encode "$tmp\hero-wide.mp4" "hero" "scale=1280:720"
Encode "$tmp\hero-tall.mp4" "hero-mobile" "scale=540:960"
Copy-Item "$out\hero.jpg", "$out\hero-mobile.jpg" (Join-Path $PSScriptRoot "..\src\assets\poster") -Force
Get-Item "$out\hero*" | Select-Object Name, @{n="KB";e={[math]::Round($_.Length/1KB)}} | Format-Table -AutoSize
