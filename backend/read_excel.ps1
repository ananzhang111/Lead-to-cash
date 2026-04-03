$filePath = "C:\Users\Lenovo\Desktop\lead-to-cash_system-v1\backend\2026 年项目.xlsx"

Write-Host "File path: $filePath"
Write-Host "File exists: $(Test-Path $filePath)"

if (!(Test-Path $filePath)) {
    Write-Host "File not found!"
    exit
}

Write-Host "Opening Excel..."

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$workbook = $excel.Workbooks.Open($filePath)
$worksheet = $workbook.Worksheets.Item(1)

Write-Host "Sheet: $($worksheet.Name)"
Write-Host "Rows: $($worksheet.UsedRange.Rows.Count)"

# 读取表头
$headers = @()
for ($i = 1; $i -le 20; $i++) {
    $val = $worksheet.Cells.Item(1, $i).Text
    if ($val -eq "") { break }
    $headers += $val
    Write-Host "Col $i`: $val"
}

# 读取数据行
Write-Host "`nReading data..."
for ($row = 2; $row -le 5; $row++) {
    Write-Host "`n--- Row $row ---"
    for ($i = 0; $i -lt $headers.Count; $i++) {
        $val = $worksheet.Cells.Item($row, $i + 1).Text
        if ($val -ne "") {
            Write-Host "$($headers[$i]): $val"
        }
    }
}

$workbook.Close($false)
$excel.Quit()

Write-Host "`nDone!"
