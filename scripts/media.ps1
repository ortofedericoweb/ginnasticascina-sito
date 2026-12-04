# Prepara i video del sito a partire dal materiale originale (sola lettura).
# Uso: powershell -File scripts\media.ps1
$ErrorActionPreference = "Stop"
$src = "C:\Users\feder\Desktop\ginnasticascina - Materiale"
$out = Join-Path $PSScriptRoot "..\public\media"
$tmp = Join-Path $env:TEMP "gc-media"
New-Item -ItemType Directory -Force $out, $tmp | Out-Null

# Correzione colore leggera: piu contrasto e saturazione, toni leggermente caldi
$grade = "eq=contrast=1.10:saturation=1.15:gamma=0.97,colorbalance=rm=0.03:bm=-0.03"

function Encode($in, $name, $vf, $crf = 27, $av1 = 40) {
  # H.264 (compatibilita) + AV1 (peso minore) + poster JPG
  ffmpeg -loglevel error -y -i $in -an -vf $vf -c:v libx264 -preset slow -crf $crf -pix_fmt yuv420p -movflags +faststart "$out\$name.mp4"
  ffmpeg -loglevel error -y -i $in -an -vf $vf -c:v libsvtav1 -crf $av1 -preset 6 -pix_fmt yuv420p "$out\$name.webm"
  ffmpeg -loglevel error -y -i "$out\$name.mp4" -frames:v 1 -q:v 3 "$out\$name.jpg"
}

function Cut($file, $ss, $t, $name) {
  $p = Join-Path $src $file
  ffmpeg -loglevel error -y -ss $ss -t $t -i $p -an -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,$grade" -c:v libx264 -crf 12 -preset fast "$tmp\$name.mp4"
  return "$tmp\$name.mp4"
}

# Spezzoni (file, inizio, durata, nome, centro orizzontale per i tagli verticali 0-1)
$cuts = @(
  @("Video_Sito\VID_20240603_202846.mp4", 26, 3, "pole", 0.47),
  @("Video_Sito\VID_20240626_194213.mp4", 10, 3.5, "artistica", 0.46),
  @("Video_Sito\VID_20240626_203403.mp4", 3.2, 3, "tricking", 0.52),
  @("Video_Sito\VID_20240603_203212.mp4", 17, 3.5, "aerea", 0.40),
  @("Video_Sito\VID_20240626_201614.mp4", 0, 2.6, "acrobatica", 0.42),
  @("Video_Sito\VID_20240626_200422.mp4", 0, 6, "calisthenics", 0.48),
  @("Video_Sito\VID_20240603_203449.mp4", 0, 7, "palestra", 0.5)
)
$files = @{}
foreach ($c in $cuts) { $files[$c[3]] = Cut $c[0] $c[1] $c[2] $c[3] }

# Card verticali 4:5 per le discipline (480x600)
foreach ($c in $cuts) {
  $n = $c[3]; $cx = $c[4]
  if ($n -eq "palestra") { continue }
  Encode $files[$n] "disc-$n" "crop=864:1080:max(0\,min(1056\,iw*$cx-432)):0,scale=480:600"
}

# Video largo della palestra (si apre a tutto schermo)
Encode $files["palestra"] "palestra" "scale=1280:720" 31 47

# Hero: montaggio di quattro spezzoni
$list = "$tmp\hero.txt"
"file '$($files['pole'] -replace '\\','/')'`nfile '$($files['artistica'] -replace '\\','/')'`nfile '$($files['tricking'] -replace '\\','/')'`nfile '$($files['aerea'] -replace '\\','/')'" | Set-Content -Encoding ascii $list
ffmpeg -loglevel error -y -f concat -safe 0 -i $list -c copy "$tmp\hero-full.mp4"
Encode "$tmp\hero-full.mp4" "hero" "scale=1280:720" 31 47
Encode "$tmp\hero-full.mp4" "hero-mobile" "crop=608:1080:656:0,scale=540:960" 31 47

Get-ChildItem $out | Select-Object Name, @{n="KB";e={[math]::Round($_.Length/1KB)}} | Format-Table -AutoSize


# I poster vanno anche in src/assets/poster: Astro li converte in AVIF/WebP
Copy-Item "$out\*.jpg" (Join-Path $PSScriptRoot "..\src\assets\poster") -Force
