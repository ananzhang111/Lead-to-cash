const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

const filePath = 'C:\\Users\\Lenovo\\Desktop\\lead-to-cash_system-v1\\backend\\2026 年项目.xlsx';

console.log('Testing file path:', filePath);
console.log('File exists:', fs.existsSync(filePath));

async function test() {
  if (!fs.existsSync(filePath)) {
    console.error('File not found!');
    return;
  }
  
  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    
    console.log('Success! Workbook loaded.');
    console.log('Sheets:', workbook.sheetNames);
    
    const worksheet = workbook.getWorksheet(1);
    console.log('First sheet name:', worksheet.name);
    console.log('Row count:', worksheet.rowCount);
    
    // 读取表头
    const headers = [];
    worksheet.getRow(1).eachCell((cell, colNumber) => {
      headers[colNumber - 1] = cell.value;
    });
    console.log('Headers:', headers);
    
    // 读取前 3 行数据
    for (let i = 2; i <= Math.min(4, worksheet.rowCount); i++) {
      const row = worksheet.getRow(i);
      const rowData = {};
      row.eachCell((cell, colNumber) => {
        const header = headers[colNumber - 1];
        if (header) {
          rowData[header] = cell.value;
        }
      });
      console.log(`Row ${i}:`, rowData);
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error(error);
  }
}

test();
