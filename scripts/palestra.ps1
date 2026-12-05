# Video della sezione "casa nostra": montaggio di spezzoni larghi della palestra.
# Uso: powershell -File scripts\palestra.ps1 (il materiale originale resta in sola lettura)
$ErrorActionPreference = "Stop"
$src = "C:\Users\feder\Desktop\ginnasticascina - Materiale\Video_Sito"
$out = Join-Path $PSScriptRoot "..\public\media"
$tmp = Join-Path $env:TEMP "gc-media"
New-Item -ItemType Directory -Force $out, $tmp | Out-Null
$grade = "eq=contrast=1.10:saturation=1.15:gamma=0.97,colorbalance=rm=0.03:bm=-0.03"

# file, inizio, durata, ritaglio prima della scala ("" = intero)
$parts = @(
  # Nessun primo piano di uomini a petto nudo (richiesta di Federico, 05/12/2026)
  @("VID_20240626_201423.mp4", 4, 3, ""),                                 # trave (prima immagine = poster)
  @("VID_20240626_194316.mp4", 3, 3, ""),                                 # parallele
  @("VID_20240626_200028.mp4", 1, 3, ""),                                 # pole
  @("VID_20240603_203517.mp4", 0, 3, "crop=iw*0.7:ih*0.7:iw*0.10:ih*0.12,") # cerchio aereo, ritagliato sui lati
)
$list = @()
$i = 0
foreach ($p in $parts) {
  $f = "$tmp\palestra-$i.mp4"
  ffmpeg -loglevel error -y -ss $p[1] -t $p[2] -i (Join-Path $src $p[0]) -an -vf "$($p[3])scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,$grade" -c:v libx264 -crf 12 -preset fast $f
  $list += "file '$($f -replace '\\','/')'"
  $i++
}
$list -join "`n" | Set-Content -Encoding ascii "$tmp\palestra.txt"
ffmpeg -loglevel error -y -f concat -safe 0 -i "$tmp\palestra.txt" -c copy "$tmp\palestra-full.mp4"

ffmpeg -loglevel error -y -i "$tmp\palestra-full.mp4" -an -vf "scale=1280:720" -c:v libx264 -preset slow -crf 31 -pix_fmt yuv420p -movflags +faststart "$out\palestra.mp4"
ffmpeg -loglevel error -y -i "$tmp\palestra-full.mp4" -an -vf "scale=1280:720" -c:v libsvtav1 -crf 47 -preset 6 -pix_fmt yuv420p "$out\palestra.webm"
ffmpeg -loglevel error -y -i "$out\palestra.mp4" -frames:v 1 -q:v 3 "$out\palestra.jpg"
Copy-Item "$out\palestra.jpg" (Join-Path $PSScriptRoot "..\src\assets\poster") -Force
Get-Item "$out\palestra.*" | Select-Object Name, @{n="KB";e={[math]::Round($_.Length/1KB)}} | Format-Table -AutoSize
