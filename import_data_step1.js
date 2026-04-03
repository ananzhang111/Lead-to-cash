const fs = require('fs');
const path = require('path');

// 配置
const API_BASE_URL = 'http://localhost:3003';
// 使用绝对路径
const EXCEL_PATH = 'C:\\Users\\Lenovo\\Desktop\\lead-to-cash_system-v1\\文件\\2026 年项目.xlsx';

console.log('=== 2026 年项目数据导入脚本 ===\n');

// 检查 Excel 文件是否存在
if (!fs.existsSync(EXCEL_PATH)) {
    console.error('❌ Excel 文件不存在:', EXCEL_PATH);
    console.error('请确认文件路径正确');
    process.exit(1);
}

console.log('✅ Excel 文件存在:', EXCEL_PATH);
console.log('文件大小:', (fs.statSync(EXCEL_PATH).size / 1024).toFixed(2), 'KB');

// 由于无法安装 xlsx 库，我们将使用 PowerShell 来读取 Excel 文件
const { exec } = require('child_process');

// 使用 PowerShell 读取 Excel 文件并导出为 JSON
const psScript = `
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$workbook = $excel.Workbooks.Open('C:\\Users\\Lenovo\\Desktop\\lead-to-cash_system-v1\\文件\\2026 年项目.xlsx')
$worksheet = $workbook.Worksheets.Item(1)

$headers = @()
for ($col = 1; $col -le $worksheet.UsedRange.Columns.Count; $col++) {
    $headers += $worksheet.Cells.Item(1, $col).Text
}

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

$data | ConvertTo-Json -Depth 10
$workbook.Close($false)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
`;

console.log('\n📖 正在读取 Excel 文件...');

exec(`powershell -Command "${psScript}"`, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
    if (error) {
        console.error('❌ 读取 Excel 文件失败:', error);
        console.error('stderr:', stderr);
        process.exit(1);
    }

    try {
        const jsonData = JSON.parse(stdout.trim());
        console.log('✅ 成功读取 Excel 文件');
        console.log('数据行数:', jsonData.length);
        
        if (jsonData.length > 0) {
            console.log('\n📋 数据结构示例 (第一行):');
            console.log(JSON.stringify(jsonData[0], null, 2));
            
            // 保存数据到临时文件
            const tempFile = path.join(__dirname, 'temp_data.json');
            fs.writeFileSync(tempFile, JSON.stringify(jsonData, null, 2));
            console.log('\n✅ 数据已保存到:', tempFile);
            
            // 提示用户下一步操作
            console.log('\n=== 下一步操作 ===');
            console.log('数据已读取并保存到 temp_data.json');
            console.log('请检查数据格式，然后运行以下命令导入数据:');
            console.log('node import_data_step2.js');
        } else {
            console.log('⚠️  Excel 文件为空');
        }
    } catch (parseError) {
        console.error('❌ 解析 JSON 数据失败:', parseError);
        console.error('stdout:', stdout.substring(0, 500));
        process.exit(1);
    }
});
