# download-models-fixed.ps1
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host "  Face-api.js Model Downloader" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

# Create models directory if it doesn't exist
$modelsDir = "public/models"
if (-not (Test-Path -Path $modelsDir)) {
    New-Item -ItemType Directory -Force -Path $modelsDir | Out-Null
    Write-Host "✅ Created $modelsDir directory" -ForegroundColor Green
} else {
    Write-Host "✅ $modelsDir directory already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "📥 Downloading face-api.js models..." -ForegroundColor Yellow
Write-Host ""

# List of files to download
$files = @(
    "tiny_face_detector_model-weights_manifest.json",
    "tiny_face_detector_model-shard1",
    "face_landmark_68_model-weights_manifest.json",
    "face_landmark_68_model-shard1",
    "face_recognition_model-weights_manifest.json",
    "face_recognition_model-shard1",
    "face_expression_model-weights_manifest.json",
    "face_expression_model-shard1"
)

$baseUrl = "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights"
$successCount = 0
$failCount = 0

foreach ($file in $files) {
    $url = "$baseUrl/$file"
    $outputPath = "$modelsDir/$file"
    
    Write-Host "Downloading: $file..." -NoNewline
    
    try {
        Invoke-WebRequest -Uri $url -OutFile $outputPath -ErrorAction Stop
        Write-Host " ✅" -ForegroundColor Green
        $successCount++
    } catch {
        Write-Host " ❌" -ForegroundColor Red
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor DarkRed
        $failCount++
    }
}

Write-Host ""
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host "Download Complete!" -ForegroundColor White
Write-Host "✅ Successful: $successCount" -ForegroundColor Green
if ($failCount -gt 0) {
    Write-Host "❌ Failed: $failCount" -ForegroundColor Red
}
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📁 Files saved to: $modelsDir/" -ForegroundColor Yellow
Write-Host ""
Write-Host "Next: Restart your React app and click 'Load Models'" -ForegroundColor Cyan