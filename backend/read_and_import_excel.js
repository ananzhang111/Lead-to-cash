const fs = require('fs');
const path = require('path');

// 尝试使用 exceljs 读取 Excel 文件
async function readExcelFile(filePath) {
  try {
    console.log(`尝试读取文件：${filePath}`);
    
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      console.error('文件不存在:', filePath);
      return null;
    }
    
    // 动态导入 exceljs
    const ExcelJS = await import('exceljs');
    const workbook = new ExcelJS.Workbook();
    
    await workbook.xlsx.readFile(filePath);
    
    const results = [];
    
    workbook.eachSheet((worksheet, sheetId) => {
      console.log(`工作表：${worksheet.name}`);
      
      const headers = [];
      let dataStartRow = 1;
      
      // 读取第一行作为标题
      worksheet.getRow(1).eachCell((cell, colNumber) => {
        headers[colNumber - 1] = cell.value;
      });
      
      console.log('表头:', headers);
      
      // 从第二行开始读取数据
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // 跳过表头
        
        const rowData = {};
        row.eachCell((cell, colNumber) => {
          const header = headers[colNumber - 1];
          if (header) {
            rowData[header] = cell.value;
          }
        });
        
        // 只添加有数据的行
        if (Object.values(rowData).some(val => val !== null && val !== undefined && val !== '')) {
          results.push(rowData);
        }
      });
    });
    
    console.log(`成功读取 ${results.length} 条数据`);
    return results;
    
  } catch (error) {
    console.error('读取 Excel 文件失败:', error.message);
    console.error('错误详情:', error);
    return null;
  }
}

// 主函数
async function main() {
  const excelFilePath = path.join(__dirname, '2026 年项目.xlsx');
  console.log('=== Excel 文件读取工具 ===');
  console.log(`文件路径：${excelFilePath}\n`);
  
  const data = await readExcelFile(excelFilePath);
  
  if (data && data.length > 0) {
    console.log('\n=== 数据预览 (前 3 条) ===');
    console.log(JSON.stringify(data.slice(0, 3), null, 2));
    
    // 保存数据到 JSON 文件供导入脚本使用
    const jsonPath = path.join(__dirname, '2026_projects_data.json');
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
    console.log(`\n数据已保存到：${jsonPath}`);
  } else {
    console.log('\n未读取到有效数据');
  }
}

main().catch(console.error);
