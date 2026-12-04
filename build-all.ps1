# Construit le jar de chaque microservice (a lancer avant docker compose up --build)
$env:JAVA_HOME = "C:\Users\nour\.jdks\corretto-23.0.2"
$services = "discovery-service","config-service","customer-service","billing-service","payment-service","inventory-service","gateway-service"
foreach ($s in $services) {
  Write-Host "=== Construction de $s ===" -ForegroundColor Cyan
  Push-Location $s
  .\mvnw -q package -DskipTests
  $code = $LASTEXITCODE
  Pop-Location
  if ($code -ne 0) { Write-Host "ECHEC : $s" -ForegroundColor Red; exit 1 }
}
Write-Host "Tous les jars sont prets !" -ForegroundColor Green
