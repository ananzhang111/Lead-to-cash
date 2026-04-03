$excelPath = "C:\Users\Lenovo\Desktop\lead-to-cash_system-v1\文件\2026 年项目.xlsx"
$outputPath = "C:\Users\Lenovo\Desktop\lead-to-cash_system-v1\backend\prisma\excel_data.json"

Write-Host "=== 读取 Excel 文件 ===" -ForegroundColor Green
Write-Host "文件路径：$excelPath"

try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $workbook = $excel.Workbooks.Open($excelPath)
    $worksheet = $workbook.Worksheets.Item(1)
    
    Write-Host "工作表名称：$($worksheet.Name)" -ForegroundColor Cyan
    Write-Host "行数：$($worksheet.UsedRange.Rows.Count)" -ForegroundColor Cyan
    Write-Host "列数：$($worksheet.UsedRange.Columns.Count)" -ForegroundColor Cyan
    
    # 读取表头
    $headers = @()
    for ($col = 1; $col -le $worksheet.UsedRange.Columns.Count; $col++) {
        $headers += $worksheet.Cells.Item(1, $col).Text
    }
    
    Write-Host "`n表头:" -ForegroundColor Yellow
    $headers | ForEach-Object { Write-Host "  - $_" }
    
    # 读取数据
    $data = @()
    for ($row = 2; $row -le $worksheet.UsedRange.Rows.Count; $row++) {
        $obj = @{}
        for ($col = 1; $col -le $worksheet.UsedRange.Columns.Count; $col++) {
            $header = $headers[$col - 1]
            $value = $worksheet.Cells.Item($row, $col).Text
            $obj[$header] = $value
        }
        $data += $obj
    }
    
    # 保存为 JSON 文件
    $data | ConvertTo-Json -Depth 10 | Out-File -FilePath $outputPath -Encoding utf8
    
    Write-Host "`n✅ 成功读取 $data.Count 行数据" -ForegroundColor Green
    Write-Host "✅ 数据已保存到：$outputPath" -ForegroundColor Green
    
    # 显示前 3 行数据
    Write-Host "`n前 3 行数据示例:" -ForegroundColor Yellow
    $data | Select-Object -First 3 | Format-List
    
    $workbook.Close($false)
    $excel.Quit()
    [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
}
catch {
    Write-Host "❌ 读取 Excel 文件失败：$_" -ForegroundColor Red
    exit 1
}
