$excelPath = "C:\Users\Lenovo\Desktop\lead-to-cash_system-v1\文件\2026 年项目.xlsx"
$outputCsv = "C:\Users\Lenovo\Desktop\lead-to-cash_system-v1\backend\prisma\customers.csv"

Write-Host "Reading Excel file..."
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$workbook = $excel.Workbooks.Open($excelPath)
$worksheet = $workbook.Worksheets.Item(1)

# Get headers
$headers = @()
for ($col = 1; $col -le $worksheet.UsedRange.Columns.Count; $col++) {
    $headers += $worksheet.Cells.Item(1, $col).Text
}

Write-Host "Headers: $($headers -join ', ')"

# Export to CSV
$lines = @()
# Add header
$lines += $headers -join ','

# Add data
for ($row = 2; $row -le $worksheet.UsedRange.Rows.Count; $row++) {
    $rowData = @()
    for ($col = 1; $col -le $worksheet.UsedRange.Columns.Count; $col++) {
        $value = $worksheet.Cells.Item($row, $col).Text
        # Escape quotes and wrap in quotes if contains comma
        if ($value -like '*,*') {
            $value = "`"$value`""
        }
        $rowData += $value
    }
    $lines += $rowData -join ','
}

$lines | Out-File -FilePath $outputCsv -Encoding UTF8

Write-Host "Exported $($lines.Count - 1) rows to $outputCsv"

$workbook.Close($false)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
