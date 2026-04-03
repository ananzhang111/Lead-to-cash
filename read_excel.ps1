$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$workbook = $excel.Workbooks.Open("$PSScriptRoot\文件\2026 年项目.xlsx")
$worksheet = $workbook.Worksheets.Item(1)

Write-Host "工作表名称：$($worksheet.Name)"
Write-Host "行数：$($worksheet.UsedRange.Rows.Count)"
Write-Host "列数：$($worksheet.UsedRange.Columns.Count)"

Write-Host "`n表头:"
$headers = @()
for ($col = 1; $col -le $worksheet.UsedRange.Columns.Count; $col++) {
    $headers += $worksheet.Cells.Item(1, $col).Text
    Write-Host "  列$col : $($worksheet.Cells.Item(1, $col).Text)"
}

Write-Host "`n前 10 行数据:"
for ($row = 2; $row -le [Math]::Min(11, $worksheet.UsedRange.Rows.Count); $row++) {
    $rowData = @()
    for ($col = 1; $col -le $worksheet.UsedRange.Columns.Count; $col++) {
        $rowData += $worksheet.Cells.Item($row, $col).Text
    }
    Write-Host "行$($row-1): $($rowData -join ' | ')"
}

$workbook.Close($false)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
