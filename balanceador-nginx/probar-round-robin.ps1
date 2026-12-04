$Url = "http://localhost:8088/api/instance"
$TotalPeticiones = 10

Write-Host "Enviando $TotalPeticiones peticiones GET a $Url para verificar Round Robin..." -ForegroundColor Cyan

for ($i = 1; $i -le $TotalPeticiones; $i++) {
    try {
        $response = Invoke-WebRequest -Uri $Url -Method Get -UseBasicParsing -ErrorAction Stop
        $json = $response.Content | ConvertFrom-Json
        Write-Host ("Petición #{0:D2} -> Instancia: {1} | Mensaje: {2}" -f $i, $json.instance, $json.message) -ForegroundColor Green
    } catch {
        Write-Host ("Petición #{0:D2} -> ERROR: {1}" -f $i, $_.Exception.Message) -ForegroundColor Red
    }
}
