$Url = "http://localhost:8080/api/productos"
$TotalSolicitudes = 100

$Exitosas = 0
$Fallidas = 0
$TiemposMs = New-Object System.Collections.Generic.List[double]

Write-Host "Iniciando prueba secuencial de $TotalSolicitudes solicitudes contra $Url ..." -ForegroundColor Cyan

for ($i = 1; $i -le $TotalSolicitudes; $i++) {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    try {
        $response = Invoke-WebRequest -Uri $Url -Method Get -UseBasicParsing -ErrorAction Stop
        $sw.Stop()
        if ($response.StatusCode -eq 200) {
            $Exitosas++
        } else {
            $Fallidas++
        }
        $TiemposMs.Add($sw.Elapsed.TotalMilliseconds)
    } catch {
        $sw.Stop()
        $Fallidas++
        $TiemposMs.Add($sw.Elapsed.TotalMilliseconds)
    }
}

$Promedio = if ($TiemposMs.Count -gt 0) { ($TiemposMs | Measure-Object -Average).Average } else { 0 }
$Minimo   = if ($TiemposMs.Count -gt 0) { ($TiemposMs | Measure-Object -Minimum).Minimum } else { 0 }
$Maximo   = if ($TiemposMs.Count -gt 0) { ($TiemposMs | Measure-Object -Maximum).Maximum } else { 0 }

Write-Host "`n=============================================" -ForegroundColor Yellow
Write-Host " RESULTADOS PRUEBA SECUENCIAL ($TotalSolicitudes reqs)" -ForegroundColor Yellow
Write-Host "=============================================" -ForegroundColor Yellow
Write-Host ("Total exitosas : {0}" -f $Exitosas) -ForegroundColor Green
Write-Host ("Total fallidas : {0}" -f $Fallidas) -ForegroundColor Red
Write-Host ("Tiempo promedio: {0:N2} ms" -f $Promedio)
Write-Host ("Tiempo mínimo  : {0:N2} ms" -f $Minimo)
Write-Host ("Tiempo máximo  : {0:N2} ms" -f $Maximo)
Write-Host "=============================================" -ForegroundColor Yellow
