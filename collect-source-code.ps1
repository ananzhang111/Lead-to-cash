$files = Get-ChildItem -Path 'backend\src' -Recurse -Filter '*.ts' | Where-Object { $_.FullName -notmatch 'node_modules|\.spec\.ts' }
$outputFile = 'lead-to-cash-complete-source-code.txt'

# Write header with proper UTF-8 encoding
$header = @"
================================================================================
Lead-to-Cash Enterprise Management System - Complete Source Code
企业全流程管理系统 - 完整源代码
================================================================================

Generated on: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
Total Files: $($files.Count)

================================================================================
TABLE OF CONTENTS
================================================================================

"@

# Use UTF-8 without BOM
[System.IO.File]::WriteAllText(
    (Join-Path (Get-Location) $outputFile),
    $header,
    [System.Text.Encoding]::UTF8
)

# Add each file's content
$i = 1
foreach ($file in $files) {
    $relativePath = $file.FullName.Replace((Get-Location).Path + '\backend\', '')
    
    Write-Host "[$i/$($files.Count)] Processing: $relativePath"
    
    $fileHeader = @"

================================================================================
FILE $i`: $relativePath
================================================================================

"@
    
    # Append file header
    [System.IO.File]::AppendAllText(
        (Join-Path (Get-Location) $outputFile),
        $fileHeader,
        [System.Text.Encoding]::UTF8
    )
    
    # Append file content
    $content = Get-Content $file.FullName -Encoding UTF8 -Raw
    [System.IO.File]::AppendAllText(
        (Join-Path (Get-Location) $outputFile),
        $content,
        [System.Text.Encoding]::UTF8
    )
    
    # Append newlines
    [System.IO.File]::AppendAllText(
        (Join-Path (Get-Location) $outputFile),
        "`n`n",
        [System.Text.Encoding]::UTF8
    )
    
    $i++
}

Write-Host "Complete! Output file: $outputFile"
Write-Host "Total files processed: $($files.Count)"
